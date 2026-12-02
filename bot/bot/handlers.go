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
	Bot      *tgbotapi.BotAPI
	DB       *sql.DB
	PhotoDir string

	mu       sync.Mutex
	current  map[int64]int64 // chatID -> NumInWay текущего объекта
}

func NewHandler(bot *tgbotapi.BotAPI, db *sql.DB, photoDir string) *Handler {
	return &Handler{
		Bot:      bot,
		DB:       db,
		PhotoDir: photoDir,
		current:  make(map[int64]int64),
	}
}

func (h *Handler) Handle(update tgbotapi.Update) {
	if update.Message == nil {
		return
	}
	msg := update.Message
	if !msg.IsCommand() {
		return
	}
	switch msg.Command() {
	case "start":
		h.onStart(msg)
	case "details":
		h.onDetails(msg)
	case "next":
		h.onNext(msg)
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