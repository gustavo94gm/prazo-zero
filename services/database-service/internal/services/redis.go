package services

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"time"

	"database-service/internal/config"
	"database-service/pkg/types"

	"github.com/redis/go-redis/v9"
)

// RedisService handles Redis connections and caching operations
type RedisService struct {
	client *redis.Client
	config *config.Config
}

// NewRedisService creates a new Redis service
func NewRedisService(cfg *config.Config) (*RedisService, error) {
	if cfg.RedisURL == "" {
		log.Println("Redis URL not configured, skipping Redis initialization")
		return &RedisService{config: cfg}, nil
	}

	// Parse Redis URL
	opt, err := redis.ParseURL(cfg.RedisURL)
	if err != nil {
		return nil, fmt.Errorf("failed to parse Redis URL: %v", err)
	}

	// Create Redis client
	client := redis.NewClient(opt)

	// Test the connection
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := client.Ping(ctx).Err(); err != nil {
		return nil, fmt.Errorf("failed to ping Redis: %v", err)
	}

	log.Printf("Redis connection established successfully")

	return &RedisService{
		client: client,
		config: cfg,
	}, nil
}

// CacheKey generates a cache key from SQL and arguments
func (rs *RedisService) CacheKey(sql string, args []interface{}) string {
	key := fmt.Sprintf("query:%s", sql)
	if len(args) > 0 {
		argsJSON, _ := json.Marshal(args)
		key = fmt.Sprintf("%s:%s", key, string(argsJSON))
	}
	return key
}

// GetCachedQuery retrieves a cached query result
func (rs *RedisService) GetCachedQuery(ctx context.Context, key string) (*types.QueryResponse, error) {
	if rs.client == nil {
		return nil, nil // Redis not configured
	}

	start := time.Now()
	
	result, err := rs.client.Get(ctx, key).Result()
	if err != nil {
		if err == redis.Nil {
			// Cache miss
			return nil, nil
		}
		log.Printf("Redis get failed (took %v): %v", time.Since(start), err)
		return nil, err
	}

	var response types.QueryResponse
	if err := json.Unmarshal([]byte(result), &response); err != nil {
		log.Printf("Failed to unmarshal cached result: %v", err)
		return nil, err
	}

	log.Printf("Cache hit (took %v): %s", time.Since(start), key[:50])
	return &response, nil
}

// CacheQuery stores a query result in cache
func (rs *RedisService) CacheQuery(ctx context.Context, key string, response *types.QueryResponse) error {
	if rs.client == nil {
		return nil // Redis not configured
	}

	start := time.Now()
	
	data, err := json.Marshal(response)
	if err != nil {
		log.Printf("Failed to marshal response for caching: %v", err)
		return err
	}

	if err := rs.client.Set(ctx, key, data, rs.config.CacheTTL).Err(); err != nil {
		log.Printf("Redis set failed (took %v): %v", time.Since(start), err)
		return err
	}

	log.Printf("Query cached (took %v): %s", time.Since(start), key[:50])
	return nil
}

// InvalidatePattern invalidates all keys matching a pattern
func (r *RedisService) InvalidatePattern(ctx context.Context, pattern string) error {
	if r.client == nil {
		return nil // Redis is optional
	}

	keys, err := r.client.Keys(ctx, pattern).Result()
	if err != nil {
		return err
	}

	if len(keys) > 0 {
		return r.client.Del(ctx, keys...).Err()
	}

	return nil
}

// Health returns Redis health status
func (rs *RedisService) Health(ctx context.Context) (*types.RedisHealth, error) {
	if rs.client == nil {
		return &types.RedisHealth{
			Status: "disabled",
		}, nil
	}

	start := time.Now()
	
	err := rs.client.Ping(ctx).Err()
	latency := time.Since(start)
	
	status := "healthy"
	if err != nil {
		status = "unhealthy"
	}

	return &types.RedisHealth{
		Status:  status,
		Latency: latency,
	}, err
}

// FlushAll removes all cached entries (use with caution)
func (rs *RedisService) FlushAll(ctx context.Context) error {
	if rs.client == nil {
		return nil // Redis not configured
	}

	log.Println("WARNING: Flushing all Redis cache")
	return rs.client.FlushAll(ctx).Err()
}

// Close closes the Redis connection
func (rs *RedisService) Close() error {
	if rs.client != nil {
		log.Println("Closing Redis connection")
		return rs.client.Close()
	}
	return nil
}

// GetStats returns basic Redis statistics
func (rs *RedisService) GetStats(ctx context.Context) (map[string]string, error) {
	if rs.client == nil {
		return map[string]string{"status": "disabled"}, nil
	}

	info, err := rs.client.Info(ctx).Result()
	if err != nil {
		return nil, err
	}

	// Parse basic info - simplified version
	stats := map[string]string{
		"status": "connected",
		"info":   info[:100], // First 100 chars
	}

	return stats, nil
}
