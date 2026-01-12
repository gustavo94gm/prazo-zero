FROM golang:1.25-alpine AS builder

RUN apk add --no-cache git

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build \
    -ldflags='-w -s -extldflags "-static"' \
    -o main .

FROM alpine:latest

RUN apk add --no-cache ca-certificates wget

COPY --from=builder /app/main /main

EXPOSE 3003

CMD ["/main"]