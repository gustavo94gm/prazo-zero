package handlers

import "github.com/gin-gonic/gin"

func HealthCheck(c *gin.Context) {
	res := map[string]interface{}{
		"data": "Server is up and running",
	}
	c.JSON(200, res)
}