package repository

import (
	"context"
	"fmt"
	"strings"
	"time"

	"product-service/internal/clients"
	"product-service/pkg/types"
)

type ProductRepository struct {
	dbClient *clients.DatabaseClient
}

func NewProductRepository(dbClient *clients.DatabaseClient) *ProductRepository {
	return &ProductRepository{
		dbClient: dbClient,
	}
}

func (r *ProductRepository) GetProducts(ctx context.Context, companyID string, params types.ProductQueryParams) ([]types.Product, int, error) {
	baseSQL := `
		SELECT 
			-- Global product data
			gp.ean,
			gp.name,
			gp.brand,
			gp.category_path,
			gp.weight,
			gp.unit,
			gp.description,
			gp.image_url,
			
			-- Company product customizations
			cp.id,
			cp.company_id,
			cp.custom_name,
			cp.custom_category,
			cp.internal_code,
			cp.min_stock_alert,
			cp.max_stock_capacity,
			cp.is_active,
			cp.created_at,
			cp.updated_at,
			
			-- Aggregated stock data
			COALESCE(stock_data.total_stock, 0) as total_stock,
			COALESCE(stock_data.total_reserved, 0) as total_reserved
		FROM company_products cp
		JOIN global_products gp ON gp.ean = cp.ean
		LEFT JOIN (
			SELECT 
				company_product_id,
				SUM(quantity_in_stock) as total_stock,
				SUM(quantity_reserved) as total_reserved
			FROM store_inventory si
			%s
			GROUP BY company_product_id
		) stock_data ON stock_data.company_product_id = cp.id
		WHERE cp.company_id = $1
	`

	storeJoinCondition := ""
	argOffset := 2
	args := []interface{}{companyID}

	if params.StoreID != "" {
		storeJoinCondition = "WHERE si.store_id = $" + fmt.Sprintf("%d", argOffset)
		args = append(args, params.StoreID)
		argOffset++
	}

	sql := fmt.Sprintf(baseSQL, storeJoinCondition)

	whereClauses := []string{}

	if params.Search != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("(LOWER(COALESCE(cp.custom_name, gp.name)) LIKE LOWER($%d) OR LOWER(gp.name) LIKE LOWER($%d))", argOffset, argOffset))
		searchTerm := "%" + params.Search + "%"
		args = append(args, searchTerm)
		argOffset++
	}

	if params.EAN != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("gp.ean = $%d", argOffset))
		args = append(args, params.EAN)
		argOffset++
	}

	if params.Category != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("(COALESCE(cp.custom_category, gp.category_path) ILIKE $%d)", argOffset))
		categoryTerm := "%" + params.Category + "%"
		args = append(args, categoryTerm)
		argOffset++
	}

	if params.Brand != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("LOWER(gp.brand) = LOWER($%d)", argOffset))
		args = append(args, params.Brand)
		argOffset++
	}

	if params.InternalCode != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("cp.internal_code = $%d", argOffset))
		args = append(args, params.InternalCode)
		argOffset++
	}

	if params.IsActive != nil {
		whereClauses = append(whereClauses, fmt.Sprintf("cp.is_active = $%d", argOffset))
		args = append(args, *params.IsActive)
		argOffset++
	}

	if params.WithStock {
		whereClauses = append(whereClauses, "COALESCE(stock_data.total_stock, 0) > 0")
	}

	if len(whereClauses) > 0 {
		sql += " AND " + strings.Join(whereClauses, " AND ")
	}

	countSQL := fmt.Sprintf("SELECT COUNT(*) FROM (%s) as count_query", sql)
	countResponse, err := r.dbClient.QuerySingle(ctx, countSQL, args...)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count products: %v", err)
	}

	totalCount := int(countResponse["count"].(int64))

	sql += " ORDER BY COALESCE(cp.custom_name, gp.name), gp.ean"

	if params.PageSize > 0 {
		offset := (params.Page - 1) * params.PageSize
		sql += fmt.Sprintf(" LIMIT $%d OFFSET $%d", argOffset, argOffset+1)
		args = append(args, params.PageSize, offset)
	}

	response, err := r.dbClient.Query(ctx, sql, args...)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to query products: %v", err)
	}

	products := make([]types.Product, 0, len(response.Rows))
	for _, row := range response.Rows {
		product, err := r.mapRowToProduct(row)
		if err != nil {
			return nil, 0, fmt.Errorf("failed to map product: %v", err)
		}
		products = append(products, *product)
	}

	return products, totalCount, nil
}

