package services

import (
	"context"
	"fmt"
	"regexp"
	"strconv"
	"strings"

	"product-service/internal/repository"
	"product-service/pkg/types"
)

type ProductService struct {
	productRepo *repository.ProductRepository
}

func NewProductService(productRepo *repository.ProductRepository) *ProductService {
	return &ProductService{
		productRepo: productRepo,
	}
}

func (s *ProductService) GetProducts(ctx context.Context, companyID string, params types.ProductQueryParams) (*types.PaginatedResponse, error) {
	if companyID == "" {
		return nil, fmt.Errorf("company_id is required")
	}

	if params.Page <= 0 {
		params.Page = 1
	}
	if params.PageSize <= 0 {
		params.PageSize = 20
	}
	if params.PageSize > 100 {
		params.PageSize = 100
	}

	if params.Search != "" {
		params.Search = strings.TrimSpace(params.Search)
		if len(params.Search) < 2 {
			return nil, fmt.Errorf("search term must be at least 2 characters")
		}
	}

	if params.EAN != "" {
		if !s.isValidEAN(params.EAN) {
			return nil, fmt.Errorf("invalid EAN format")
		}
	}

	products, total, err := s.productRepo.GetProducts(ctx, companyID, params)
	if err != nil {
		return nil, fmt.Errorf("failed to get products: %v", err)
	}

	totalPages := (total + params.PageSize - 1) / params.PageSize
	hasNext := params.Page < totalPages
	hasPrev := params.Page > 1

	return &types.PaginatedResponse{
		Items:      products,
		Page:       params.Page,
		PageSize:   params.PageSize,
		Total:      total,
		TotalPages: totalPages,
		HasNext:    hasNext,
		HasPrev:    hasPrev,
	}, nil
}

func (s *ProductService) GetProductByID(ctx context.Context, companyID, productID string) (*types.Product, error) {
	if companyID == "" {
		return nil, fmt.Errorf("company_id is required")
	}
	if productID == "" {
		return nil, fmt.Errorf("product_id is required")
	}

	return s.productRepo.GetProductByID(ctx, companyID, productID)
}

func (s *ProductService) GetProductByEAN(ctx context.Context, companyID, ean string) (*types.Product, error) {
	if companyID == "" {
		return nil, fmt.Errorf("company_id is required")
	}
	if ean == "" {
		return nil, fmt.Errorf("ean is required")
	}
	if !s.isValidEAN(ean) {
		return nil, fmt.Errorf("invalid EAN format")
	}

	return s.productRepo.GetProductByEAN(ctx, companyID, ean)
}

func (s *ProductService) CreateProduct(ctx context.Context, companyID string, req *types.CreateProductRequest) (*types.Product, error) {
	if companyID == "" {
		return nil, fmt.Errorf("company_id is required")
	}

	if err := s.validateCreateProductRequest(req); err != nil {
		return nil, err
	}

	s.sanitizeCreateProductRequest(req)

	existingProduct, err := s.productRepo.GetProductByEAN(ctx, companyID, req.EAN)
	if err == nil && existingProduct != nil {
		return nil, fmt.Errorf("product with EAN %s already exists for this company", req.EAN)
	}

	return s.productRepo.CreateProduct(ctx, companyID, req)
}

func (s *ProductService) UpdateProduct(ctx context.Context, companyID, productID string, req *types.UpdateProductRequest) (*types.Product, error) {
	if companyID == "" {
		return nil, fmt.Errorf("company_id is required")
	}
	if productID == "" {
		return nil, fmt.Errorf("product_id is required")
	}

	if err := s.validateUpdateProductRequest(req); err != nil {
		return nil, err
	}

	s.sanitizeUpdateProductRequest(req)

	return s.productRepo.UpdateProduct(ctx, companyID, productID, req)
}

func (s *ProductService) DeleteProduct(ctx context.Context, companyID, productID string) error {
	if companyID == "" {
		return fmt.Errorf("company_id is required")
	}
	if productID == "" {
		return fmt.Errorf("product_id is required")
	}

	inventories, err := s.productRepo.GetStoreInventories(ctx, companyID, productID)
	if err != nil {
		return fmt.Errorf("failed to check product inventory: %v", err)
	}

	for _, inventory := range inventories {
		if inventory.QuantityInStock > 0 || inventory.QuantityReserved > 0 {
			return fmt.Errorf("cannot delete product with existing stock. Please remove all inventory first")
		}
	}

	return s.productRepo.DeleteProduct(ctx, companyID, productID)
}

