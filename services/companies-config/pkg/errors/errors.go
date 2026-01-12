package errors

import "errors"

var (
	ErrNotFound          = errors.New("resource not found")
	ErrUnauthorized      = errors.New("unauthorized")
	ErrForbidden         = errors.New("forbidden")
	ErrBadRequest        = errors.New("bad request")
	ErrConflict          = errors.New("resource already exists")
	ErrInternalServer    = errors.New("internal server error")
	ErrInvalidToken      = errors.New("invalid token")
	ErrExpiredToken      = errors.New("expired token")
	ErrInvalidInput      = errors.New("invalid input")
	ErrCompanyNotFound   = errors.New("company not found")
	ErrMemberNotFound    = errors.New("member not found")
	ErrInviteNotFound    = errors.New("invite not found")
	ErrInviteExpired     = errors.New("invite expired")
	ErrMemberExists      = errors.New("member already exists in company")
	ErrNotCompanyOwner   = errors.New("only company owner can perform this action")
)