func (r *ProductRepository) GetProductByID(ctx context.Context, companyID, productID string) (*types.Product, error) {
	sql := `
		SELECT 
			-- Global product data
			gp.ean,
			gp.name,
			gp.brand,
			gp.category_path,
			gp.weight,
			gp.unit,
			gp.description,
			gp.image_url,
			
			-- Company product customizations
			cp.id,
			cp.company_id,
			cp.custom_name,
			cp.custom_category,
			cp.internal_code,
			cp.min_stock_alert,
			cp.max_stock_capacity,
			cp.is_active,
			cp.created_at,
			cp.updated_at,
			
			-- Aggregated stock data
			COALESCE(stock_data.total_stock, 0) as total_stock,
			COALESCE(stock_data.total_reserved, 0) as total_reserved
		FROM company_products cp
		JOIN global_products gp ON gp.ean = cp.ean
		LEFT JOIN (
			SELECT 
				company_product_id,
				SUM(quantity_in_stock) as total_stock,
				SUM(quantity_reserved) as total_reserved
			FROM store_inventory
			GROUP BY company_product_id
		) stock_data ON stock_data.company_product_id = cp.id
		WHERE cp.company_id = $1 AND cp.id = $2
	`

	row, err := r.dbClient.QueryOptional(ctx, sql, companyID, productID)
	if err != nil {
		return nil, fmt.Errorf("failed to query product by ID: %v", err)
	}

	if row == nil {
		return nil, fmt.Errorf("product not found")
	}

	return r.mapRowToProduct(row)
}

func (r *ProductRepository) GetProductByEAN(ctx context.Context, companyID, ean string) (*types.Product, error) {
	sql := `
		SELECT 
			-- Global product data
			gp.ean,
			gp.name,
			gp.brand,
			gp.category_path,
			gp.weight,
			gp.unit,
			gp.description,
			gp.image_url,
			
			-- Company product customizations
			cp.id,
			cp.company_id,
			cp.custom_name,
			cp.custom_category,
			cp.internal_code,
			cp.min_stock_alert,
			cp.max_stock_capacity,
			cp.is_active,
			cp.created_at,
			cp.updated_at,
			
			-- Aggregated stock data
			COALESCE(stock_data.total_stock, 0) as total_stock,
			COALESCE(stock_data.total_reserved, 0) as total_reserved
		FROM company_products cp
		JOIN global_products gp ON gp.ean = cp.ean
		LEFT JOIN (
			SELECT 
				company_product_id,
				SUM(quantity_in_stock) as total_stock,
				SUM(quantity_reserved) as total_reserved
			FROM store_inventory
			GROUP BY company_product_id
		) stock_data ON stock_data.company_product_id = cp.id
		WHERE cp.company_id = $1 AND gp.ean = $2
	`

	row, err := r.dbClient.QueryOptional(ctx, sql, companyID, ean)
	if err != nil {
		return nil, fmt.Errorf("failed to query product by EAN: %v", err)
	}

	if row == nil {
		return nil, fmt.Errorf("product not found")
	}

	return r.mapRowToProduct(row)
}

