package main

import (
	"log"
	"net/http"

	tgbotapi "github.com/go-telegram-bot-api/telegram-bot-api/v5"
	"golang.org/x/net/proxy"

	"org_final/bot"
	"org_final/config"
	"org_final/storage"
)

func main() {
	cfg := config.Load()
	if cfg.BotToken == "" {
		log.Fatal("BOT_TOKEN не задан. Установите переменную окружения BOT_TOKEN.")
	}

	// 1. Локальный SOCKS5-прокси (gost, socksserver, v2ray и т.п.)
	proxyAddr := "127.0.0.1:1080"

	dialer, err := proxy.SOCKS5("tcp", proxyAddr, nil, proxy.Direct)
	if err != nil {
		log.Fatalf("Ошибка SOCKS5 dialer: %v", err)
	}
	httpClient := &http.Client{
		Transport: &http.Transport{Dial: dialer.Dial},
	}

	// 2. Бот через прокси
	botAPI, err := tgbotapi.NewBotAPIWithClient(cfg.BotToken, tgbotapi.APIEndpoint, httpClient)
	if err != nil {
		log.Fatalf("Не удалось подключиться к Telegram: %v", err)
	}
	log.Printf("Авторизован как @%s", botAPI.Self.UserName)

	// 3. БД
	db, err := storage.Open(cfg.DBPath)
	if err != nil {
		log.Fatalf("Не удалось открыть БД %s: %v", cfg.DBPath, err)
	}
	defer db.Close()

	// 4. Handler
	h := bot.NewHandler(botAPI, db, cfg.PhotoDir, cfg.DetailsPhoto)

	// 5. Long polling
	u := tgbotapi.NewUpdate(0)
	u.Timeout = 60
	updates := botAPI.GetUpdatesChan(u)

	log.Println("Бот запущен (long polling через SOCKS5)")
	for update := range updates {
		switch {
		case update.CallbackQuery != nil:
			go h.HandleCallback(update.CallbackQuery)
		case update.Message != nil:
			go h.Handle(update)
		}
	}
}