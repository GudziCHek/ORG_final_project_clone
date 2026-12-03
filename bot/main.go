package main

import (
	"log"

	"org_final/bot"
	"org_final/config"
	"org_final/storage"
)

func main() {
	cfg := config.Load()

	if cfg.BotToken == "" {
		log.Fatal("BOT_TOKEN не задан. Установите переменную окружения BOT_TOKEN.")
	}

	db, err := storage.Open(cfg.DBPath)
	if err != nil {
		log.Fatalf("не удалось открыть БД %s: %v", cfg.DBPath, err)
	}
	defer db.Close()

	h := bot.NewHandler(nil, db, cfg.PhotoDir, cfg.DetailsPhoto)

	if err := bot.Run(cfg.BotToken, h); err != nil {
		log.Fatalf("бот остановлен: %v", err)
	}
}