func (r *ProductRepository) CreateProduct(ctx context.Context, companyID string, req *types.CreateProductRequest) (*types.Product, error) {
	checkGlobalSQL := "SELECT ean FROM global_products WHERE ean = $1"
	existingGlobal, err := r.dbClient.QueryOptional(ctx, checkGlobalSQL, req.EAN)
	if err != nil {
		return nil, fmt.Errorf("failed to check existing global product: %v", err)
	}

	if existingGlobal == nil {
		createGlobalSQL := `
			INSERT INTO global_products (ean, name, brand, category_path, weight, unit, description, image_url)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		`
		err = r.dbClient.Execute(ctx, createGlobalSQL, 
			req.EAN, req.Name, req.Brand, req.CategoryPath, req.Weight, req.Unit, req.Description, req.ImageURL)
		if err != nil {
			return nil, fmt.Errorf("failed to create global product: %v", err)
		}
	}

	checkCompanySQL := "SELECT id FROM company_products WHERE company_id = $1 AND ean = $2"
	existingCompany, err := r.dbClient.QueryOptional(ctx, checkCompanySQL, companyID, req.EAN)
	if err != nil {
		return nil, fmt.Errorf("failed to check existing company product: %v", err)
	}

	if existingCompany != nil {
		return nil, fmt.Errorf("product already exists for this company")
	}

	createCompanySQL := `
		INSERT INTO company_products 
		(company_id, ean, custom_name, custom_category, internal_code, min_stock_alert, max_stock_capacity)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id
	`

	result, err := r.dbClient.QuerySingle(ctx, createCompanySQL,
		companyID, req.EAN, req.CustomName, req.CustomCategory, req.InternalCode, req.MinStockAlert, req.MaxStockCapacity)
	if err != nil {
		return nil, fmt.Errorf("failed to create company product: %v", err)
	}

	productID := result["id"].(string)

	return r.GetProductByID(ctx, companyID, productID)
}

func (r *ProductRepository) UpdateProduct(ctx context.Context, companyID, productID string, req *types.UpdateProductRequest) (*types.Product, error) {
	existing, err := r.GetProductByID(ctx, companyID, productID)
	if err != nil {
		return nil, err
	}

	setClauses := []string{}
	args := []interface{}{}
	argIndex := 1

	if req.CustomName != nil {
		setClauses = append(setClauses, fmt.Sprintf("custom_name = $%d", argIndex))
		args = append(args, req.CustomName)
		argIndex++
	}

	if req.CustomCategory != nil {
		setClauses = append(setClauses, fmt.Sprintf("custom_category = $%d", argIndex))
		args = append(args, req.CustomCategory)
		argIndex++
	}

	if req.InternalCode != nil {
		setClauses = append(setClauses, fmt.Sprintf("internal_code = $%d", argIndex))
		args = append(args, req.InternalCode)
		argIndex++
	}

	if req.MinStockAlert != nil {
		setClauses = append(setClauses, fmt.Sprintf("min_stock_alert = $%d", argIndex))
		args = append(args, req.MinStockAlert)
		argIndex++
	}

	if req.MaxStockCapacity != nil {
		setClauses = append(setClauses, fmt.Sprintf("max_stock_capacity = $%d", argIndex))
		args = append(args, req.MaxStockCapacity)
		argIndex++
	}

	if req.IsActive != nil {
		setClauses = append(setClauses, fmt.Sprintf("is_active = $%d", argIndex))
		args = append(args, req.IsActive)
		argIndex++
	}

	if len(setClauses) > 0 {
		setClauses = append(setClauses, fmt.Sprintf("updated_at = $%d", argIndex))
		args = append(args, time.Now())
		argIndex++

		updateCompanySQL := fmt.Sprintf(
			"UPDATE company_products SET %s WHERE company_id = $%d AND id = $%d",
			strings.Join(setClauses, ", "), argIndex, argIndex+1)
		args = append(args, companyID, productID)

		err = r.dbClient.Execute(ctx, updateCompanySQL, args...)
		if err != nil {
			return nil, fmt.Errorf("failed to update company product: %v", err)
		}
	}

	globalSetClauses := []string{}
	globalArgs := []interface{}{}
	globalArgIndex := 1

	if req.Name != nil {
		globalSetClauses = append(globalSetClauses, fmt.Sprintf("name = $%d", globalArgIndex))
		globalArgs = append(globalArgs, req.Name)
		globalArgIndex++
	}

	if req.Brand != nil {
		globalSetClauses = append(globalSetClauses, fmt.Sprintf("brand = $%d", globalArgIndex))
		globalArgs = append(globalArgs, req.Brand)
		globalArgIndex++
	}

	if req.CategoryPath != nil {
		globalSetClauses = append(globalSetClauses, fmt.Sprintf("category_path = $%d", globalArgIndex))
		globalArgs = append(globalArgs, req.CategoryPath)
		globalArgIndex++
	}

	if req.Weight != nil {
		globalSetClauses = append(globalSetClauses, fmt.Sprintf("weight = $%d", globalArgIndex))
		globalArgs = append(globalArgs, req.Weight)
		globalArgIndex++
	}

	if req.Unit != nil {
		globalSetClauses = append(globalSetClauses, fmt.Sprintf("unit = $%d", globalArgIndex))
		globalArgs = append(globalArgs, req.Unit)
		globalArgIndex++
	}

	if req.Description != nil {
		globalSetClauses = append(globalSetClauses, fmt.Sprintf("description = $%d", globalArgIndex))
		globalArgs = append(globalArgs, req.Description)
		globalArgIndex++
	}

	if req.ImageURL != nil {
		globalSetClauses = append(globalSetClauses, fmt.Sprintf("image_url = $%d", globalArgIndex))
		globalArgs = append(globalArgs, req.ImageURL)
		globalArgIndex++
	}

	if len(globalSetClauses) > 0 {
		globalSetClauses = append(globalSetClauses, fmt.Sprintf("updated_at = $%d", globalArgIndex))
		globalArgs = append(globalArgs, time.Now())
		globalArgIndex++

		updateGlobalSQL := fmt.Sprintf(
			"UPDATE global_products SET %s WHERE ean = $%d",
			strings.Join(globalSetClauses, ", "), globalArgIndex)
		globalArgs = append(globalArgs, existing.EAN)

		err = r.dbClient.Execute(ctx, updateGlobalSQL, globalArgs...)
		if err != nil {
			return nil, fmt.Errorf("failed to update global product: %v", err)
		}
	}

	return r.GetProductByID(ctx, companyID, productID)
}

