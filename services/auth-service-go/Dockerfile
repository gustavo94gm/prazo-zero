FROM golang:1.25-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./

RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o auth-service-go ./cmd

FROM alpine:latest

COPY --from=builder /app/auth-service-go .

EXPOSE 8081

CMD ["./auth-service-go"]