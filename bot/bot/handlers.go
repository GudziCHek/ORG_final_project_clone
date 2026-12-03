package bot

import (
	"database/sql"
	"log"
	"org_final/storage"
	"path/filepath"
	"sync"

	tgbotapi "github.com/go-telegram-bot-api/telegram-bot-api/v5"
)

type Handler struct {
	Bot          *tgbotapi.BotAPI
	DB           *sql.DB
	PhotoDir     string
	DetailsPhoto []string 

	mu      sync.Mutex
	current map[int64]int64
}

func NewHandler(bot *tgbotapi.BotAPI, db *sql.DB, photoDir string, detailsPhoto []string) *Handler {
	return &Handler{
		Bot:          bot,
		DB:           db,
		PhotoDir:     photoDir,
		DetailsPhoto: detailsPhoto,
		current:      make(map[int64]int64),
	}
}

// --- Текстовые команды (пока только /start для отладки) ---

func (h *Handler) Handle(update tgbotapi.Update) {
	msg := update.Message
	if msg == nil || !msg.IsCommand() {
		return
	}
	switch msg.Command() {
	case "start":
		h.sendStartMenu(msg.Chat.ID)
	}
}

// --- Callback-и от inline-кнопок ---

func (h *Handler) HandleCallback(cb *tgbotapi.CallbackQuery) {
	// Обязательно отвечаем, иначе у пользователя "крутилка"
	if _, err := h.Bot.Request(tgbotapi.NewCallback(cb.ID, "")); err != nil {
		log.Println("callback ack:", err)
	}

	chatID := cb.Message.Chat.ID
	switch cb.Data {
	case "menu:start":
		h.sendStartMenu(chatID)
	case "details:show":
		h.sendDetails(chatID)
	case "next:show":
		h.sendNextObject(chatID)
	}
}

// --- Меню ---

func (h *Handler) sendStartMenu(chatID int64) {
	keyboard := tgbotapi.NewInlineKeyboardMarkup(
		tgbotapi.NewInlineKeyboardRow(
			tgbotapi.NewInlineKeyboardButtonData("Подробнее", "details:show"),
		),
		tgbotapi.NewInlineKeyboardRow(
			tgbotapi.NewInlineKeyboardButtonData("Вперёд! ▶", "next:show"),
		),
	)
	msg := tgbotapi.NewMessage(chatID, startText)
	msg.ParseMode = "HTML"
	msg.ReplyMarkup = keyboard
	if _, err := h.Bot.Send(msg); err != nil {
		log.Println("sendStartMenu:", err)
	}
	// 2. Фото
	photoPath := filepath.Join(h.PhotoDir, "images", "map_nn.jpg")
	photo := tgbotapi.NewPhoto(chatID, tgbotapi.FilePath(photoPath))
	if _, err := h.Bot.Send(photo); err != nil {
		log.Println("sendStartMenu photo:", err)
	}
}

// --- Подробнее ---

func (h *Handler) sendDetails(chatID int64) {
	// 1. Текст (большой, с HTML-разметкой)
	msg := tgbotapi.NewMessage(chatID, detailsText)
	msg.ParseMode = "HTML"
	if _, err := h.Bot.Send(msg); err != nil {
		log.Println("send details text:", err)
	}

	// 2. Два фото
	detailsPhotos := []string{
		"images/nn_in_plan_1.jpg",
		"images/nn_in_plan_2.jpg",
	}
	for _, rel := range detailsPhotos {
		fullPath := filepath.Join(h.PhotoDir, rel)
		photo := tgbotapi.NewPhoto(chatID, tgbotapi.FilePath(fullPath))
		if _, err := h.Bot.Send(photo); err != nil {
			log.Printf("send details photo %s: %v", fullPath, err)
		}
	}

	// 3. Кнопка возврата
	back := tgbotapi.NewInlineKeyboardMarkup(
		tgbotapi.NewInlineKeyboardRow(
			tgbotapi.NewInlineKeyboardButtonData("◀ Вернуться к началу путешествия", "menu:start"),
		),
	)
	backMsg := tgbotapi.NewMessage(chatID, "Выберите действие:")
	backMsg.ReplyMarkup = back
	if _, err := h.Bot.Send(backMsg); err != nil {
		log.Println("send details back:", err)
	}
}

