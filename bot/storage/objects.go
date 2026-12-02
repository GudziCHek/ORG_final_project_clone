package storage

import (
	"database/sql"
)

type Object struct {
	Id       string
	Name     string
	Address  sql.NullString
	NumInWay sql.NullInt64
}

type ObjectPhoto struct {
	Id        string
	IdObject  string
	PathToImg string
}

type ObjectRecord struct {
	Id         string
	RecordKind string
	Text       string
	SortOrder  int
}

// Первый объект по порядку
func FirstObject(db *sql.DB) (*Object, error) {
	return queryObject(db, `
		SELECT Id, Name, Address, NumInWay
		FROM Object
		ORDER BY NumInWay ASC, Id ASC
		LIMIT 1`)
}

// Следующий объект после текущего NumInWay
func NextObject(db *sql.DB, currentNum int64) (*Object, error) {
	return queryObject(db, `
		SELECT Id, Name, Address, NumInWay
		FROM Object
		WHERE NumInWay > ?
		ORDER BY NumInWay ASC, Id ASC
		LIMIT 1`, currentNum)
}

func queryObject(db *sql.DB, q string, args ...any) (*Object, error) {
	var o Object
	err := db.QueryRow(q, args...).Scan(&o.Id, &o.Name, &o.Address, &o.NumInWay)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &o, nil
}

func PhotosByObject(db *sql.DB, idObject string) ([]ObjectPhoto, error) {
	rows, err := db.Query(`
		SELECT Id, IdObject, pathToImg
		FROM ObjectPhoto
		WHERE IdObject = ?
		ORDER BY Id`, idObject)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var res []ObjectPhoto
	for rows.Next() {
		var p ObjectPhoto
		if err := rows.Scan(&p.Id, &p.IdObject, &p.PathToImg); err != nil {
			return nil, err
		}
		res = append(res, p)
	}
	return res, rows.Err()
}

func RecordsByObject(db *sql.DB, idObject string) ([]ObjectRecord, error) {
	rows, err := db.Query(`
		SELECT Id, RecordKind, Text, SortOrder
		FROM ObjectRecord
		WHERE IdObject = ?
		ORDER BY SortOrder ASC, Id ASC`, idObject)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var res []ObjectRecord
	for rows.Next() {
		var r ObjectRecord
		if err := rows.Scan(&r.Id, &r.RecordKind, &r.Text, &r.SortOrder); err != nil {
			return nil, err
		}
		res = append(res, r)
	}
	return res, rows.Err()
}