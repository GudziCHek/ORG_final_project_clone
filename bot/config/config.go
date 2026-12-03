package config

import "os"

type Config struct {
	BotToken     string
	DBPath       string
	PhotoDir     string
	DetailsPhoto []string 
}

func Load() Config {
	return Config{
		BotToken: os.Getenv("BOT_TOKEN"),
		DBPath:   getEnv("DB_PATH", "dbORG.db"),
		PhotoDir: getEnv("PHOTO_DIR", "data"),
		DetailsPhoto: []string{
			"nizhny/details_1.jpg",
			"nizhny/details_2.jpg",
		},
	}
}

func getEnv(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}