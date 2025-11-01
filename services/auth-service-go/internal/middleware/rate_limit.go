package middleware

import (
	"time"

	"github.com/gin-gonic/gin"
	cache "github.com/patrickmn/go-cache"
	"golang.org/x/time/rate"
)

// RateLimiter baseado em IP usando go-cache para gerenciar limiters
type RateLimiter struct {
	cache *cache.Cache
	r     rate.Limit
	b     int
}

// NewRateLimiter cria um novo rate limiter com os parâmetros especificados
// r: taxa de requisições permitidas
// b: burst size (quantas requisições podem ser feitas instantaneamente)
func NewRateLimiter(r rate.Limit, b int) *RateLimiter {
	return &RateLimiter{
		cache: cache.New(5*time.Minute, 10*time.Minute),
		r:     r,
		b:     b,
	}
}

func (rl *RateLimiter) getLimiter(ip string) *rate.Limiter {
	if limiter, found := rl.cache.Get(ip); found {
		return limiter.(*rate.Limiter)
	}

	limiter := rate.NewLimiter(rl.r, rl.b)
	rl.cache.Set(ip, limiter, cache.DefaultExpiration)
	
	return limiter
}

func (rl *RateLimiter) Middleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		ip := c.ClientIP()
		limiter := rl.getLimiter(ip)

		if !limiter.Allow() {
			c.AbortWithStatusJSON(429, gin.H{
				"error":       "too many requests",
				"retry_after": "60s",
			})
			return
		}

		c.Next()
	}
}

func (rl *RateLimiter) GetLimiterCount() int {
	return rl.cache.ItemCount()
}

func (rl *RateLimiter) FlushLimiters() {
	rl.cache.Flush()
}