func (s *ProductService) GetProductInventories(ctx context.Context, companyID, productID string) ([]types.StoreInventory, error) {
	if companyID == "" {
		return nil, fmt.Errorf("company_id is required")
	}
	if productID == "" {
		return nil, fmt.Errorf("product_id is required")
	}

	_, err := s.productRepo.GetProductByID(ctx, companyID, productID)
	if err != nil {
		return nil, err
	}

	return s.productRepo.GetStoreInventories(ctx, companyID, productID)
}

func (s *ProductService) validateCreateProductRequest(req *types.CreateProductRequest) error {
	if req.EAN == "" {
		return fmt.Errorf("EAN is required")
	}
	if !s.isValidEAN(req.EAN) {
		return fmt.Errorf("invalid EAN format")
	}
	if req.Name == "" {
		return fmt.Errorf("name is required")
	}
	if len(req.Name) < 2 {
		return fmt.Errorf("name must be at least 2 characters")
	}
	if len(req.Name) > 255 {
		return fmt.Errorf("name must not exceed 255 characters")
	}
	if req.Unit == "" {
		req.Unit = "un"
	}
	if req.MinStockAlert < 0 {
		return fmt.Errorf("min_stock_alert cannot be negative")
	}
	if req.MaxStockCapacity != nil && *req.MaxStockCapacity < 0 {
		return fmt.Errorf("max_stock_capacity cannot be negative")
	}
	if req.MaxStockCapacity != nil && *req.MaxStockCapacity < req.MinStockAlert {
		return fmt.Errorf("max_stock_capacity cannot be less than min_stock_alert")
	}
	if req.Weight != nil && *req.Weight < 0 {
		return fmt.Errorf("weight cannot be negative")
	}

	if req.InternalCode != nil && len(*req.InternalCode) > 50 {
		return fmt.Errorf("internal_code must not exceed 50 characters")
	}
	if req.CustomName != nil && len(*req.CustomName) > 255 {
		return fmt.Errorf("custom_name must not exceed 255 characters")
	}
	if req.CustomCategory != nil && len(*req.CustomCategory) > 255 {
		return fmt.Errorf("custom_category must not exceed 255 characters")
	}
	if req.Brand != nil && len(*req.Brand) > 100 {
		return fmt.Errorf("brand must not exceed 100 characters")
	}
	if req.CategoryPath != nil && len(*req.CategoryPath) > 255 {
		return fmt.Errorf("category_path must not exceed 255 characters")
	}
	if req.Description != nil && len(*req.Description) > 1000 {
		return fmt.Errorf("description must not exceed 1000 characters")
	}

	return nil
}

func (s *ProductService) validateUpdateProductRequest(req *types.UpdateProductRequest) error {
	if req.Name != nil {
		if len(*req.Name) < 2 {
			return fmt.Errorf("name must be at least 2 characters")
		}
		if len(*req.Name) > 255 {
			return fmt.Errorf("name must not exceed 255 characters")
		}
	}
	if req.MinStockAlert != nil && *req.MinStockAlert < 0 {
		return fmt.Errorf("min_stock_alert cannot be negative")
	}
	if req.MaxStockCapacity != nil && *req.MaxStockCapacity < 0 {
		return fmt.Errorf("max_stock_capacity cannot be negative")
	}
	if req.Weight != nil && *req.Weight < 0 {
		return fmt.Errorf("weight cannot be negative")
	}

	if req.InternalCode != nil && len(*req.InternalCode) > 50 {
		return fmt.Errorf("internal_code must not exceed 50 characters")
	}
	if req.CustomName != nil && len(*req.CustomName) > 255 {
		return fmt.Errorf("custom_name must not exceed 255 characters")
	}
	if req.CustomCategory != nil && len(*req.CustomCategory) > 255 {
		return fmt.Errorf("custom_category must not exceed 255 characters")
	}
	if req.Brand != nil && len(*req.Brand) > 100 {
		return fmt.Errorf("brand must not exceed 100 characters")
	}
	if req.CategoryPath != nil && len(*req.CategoryPath) > 255 {
		return fmt.Errorf("category_path must not exceed 255 characters")
	}
	if req.Description != nil && len(*req.Description) > 1000 {
		return fmt.Errorf("description must not exceed 1000 characters")
	}

	return nil
}

