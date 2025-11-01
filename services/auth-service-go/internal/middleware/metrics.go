package middleware

import (
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
)

var (
	httpRequestsTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Name: "auth_service_http_requests_total",
			Help: "Total number of HTTP requests",
		},
		[]string{"method", "endpoint", "status"},
	)

	httpRequestDuration = promauto.NewHistogramVec(
		prometheus.HistogramOpts{
			Name:    "auth_service_http_request_duration_seconds",
			Help:    "Duration of HTTP requests in seconds",
			Buckets: prometheus.DefBuckets,
		},
		[]string{"method", "endpoint", "status"},
	)

	authEventsTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Name: "auth_service_auth_events_total",
			Help: "Total number of authentication events",
		},
		[]string{"event_type", "success"},
	)

	activeUsers = promauto.NewGauge(
		prometheus.GaugeOpts{
			Name: "auth_service_active_users",
			Help: "Number of currently active users",
		},
	)

	databaseOperationsTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Name: "auth_service_database_operations_total",
			Help: "Total number of database operations",
		},
		[]string{"operation", "table", "success"},
	)

	emailsSentTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Name: "auth_service_emails_sent_total",
			Help: "Total number of emails sent",
		},
		[]string{"type", "success"},
	)
)

func PrometheusMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		path := c.FullPath()

		c.Next()

		duration := time.Since(start).Seconds()
		status := strconv.Itoa(c.Writer.Status())

		if path == "" {
			path = c.Request.URL.Path
		}

		httpRequestsTotal.WithLabelValues(c.Request.Method, path, status).Inc()
		httpRequestDuration.WithLabelValues(c.Request.Method, path, status).Observe(duration)
	}
}

func RecordAuthEvent(eventType string, success bool) {
	authEventsTotal.WithLabelValues(eventType, strconv.FormatBool(success)).Inc()
}

func SetActiveUsers(count int) {
	activeUsers.Set(float64(count))
}

func RecordDatabaseOperation(operation, table string, success bool) {
	databaseOperationsTotal.WithLabelValues(operation, table, strconv.FormatBool(success)).Inc()
}

func RecordEmailSent(emailType string, success bool) {
	emailsSentTotal.WithLabelValues(emailType, strconv.FormatBool(success)).Inc()
}