func (r *ProductRepository) DeleteProduct(ctx context.Context, companyID, productID string) error {
	_, err := r.GetProductByID(ctx, companyID, productID)
	if err != nil {
		return err
	}

	deleteSQL := "DELETE FROM company_products WHERE company_id = $1 AND id = $2"
	err = r.dbClient.Execute(ctx, deleteSQL, companyID, productID)
	if err != nil {
		return fmt.Errorf("failed to delete product: %v", err)
	}

	return nil
}

func (r *ProductRepository) GetStoreInventories(ctx context.Context, companyID, productID string) ([]types.StoreInventory, error) {
	sql := `
		SELECT 
			si.id,
			si.store_id,
			si.company_product_id,
			si.batch_number,
			si.expiry_date,
			si.registered_date,
			si.quantity_in_stock,
			si.quantity_reserved,
			si.location_in_store,
			si.supplier_info,
			si.notes,
			si.created_at,
			si.updated_at,
			s.name as store_name
		FROM store_inventory si
		JOIN stores s ON s.id = si.store_id
		WHERE si.company_product_id = $1 
		AND s.company_id = $2
		ORDER BY s.name, si.registered_date DESC
	`

	response, err := r.dbClient.Query(ctx, sql, productID, companyID)
	if err != nil {
		return nil, fmt.Errorf("failed to query store inventories: %v", err)
	}

	inventories := make([]types.StoreInventory, 0, len(response.Rows))
	for _, row := range response.Rows {
		inventory, err := r.mapRowToStoreInventory(row)
		if err != nil {
			return nil, fmt.Errorf("failed to map store inventory: %v", err)
		}
		inventories = append(inventories, *inventory)
	}

	return inventories, nil
}

