package handlers

import (
	"net/http"
	"strconv"

	"product-service/internal/middleware"
	"product-service/internal/services"
	"product-service/pkg/types"

	"github.com/gin-gonic/gin"
)

type ProductHandlers struct {
	productService *services.ProductService
}

func NewProductHandlers(productService *services.ProductService) *ProductHandlers {
	return &ProductHandlers{
		productService: productService,
	}
}

func (h *ProductHandlers) GetProducts(c *gin.Context) {
	companyID, err := middleware.GetCompanyID(c)
	if err != nil {
		h.errorResponse(c, http.StatusUnauthorized, "Authentication required", err.Error())
		return
	}

	params := types.ProductQueryParams{}

	if page := c.Query("page"); page != "" {
		if p, err := strconv.Atoi(page); err == nil {
			params.Page = p
		}
	}

	if pageSize := c.Query("page_size"); pageSize != "" {
		if ps, err := strconv.Atoi(pageSize); err == nil {
			params.PageSize = ps
		}
	}

	params.Search = c.Query("search")
	params.EAN = c.Query("ean")
	params.Category = c.Query("category")
	params.Brand = c.Query("brand")
	params.InternalCode = c.Query("internal_code")
	params.StoreID = c.Query("store_id")

	if isActive := c.Query("is_active"); isActive != "" {
		if active, err := strconv.ParseBool(isActive); err == nil {
			params.IsActive = &active
		}
	}

	if withStock := c.Query("with_stock"); withStock != "" {
		if stock, err := strconv.ParseBool(withStock); err == nil {
			params.WithStock = stock
		}
	}

	result, err := h.productService.GetProducts(c.Request.Context(), companyID, params)
	if err != nil {
		h.errorResponse(c, http.StatusBadRequest, "Failed to get products", err.Error())
		return
	}

	h.successResponse(c, http.StatusOK, result, "Products retrieved successfully")
}

func (h *ProductHandlers) GetProduct(c *gin.Context) {
	companyID, err := middleware.GetCompanyID(c)
	if err != nil {
		h.errorResponse(c, http.StatusUnauthorized, "Authentication required", err.Error())
		return
	}

	productID := c.Param("id")
	if productID == "" {
		h.errorResponse(c, http.StatusBadRequest, "Product ID is required", "missing product ID in path")
		return
	}

	product, err := h.productService.GetProductByID(c.Request.Context(), companyID, productID)
	if err != nil {
		if err.Error() == "product not found" {
			h.errorResponse(c, http.StatusNotFound, "Product not found", err.Error())
		} else {
			h.errorResponse(c, http.StatusInternalServerError, "Failed to get product", err.Error())
		}
		return
	}

	h.successResponse(c, http.StatusOK, product, "Product retrieved successfully")
}

func (h *ProductHandlers) GetProductByEAN(c *gin.Context) {
	companyID, err := middleware.GetCompanyID(c)
	if err != nil {
		h.errorResponse(c, http.StatusUnauthorized, "Authentication required", err.Error())
		return
	}

	ean := c.Param("ean")
	if ean == "" {
		h.errorResponse(c, http.StatusBadRequest, "EAN is required", "missing EAN in path")
		return
	}

	product, err := h.productService.GetProductByEAN(c.Request.Context(), companyID, ean)
	if err != nil {
		if err.Error() == "product not found" {
			h.errorResponse(c, http.StatusNotFound, "Product not found", err.Error())
		} else {
			h.errorResponse(c, http.StatusBadRequest, "Failed to get product", err.Error())
		}
		return
	}

	h.successResponse(c, http.StatusOK, product, "Product retrieved successfully")
}

func (h *ProductHandlers) CreateProduct(c *gin.Context) {
	companyID, err := middleware.GetCompanyID(c)
	if err != nil {
		h.errorResponse(c, http.StatusUnauthorized, "Authentication required", err.Error())
		return
	}

	var req types.CreateProductRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		h.errorResponse(c, http.StatusBadRequest, "Invalid request body", err.Error())
		return
	}

	product, err := h.productService.CreateProduct(c.Request.Context(), companyID, &req)
	if err != nil {
		if err.Error() == "product with EAN "+req.EAN+" already exists for this company" {
			h.errorResponse(c, http.StatusConflict, "Product already exists", err.Error())
		} else {
			h.errorResponse(c, http.StatusBadRequest, "Failed to create product", err.Error())
		}
		return
	}

	h.successResponse(c, http.StatusCreated, product, "Product created successfully")
}

