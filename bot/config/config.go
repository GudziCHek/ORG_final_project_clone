package config

import "os"

type Config struct {
	BotToken string
	DBPath   string
	PhotoDir string
}

func Load() Config {
	return Config{
		BotToken: os.Getenv("BOT_TOKEN"),
		DBPath:   getEnv("DB_PATH", "mydb.db"),
		PhotoDir: getEnv("PHOTO_DIR", "data"),
	}
}

func getEnv(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}