func (r *ProductRepository) mapRowToProduct(row map[string]interface{}) (*types.Product, error) {
	product := &types.Product{}

	// Global product fields
	if ean, ok := row["ean"].(string); ok {
		product.EAN = ean
	}
	if name, ok := row["name"].(string); ok {
		product.Name = name
	}
	if brand, ok := row["brand"].(string); ok && brand != "" {
		product.Brand = &brand
	}
	if categoryPath, ok := row["category_path"].(string); ok && categoryPath != "" {
		product.CategoryPath = &categoryPath
	}
	if weight, ok := row["weight"].(float64); ok {
		product.Weight = &weight
	}
	if unit, ok := row["unit"].(string); ok {
		product.Unit = unit
	}
	if description, ok := row["description"].(string); ok && description != "" {
		product.Description = &description
	}
	if imageURL, ok := row["image_url"].(string); ok && imageURL != "" {
		product.ImageURL = &imageURL
	}

	if id, ok := row["id"].(string); ok {
		product.ID = id
	}
	if companyID, ok := row["company_id"].(string); ok {
		product.CompanyID = companyID
	}
	if customName, ok := row["custom_name"].(string); ok && customName != "" {
		product.CustomName = &customName
	}
	if customCategory, ok := row["custom_category"].(string); ok && customCategory != "" {
		product.CustomCategory = &customCategory
	}
	if internalCode, ok := row["internal_code"].(string); ok && internalCode != "" {
		product.InternalCode = &internalCode
	}
	if minStockAlert, ok := row["min_stock_alert"].(int64); ok {
		product.MinStockAlert = int(minStockAlert)
	}
	if maxStockCapacity, ok := row["max_stock_capacity"].(int64); ok && maxStockCapacity > 0 {
		capacity := int(maxStockCapacity)
		product.MaxStockCapacity = &capacity
	}
	if isActive, ok := row["is_active"].(bool); ok {
		product.IsActive = isActive
	}

	if totalStock, ok := row["total_stock"].(int64); ok {
		product.TotalStock = int(totalStock)
	}
	if totalReserved, ok := row["total_reserved"].(int64); ok {
		product.TotalReserved = int(totalReserved)
	}

	if product.CustomName != nil {
		product.DisplayName = *product.CustomName
	} else {
		product.DisplayName = product.Name
	}

	if product.CustomCategory != nil {
		product.Category = *product.CustomCategory
	} else if product.CategoryPath != nil {
		product.Category = *product.CategoryPath
	}

	if createdAt, ok := row["created_at"].(time.Time); ok {
		product.CreatedAt = createdAt
	}
	if updatedAt, ok := row["updated_at"].(time.Time); ok {
		product.UpdatedAt = updatedAt
	}

	return product, nil
}

func (r *ProductRepository) mapRowToStoreInventory(row map[string]interface{}) (*types.StoreInventory, error) {
	inventory := &types.StoreInventory{}

	if id, ok := row["id"].(string); ok {
		inventory.ID = id
	}
	if storeID, ok := row["store_id"].(string); ok {
		inventory.StoreID = storeID
	}
	if companyProductID, ok := row["company_product_id"].(string); ok {
		inventory.CompanyProductID = companyProductID
	}
	if batchNumber, ok := row["batch_number"].(string); ok && batchNumber != "" {
		inventory.BatchNumber = &batchNumber
	}
	if expiryDate, ok := row["expiry_date"].(time.Time); ok {
		inventory.ExpiryDate = &expiryDate
	}
	if registeredDate, ok := row["registered_date"].(time.Time); ok {
		inventory.RegisteredDate = registeredDate
	}
	if quantityInStock, ok := row["quantity_in_stock"].(int64); ok {
		inventory.QuantityInStock = int(quantityInStock)
	}
	if quantityReserved, ok := row["quantity_reserved"].(int64); ok {
		inventory.QuantityReserved = int(quantityReserved)
	}
	if locationInStore, ok := row["location_in_store"].(string); ok && locationInStore != "" {
		inventory.LocationInStore = &locationInStore
	}
	if supplierInfo, ok := row["supplier_info"].(string); ok && supplierInfo != "" {
		inventory.SupplierInfo = &supplierInfo
	}
	if notes, ok := row["notes"].(string); ok && notes != "" {
		inventory.Notes = &notes
	}
	if createdAt, ok := row["created_at"].(time.Time); ok {
		inventory.CreatedAt = createdAt
	}
	if updatedAt, ok := row["updated_at"].(time.Time); ok {
		inventory.UpdatedAt = updatedAt
	}

	return inventory, nil
}

func (r *ProductRepository) IsHealthy(ctx context.Context) bool {
	return r.dbClient.IsHealthy(ctx)
}