func (h *ProductHandlers) UpdateProduct(c *gin.Context) {
	companyID, err := middleware.GetCompanyID(c)
	if err != nil {
		h.errorResponse(c, http.StatusUnauthorized, "Authentication required", err.Error())
		return
	}

	productID := c.Param("id")
	if productID == "" {
		h.errorResponse(c, http.StatusBadRequest, "Product ID is required", "missing product ID in path")
		return
	}

	var req types.UpdateProductRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		h.errorResponse(c, http.StatusBadRequest, "Invalid request body", err.Error())
		return
	}

	product, err := h.productService.UpdateProduct(c.Request.Context(), companyID, productID, &req)
	if err != nil {
		if err.Error() == "product not found" {
			h.errorResponse(c, http.StatusNotFound, "Product not found", err.Error())
		} else {
			h.errorResponse(c, http.StatusBadRequest, "Failed to update product", err.Error())
		}
		return
	}

	h.successResponse(c, http.StatusOK, product, "Product updated successfully")
}

func (h *ProductHandlers) DeleteProduct(c *gin.Context) {
	companyID, err := middleware.GetCompanyID(c)
	if err != nil {
		h.errorResponse(c, http.StatusUnauthorized, "Authentication required", err.Error())
		return
	}

	productID := c.Param("id")
	if productID == "" {
		h.errorResponse(c, http.StatusBadRequest, "Product ID is required", "missing product ID in path")
		return
	}

	err = h.productService.DeleteProduct(c.Request.Context(), companyID, productID)
	if err != nil {
		if err.Error() == "product not found" {
			h.errorResponse(c, http.StatusNotFound, "Product not found", err.Error())
		} else if err.Error() == "cannot delete product with existing stock. Please remove all inventory first" {
			h.errorResponse(c, http.StatusConflict, "Cannot delete product with stock", err.Error())
		} else {
			h.errorResponse(c, http.StatusInternalServerError, "Failed to delete product", err.Error())
		}
		return
	}

	h.successResponse(c, http.StatusOK, nil, "Product deleted successfully")
}

func (h *ProductHandlers) GetProductInventories(c *gin.Context) {
	companyID, err := middleware.GetCompanyID(c)
	if err != nil {
		h.errorResponse(c, http.StatusUnauthorized, "Authentication required", err.Error())
		return
	}

	productID := c.Param("id")
	if productID == "" {
		h.errorResponse(c, http.StatusBadRequest, "Product ID is required", "missing product ID in path")
		return
	}

	inventories, err := h.productService.GetProductInventories(c.Request.Context(), companyID, productID)
	if err != nil {
		if err.Error() == "product not found" {
			h.errorResponse(c, http.StatusNotFound, "Product not found", err.Error())
		} else {
			h.errorResponse(c, http.StatusInternalServerError, "Failed to get inventories", err.Error())
		}
		return
	}

	h.successResponse(c, http.StatusOK, inventories, "Product inventories retrieved successfully")
}

func (h *ProductHandlers) SearchProducts(c *gin.Context) {
	companyID, err := middleware.GetCompanyID(c)
	if err != nil {
		h.errorResponse(c, http.StatusUnauthorized, "Authentication required", err.Error())
		return
	}

	searchTerm := c.Query("q")
	if searchTerm == "" {
		h.errorResponse(c, http.StatusBadRequest, "Search term is required", "missing 'q' parameter")
		return
	}

	limit := 10
	if limitStr := c.Query("limit"); limitStr != "" {
		if l, err := strconv.Atoi(limitStr); err == nil && l > 0 {
			limit = l
		}
	}

	products, err := h.productService.SearchProductsByName(c.Request.Context(), companyID, searchTerm, limit)
	if err != nil {
		h.errorResponse(c, http.StatusBadRequest, "Search failed", err.Error())
		return
	}

	h.successResponse(c, http.StatusOK, products, "Search completed successfully")
}

func (h *ProductHandlers) GetLowStockProducts(c *gin.Context) {
	companyID, err := middleware.GetCompanyID(c)
	if err != nil {
		h.errorResponse(c, http.StatusUnauthorized, "Authentication required", err.Error())
		return
	}

	products, err := h.productService.GetLowStockProducts(c.Request.Context(), companyID)
	if err != nil {
		h.errorResponse(c, http.StatusInternalServerError, "Failed to get low stock products", err.Error())
		return
	}

	h.successResponse(c, http.StatusOK, products, "Low stock products retrieved successfully")
}

func (h *ProductHandlers) successResponse(c *gin.Context, statusCode int, data interface{}, message string) {
	response := types.APIResponse{
		Success: true,
		Data:    data,
		Message: message,
	}
	c.JSON(statusCode, response)
}

func (h *ProductHandlers) errorResponse(c *gin.Context, statusCode int, message, details string) {
	response := types.APIResponse{
		Success: false,
		Error:   details,
		Message: message,
	}
	c.JSON(statusCode, response)
}