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
	}
}

// --- Меню ---

func (h *Handler) sendStartMenu(chatID int64) {
	keyboard := tgbotapi.NewInlineKeyboardMarkup(
		tgbotapi.NewInlineKeyboardRow(
			tgbotapi.NewInlineKeyboardButtonData("Подробнее", "details:show"),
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

func (h *Handler) onStart(msg *tgbotapi.Message) {
	text := "Привет! Я показываю карточки заводов.\n\n" +
		"/details — подробнее о Нижнем Новгороде в годы ВОВ\n" +
		"/next — показать следующий объект"
	h.send(msg.Chat.ID, text)
}

func (h *Handler) onDetails(msg *tgbotapi.Message) {
	// Сначала текст
	h.send(msg.Chat.ID, "Нижний Новгород в годы Великой Отечественной войны...")

	// Потом фото (если есть)
	photos := []string{
		filepath.Join(h.PhotoDir, "nizhny", "1.jpg"),
		filepath.Join(h.PhotoDir, "nizhny", "2.jpg"),
	}
	for _, p := range photos {
		photo := tgbotapi.NewPhoto(msg.Chat.ID, tgbotapi.FilePath(p))
		if _, err := h.Bot.Send(photo); err != nil {
			log.Printf("send photo %s: %v", p, err)
		}
	}
}

func (h *Handler) onNext(msg *tgbotapi.Message) {
	chatID := msg.Chat.ID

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
		log.Println(err)
		h.send(chatID, "Ошибка при чтении базы.")
		return
	}
	if obj == nil {
		h.send(chatID, "Объекты закончились. Напишите /next, чтобы начать сначала.")
		h.mu.Lock()
		delete(h.current, chatID)
		h.mu.Unlock()
		return
	}

	// Сохраняем состояние
	h.mu.Lock()
	h.current[chatID] = obj.NumInWay.Int64
	h.mu.Unlock()

	h.sendObject(chatID, obj)
}

func (h *Handler) sendObject(chatID int64, obj *storage.Object) {
	text := obj.Name
	if obj.Address.Valid {
		text += "\nАдрес: " + obj.Address.String
	}
	h.send(chatID, text)

	records, err := storage.RecordsByObject(h.DB, obj.Id)
	if err != nil {
		log.Println("records:", err)
	} else {
		for _, r := range records {
			h.send(chatID, r.Text)
		}
	}

	photos, err := storage.PhotosByObject(h.DB, obj.Id)
	if err != nil {
		log.Println("photos:", err)
		return
	}
	for _, p := range photos {
		fullPath := filepath.Join(h.PhotoDir, p.PathToImg)
		photo := tgbotapi.NewPhoto(chatID, tgbotapi.FilePath(fullPath))
		if _, err := h.Bot.Send(photo); err != nil {
			log.Printf("send photo %s: %v", fullPath, err)
		}
	}
}

func (h *Handler) send(chatID int64, text string) {
	msg := tgbotapi.NewMessage(chatID, text)
	if _, err := h.Bot.Send(msg); err != nil {
		log.Println(err)
	}
}