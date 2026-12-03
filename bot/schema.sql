PRAGMA foreign_keys = ON;

-- Типы объектов
CREATE TABLE IF NOT EXISTS ObjectType (
    Id   TEXT PRIMARY KEY,
    Name TEXT NOT NULL
);

-- Справочник видов записей
CREATE TABLE IF NOT EXISTS RecordKind (
    Code TEXT PRIMARY KEY,      -- 'general' | 'wwii' | 'quote'
    Name TEXT NOT NULL
);

-- Объекты
CREATE TABLE IF NOT EXISTS Object (
    Id       TEXT PRIMARY KEY,
    Name     TEXT NOT NULL,
    IdType   TEXT,
    Address  TEXT,
    NumInWay INTEGER,           -- порядок объектов: 1 завод, 2 завод, ...
    FOREIGN KEY (IdType) REFERENCES ObjectType(Id) ON DELETE SET NULL
);

-- Фото объекта
CREATE TABLE IF NOT EXISTS ObjectPhoto (
    Id        TEXT PRIMARY KEY,
    IdObject  TEXT NOT NULL,
    pathToImg TEXT NOT NULL,
    FOREIGN KEY (IdObject) REFERENCES Object(Id) ON DELETE CASCADE
);

-- Записи объекта
CREATE TABLE IF NOT EXISTS ObjectRecord (
    Id         TEXT PRIMARY KEY,
    IdObject   TEXT NOT NULL,
    RecordKind TEXT NOT NULL,
    Text       TEXT NOT NULL,
    SortOrder  INTEGER NOT NULL DEFAULT 0,   -- порядок записей внутри объекта
    FOREIGN KEY (IdObject)   REFERENCES Object(Id) ON DELETE CASCADE,
    FOREIGN KEY (RecordKind) REFERENCES RecordKind(Code)
);

-- Индексы
CREATE INDEX IF NOT EXISTS idx_object_type        ON Object(IdType);
CREATE INDEX IF NOT EXISTS idx_object_num_in_way  ON Object(NumInWay);
CREATE INDEX IF NOT EXISTS idx_photo_object       ON ObjectPhoto(IdObject);
CREATE INDEX IF NOT EXISTS idx_record_object_sort ON ObjectRecord(IdObject, SortOrder);
CREATE INDEX IF NOT EXISTS idx_record_kind        ON ObjectRecord(RecordKind);

-- Заполняем справочник
INSERT OR IGNORE INTO RecordKind (Code, Name) VALUES
    ('general', 'Общая информация'),
    ('wwii',    'Информация во время ВОВ'),
    ('quote',   'Цитата');