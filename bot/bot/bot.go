package bot

import (
	"log"

	tgbotapi "github.com/go-telegram-bot-api/telegram-bot-api/v5"
)

func Run(token string, h *Handler) error {
	bot, err := tgbotapi.NewBotAPI(token)
	if err != nil {
		return err
	}
	h.Bot = bot
	log.Printf("Авторизован как @%s", bot.Self.UserName)

	u := tgbotapi.NewUpdate(0)
	u.Timeout = 60
	updates := bot.GetUpdatesChan(u)

	for update := range updates {
		switch {
		case update.CallbackQuery != nil:
			go h.HandleCallback(update.CallbackQuery)
		case update.Message != nil:
			go h.Handle(update)
		}
	}
	return nil
}