func (s *ProductService) sanitizeCreateProductRequest(req *types.CreateProductRequest) {
	req.EAN = strings.TrimSpace(req.EAN)
	req.Name = strings.TrimSpace(req.Name)
	req.Unit = strings.TrimSpace(req.Unit)

	if req.Brand != nil {
		*req.Brand = strings.TrimSpace(*req.Brand)
	}
	if req.CategoryPath != nil {
		*req.CategoryPath = strings.TrimSpace(*req.CategoryPath)
	}
	if req.Description != nil {
		*req.Description = strings.TrimSpace(*req.Description)
	}
	if req.CustomName != nil {
		*req.CustomName = strings.TrimSpace(*req.CustomName)
	}
	if req.CustomCategory != nil {
		*req.CustomCategory = strings.TrimSpace(*req.CustomCategory)
	}
	if req.InternalCode != nil {
		*req.InternalCode = strings.TrimSpace(*req.InternalCode)
	}
}

func (s *ProductService) sanitizeUpdateProductRequest(req *types.UpdateProductRequest) {
	if req.Name != nil {
		*req.Name = strings.TrimSpace(*req.Name)
	}
	if req.Unit != nil {
		*req.Unit = strings.TrimSpace(*req.Unit)
	}
	if req.Brand != nil {
		*req.Brand = strings.TrimSpace(*req.Brand)
	}
	if req.CategoryPath != nil {
		*req.CategoryPath = strings.TrimSpace(*req.CategoryPath)
	}
	if req.Description != nil {
		*req.Description = strings.TrimSpace(*req.Description)
	}
	if req.CustomName != nil {
		*req.CustomName = strings.TrimSpace(*req.CustomName)
	}
	if req.CustomCategory != nil {
		*req.CustomCategory = strings.TrimSpace(*req.CustomCategory)
	}
	if req.InternalCode != nil {
		*req.InternalCode = strings.TrimSpace(*req.InternalCode)
	}
}

func (s *ProductService) isValidEAN(ean string) bool {
	ean = strings.ReplaceAll(ean, " ", "")
	
	if !regexp.MustCompile(`^\d{8}$|^\d{12}$|^\d{13}$|^\d{14}$`).MatchString(ean) {
		return false
	}

	if len(ean) == 13 {
		return s.validateEAN13Checksum(ean)
	}

	return true
}

func (s *ProductService) validateEAN13Checksum(ean string) bool {
	if len(ean) != 13 {
		return false
	}

	sum := 0
	for i, char := range ean[:12] {
		digit, err := strconv.Atoi(string(char))
		if err != nil {
			return false
		}

		if i%2 == 0 {
			sum += digit
		} else {
			sum += digit * 3
		}
	}

	checkDigit := (10 - (sum % 10)) % 10
	lastDigit, err := strconv.Atoi(string(ean[12]))
	if err != nil {
		return false
	}

	return checkDigit == lastDigit
}

func (s *ProductService) GetLowStockProducts(ctx context.Context, companyID string) ([]types.Product, error) {
	if companyID == "" {
		return nil, fmt.Errorf("company_id is required")
	}

	params := types.ProductQueryParams{
		Page:     1,
		PageSize: 100,
		WithStock: true,
	}

	products, _, err := s.productRepo.GetProducts(ctx, companyID, params)
	if err != nil {
		return nil, err
	}

	var lowStockProducts []types.Product
	for _, product := range products {
		if product.TotalStock <= product.MinStockAlert {
			lowStockProducts = append(lowStockProducts, product)
		}
	}

	return lowStockProducts, nil
}

func (s *ProductService) IsHealthy(ctx context.Context) bool {
	return s.productRepo.IsHealthy(ctx)
}

func (s *ProductService) SearchProductsByName(ctx context.Context, companyID, searchTerm string, limit int) ([]types.Product, error) {
	if companyID == "" {
		return nil, fmt.Errorf("company_id is required")
	}
	if searchTerm == "" {
		return nil, fmt.Errorf("search_term is required")
	}

	if limit <= 0 {
		limit = 10
	}
	if limit > 50 {
		limit = 50
	}

	params := types.ProductQueryParams{
		Search:   searchTerm,
		Page:     1,
		PageSize: limit,
	}

	products, _, err := s.productRepo.GetProducts(ctx, companyID, params)
	if err != nil {
		return nil, err
	}

	return products, nil
}