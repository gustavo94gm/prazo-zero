FROM golang:1.25-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./

RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o persons-config cmd/main.go

FROM alpine:latest

RUN apk --no-cache add ca-certificates

RUN addgroup -g 1001 -S appgroup && \
    adduser -u 101 -S appuser -G appgroup

WORKDIR /root/

COPY --from=builder /app/persons-config .

COPY --from=builder /app/.env .

RUN chown appuser:appgroup persons-config .env

USER appuser

EXPOSE 8080

CMD ["./persons-config"]