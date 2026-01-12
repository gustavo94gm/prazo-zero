package errors

import "errors"

var (
	ErrPreferencesNotFound     = errors.New("preferences not found")
	ErrPreferencesAlreadyExist = errors.New("preferences already exist")
	ErrInvalidUserID           = errors.New("invalid user ID")
)