func (h *Handler) sendNextObject(chatID int64) {
	// Смотрим, какой объект сейчас "текущий" у этого чата
	h.mu.Lock()
	cur, has := h.current[chatID]
	h.mu.Unlock()

	var obj *storage.Object
	var err error
	if !has {
		obj, err = storage.FirstObject(h.DB)
	} else {
		obj, err = storage.NextObject(h.DB, cur)
	}
	if err != nil {
		log.Println("sendNextObject query:", err)
		h.send(chatID, "Ошибка при чтении базы.")
		return
	}
	if obj == nil {
		// Объекты закончились — сбрасываем состояние и предлагаем начать заново
		h.mu.Lock()
		delete(h.current, chatID)
		h.mu.Unlock()
		h.send(chatID, "Объекты закончились. Нажмите «Вперёд!», чтобы начать сначала.")
		return
	}

	// Запоминаем текущий объект
	if obj.NumInWay.Valid {
		h.mu.Lock()
		h.current[chatID] = obj.NumInWay.Int64
		h.mu.Unlock()
	}

	h.sendObject(chatID, obj)
}

func (h *Handler) sendObject(chatID int64, obj *storage.Object) {
	// 1. Название + адрес
	text := "🏭 <b>" + obj.Name + "</b>"
	if obj.Address.Valid && obj.Address.String != "" {
		text += "\n📍 " + obj.Address.String
	}
	msg := tgbotapi.NewMessage(chatID, text)
	msg.ParseMode = "HTML"
	if _, err := h.Bot.Send(msg); err != nil {
		log.Println("sendObject title:", err)
	}

	// 2. Записи (general / wwii / quote) по порядку SortOrder
	records, err := storage.RecordsByObject(h.DB, obj.Id)
	if err != nil {
		log.Println("sendObject records:", err)
	} else {
		for _, r := range records {
			rec := tgbotapi.NewMessage(chatID, r.Text)
			rec.ParseMode = "HTML"
			if _, err := h.Bot.Send(rec); err != nil {
				log.Println("sendObject record:", err)
			}
		}
	}

	// 3. Фото объекта
	photos, err := storage.PhotosByObject(h.DB, obj.Id)
	if err != nil {
		log.Println("sendObject photos:", err)
	} else {
		for _, p := range photos {
			fullPath := filepath.Join(h.PhotoDir, p.PathToImg)
			photo := tgbotapi.NewPhoto(chatID, tgbotapi.FilePath(fullPath))
			if _, err := h.Bot.Send(photo); err != nil {
				log.Printf("sendObject photo %s: %v", fullPath, err)
			}
		}
	}

	// 4. Кнопка "Вперёд!" для перехода к следующему объекту
	next := tgbotapi.NewInlineKeyboardMarkup(
		tgbotapi.NewInlineKeyboardRow(
			tgbotapi.NewInlineKeyboardButtonData("Вперёд! ▶", "next:show"),
		),
		tgbotapi.NewInlineKeyboardRow(
			tgbotapi.NewInlineKeyboardButtonData("◀ Вернуться к началу", "menu:start"),
		),
	)
	nav := tgbotapi.NewMessage(chatID, "Выберите действие:")
	nav.ReplyMarkup = next
	if _, err := h.Bot.Send(nav); err != nil {
		log.Println("sendObject nav:", err)
	}
}


func (h *Handler) send(chatID int64, text string) {
	msg := tgbotapi.NewMessage(chatID, text)
	if _, err := h.Bot.Send(msg); err != nil {
		log.Println(err)
	}
}