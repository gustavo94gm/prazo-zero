package models

import (
	"context"
	"encoding/json"
	"fmt"
	"strconv"
	"time"

	"product-service/internal/services"
	"product-service/pkg/types"

	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/attribute"
	"go.opentelemetry.io/otel/trace"
)

type ProductModel struct {
	db     *services.DatabaseService
	tracer trace.Tracer
}

func NewProductModel(db *services.DatabaseService) *ProductModel {
	return &ProductModel{
		db:     db,
		tracer: otel.Tracer("product-service/models/product"),
	}
}

func (pm *ProductModel) GetUserMarkets(ctx context.Context, userID string) ([]int64, error) {
	ctx, span := pm.tracer.Start(ctx, "product_model.get_user_markets",
		trace.WithAttributes(
			attribute.String("user.id", userID),
		),
	)
	defer span.End()

	sql := `
		SELECT mercado_id 
		FROM app.gestao_mercado 
		WHERE usuario_id = $1
	`

	response, err := pm.db.Query(ctx, sql, []interface{}{userID})
	if err != nil {
		span.RecordError(err)
		return nil, fmt.Errorf("failed to get user markets: %w", err)
	}

	markets := make([]int64, 0, len(response.Rows))
	for _, row := range response.Rows {
		if mercadoID, ok := row["mercado_id"].(float64); ok {
			markets = append(markets, int64(mercadoID))
		}
	}

	span.SetAttributes(attribute.Int("markets.count", len(markets)))
	return markets, nil
}

func (pm *ProductModel) ValidateMarketAccess(ctx context.Context, userID string, mercadoID int64) (bool, error) {
	ctx, span := pm.tracer.Start(ctx, "product_model.validate_market_access",
		trace.WithAttributes(
			attribute.String("user.id", userID),
			attribute.Int64("market.id", mercadoID),
		),
	)
	defer span.End()

	sql := `
		SELECT EXISTS(
			SELECT 1 FROM app.gestao_mercado 
			WHERE usuario_id = $1 AND mercado_id = $2
		) as has_access
	`

	response, err := pm.db.Query(ctx, sql, []interface{}{userID, mercadoID})
	if err != nil {
		span.RecordError(err)
		return false, fmt.Errorf("failed to validate market access: %w", err)
	}

	if len(response.Rows) == 0 {
		return false, nil
	}

	hasAccess, ok := response.Rows[0]["has_access"].(bool)
	if !ok {
		return false, nil
	}

	span.SetAttributes(attribute.Bool("access.granted", hasAccess))
	return hasAccess, nil
}

func (pm *ProductModel) LogProductOperation(ctx context.Context, produtoID int64, autorID string, operacao types.LogOperationType, dadosAntigos, dadosNovos interface{}) error {
	ctx, span := pm.tracer.Start(ctx, "product_model.log_operation",
		trace.WithAttributes(
			attribute.Int64("product.id", produtoID),
			attribute.String("author.id", autorID),
			attribute.String("operation", string(operacao)),
		),
	)
	defer span.End()

	var dadosAntigosJSON, dadosNovosJSON interface{}

	if dadosAntigos != nil {
		jsonBytes, err := json.Marshal(dadosAntigos)
		if err != nil {
			span.RecordError(err)
			return fmt.Errorf("failed to marshal old data: %w", err)
		}
		dadosAntigosJSON = string(jsonBytes)
	}

	if dadosNovos != nil {
		jsonBytes, err := json.Marshal(dadosNovos)
		if err != nil {
			span.RecordError(err)
			return fmt.Errorf("failed to marshal new data: %w", err)
		}
		dadosNovosJSON = string(jsonBytes)
	}

	sql := `
		INSERT INTO app.produtos_logs (produto_id, autor_id, operacao, dados_antigos, dados_novos, criado_em)
		VALUES ($1, $2, $3, $4, $5, $6)
	`

	now := time.Now().UTC().Format(time.RFC3339)
	args := []interface{}{
		produtoID,
		autorID,
		string(operacao),
		dadosAntigosJSON,
		dadosNovosJSON,
		now,
	}

	_, err := pm.db.Execute(ctx, sql, args)
	if err != nil {
		span.RecordError(err)
		return fmt.Errorf("failed to log product operation: %w", err)
	}

	return nil
}

func (pm *ProductModel) CreateProduct(ctx context.Context, req *types.CreateProductRequest, userID string) (*types.Product, error) {
	ctx, span := pm.tracer.Start(ctx, "product_model.create",
		trace.WithAttributes(
			attribute.String("product.ean", req.ProdutoEAN),
			attribute.String("product.name", req.NomeDoProduto),
			attribute.String("user.id", userID),
			attribute.Int64("market.id", req.MercadoID),
		),
	)
	defer span.End()

	hasAccess, err := pm.ValidateMarketAccess(ctx, userID, req.MercadoID)
	if err != nil {
		return nil, err
	}
	if !hasAccess {
		return nil, fmt.Errorf("user does not have access to market %d", req.MercadoID)
	}

	statements := []types.TransactionStatement{}

	productInfoSQL := `
		INSERT INTO app.produtos_info (ean, nome_do_produto, peso, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5)
		ON CONFLICT (ean) 
		DO UPDATE SET 
			nome_do_produto = EXCLUDED.nome_do_produto,
			peso = EXCLUDED.peso,
			updated_at = EXCLUDED.updated_at
	`

	now := time.Now().UTC().Format(time.RFC3339)
	statements = append(statements, types.TransactionStatement{
		SQL: productInfoSQL,
		Args: []interface{}{
			req.ProdutoEAN,
			req.NomeDoProduto,
			req.Peso,
			now,
			now,
		},
	})

	productSQL := `
		INSERT INTO app.produtos (mercado_id, produto_ean, data_de_cadastro, data_de_validade, lote, quantidade_em_estoque)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id
	`

	statements = append(statements, types.TransactionStatement{
		SQL: productSQL,
		Args: []interface{}{
			req.MercadoID,
			req.ProdutoEAN,
			now,
			req.DataDeValidade,
			req.Lote,
			req.QuantidadeEmEstoque,
		},
	})

	transactionResp, err := pm.db.Transaction(ctx, statements)
	if err != nil {
		span.RecordError(err)
		return nil, fmt.Errorf("failed to create product: %w", err)
	}

	if len(transactionResp.Results) < 2 {
		err := fmt.Errorf("incomplete transaction results")
		span.RecordError(err)
		return nil, err
	}

	if len(transactionResp.Results[1].Rows) == 0 {
		err := fmt.Errorf("no product ID returned")
		span.RecordError(err)
		return nil, err
	}

	idInterface := transactionResp.Results[1].Rows[0]["id"]
	var productID int64
	switch v := idInterface.(type) {
	case float64:
		productID = int64(v)
	case string:
		productID, err = strconv.ParseInt(v, 10, 64)
		if err != nil {
			span.RecordError(err)
			return nil, fmt.Errorf("failed to parse product ID: %w", err)
		}
	default:
		err := fmt.Errorf("unexpected product ID type: %T", v)
		span.RecordError(err)
		return nil, err
	}

	result := &types.Product{
		ID:                  productID,
		MercadoID:           req.MercadoID,
		ProdutoEAN:          req.ProdutoEAN,
		DataDeCadastro:      now,
		DataDeValidade:      req.DataDeValidade,
		Lote:                req.Lote,
		QuantidadeEmEstoque: req.QuantidadeEmEstoque,
		NomeDoProduto:       req.NomeDoProduto,
		Peso:                req.Peso,
		InfoCreatedAt:       now,
		InfoUpdatedAt:       now,
	}

	err = pm.LogProductOperation(ctx, productID, userID, types.LogOperationCreate, nil, result)
	if err != nil {
		span.RecordError(err)
	}

	span.SetAttributes(attribute.Int64("product.id", productID))
	return result, nil
}

func (pm *ProductModel) GetProduct(ctx context.Context, id int64, userID string) (*types.Product, error) {
	ctx, span := pm.tracer.Start(ctx, "product_model.get",
		trace.WithAttributes(
			attribute.Int64("product.id", id),
			attribute.String("user.id", userID),
		),
	)
	defer span.End()

	markets, err := pm.GetUserMarkets(ctx, userID)
	if err != nil {
		return nil, err
	}

	if len(markets) == 0 {
		return nil, fmt.Errorf("user has no accessible markets")
	}

	marketPlaceholders := ""
	marketArgs := make([]interface{}, 0, len(markets)+1)
	marketArgs = append(marketArgs, id)
	
	for i, market := range markets {
		if i > 0 {
			marketPlaceholders += ", "
		}
		marketPlaceholders += fmt.Sprintf("$%d", i+2)
		marketArgs = append(marketArgs, market)
	}

	sql := fmt.Sprintf(`
		SELECT 
			p.id, p.mercado_id, p.produto_ean, p.data_de_cadastro, 
			p.data_de_validade, p.lote, p.quantidade_em_estoque,
			pi.nome_do_produto, pi.peso, pi.created_at as info_created_at, 
			pi.updated_at as info_updated_at
		FROM app.produtos p
		INNER JOIN app.produtos_info pi ON p.produto_ean = pi.ean
		WHERE p.id = $1 AND p.mercado_id IN (%s)
	`, marketPlaceholders)

	response, err := pm.db.Query(ctx, sql, marketArgs)
	if err != nil {
		span.RecordError(err)
		return nil, fmt.Errorf("failed to get product: %w", err)
	}

	if len(response.Rows) == 0 {
		return nil, fmt.Errorf("product not found")
	}

	product, err := pm.rowToProduct(response.Rows[0])
	if err != nil {
		span.RecordError(err)
		return nil, err
	}

	return product, nil
}

func (pm *ProductModel) GetProducts(ctx context.Context, userID string, offset, limit int) ([]*types.Product, int, error) {
	ctx, span := pm.tracer.Start(ctx, "product_model.get_products",
		trace.WithAttributes(
			attribute.String("user.id", userID),
			attribute.Int("pagination.offset", offset),
			attribute.Int("pagination.limit", limit),
		),
	)
	defer span.End()

	markets, err := pm.GetUserMarkets(ctx, userID)
	if err != nil {
		return nil, 0, err
	}

	if len(markets) == 0 {
		return []*types.Product{}, 0, nil
	}

	marketPlaceholders := ""
	marketArgs := make([]interface{}, 0, len(markets))
	
	for i, market := range markets {
		if i > 0 {
			marketPlaceholders += ", "
		}
		marketPlaceholders += fmt.Sprintf("$%d", i+1)
		marketArgs = append(marketArgs, market)
	}

	countSQL := fmt.Sprintf(`
		SELECT COUNT(*) 
		FROM app.produtos p 
		WHERE p.mercado_id IN (%s)
	`, marketPlaceholders)
	
	countResponse, err := pm.db.Query(ctx, countSQL, marketArgs)
	if err != nil {
		span.RecordError(err)
		return nil, 0, fmt.Errorf("failed to get products count: %w", err)
	}

	total := 0
	if len(countResponse.Rows) > 0 {
		if count, ok := countResponse.Rows[0]["count"].(float64); ok {
			total = int(count)
		}
	}

	limitOffset := make([]interface{}, 0, len(marketArgs)+2)
	limitOffset = append(limitOffset, marketArgs...)
	limitOffset = append(limitOffset, limit, offset)

	sql := fmt.Sprintf(`
		SELECT 
			p.id, p.mercado_id, p.produto_ean, p.data_de_cadastro, 
			p.data_de_validade, p.lote, p.quantidade_em_estoque,
			pi.nome_do_produto, pi.peso, pi.created_at as info_created_at, 
			pi.updated_at as info_updated_at
		FROM app.produtos p
		INNER JOIN app.produtos_info pi ON p.produto_ean = pi.ean
		WHERE p.mercado_id IN (%s)
		ORDER BY p.data_de_cadastro DESC
		LIMIT $%d OFFSET $%d
	`, marketPlaceholders, len(marketArgs)+1, len(marketArgs)+2)

	response, err := pm.db.Query(ctx, sql, limitOffset)
	if err != nil {
		span.RecordError(err)
		return nil, 0, fmt.Errorf("failed to get products: %w", err)
	}

	products := make([]*types.Product, 0, len(response.Rows))
	for _, row := range response.Rows {
		product, err := pm.rowToProduct(row)
		if err != nil {
			span.RecordError(err)
			return nil, 0, err
		}
		products = append(products, product)
	}

	span.SetAttributes(
		attribute.Int("products.count", len(products)),
		attribute.Int("products.total", total),
	)

	return products, total, nil
}

func (pm *ProductModel) SearchProductsByEAN(ctx context.Context, ean, userID string) ([]*types.Product, error) {
	ctx, span := pm.tracer.Start(ctx, "product_model.search_by_ean",
		trace.WithAttributes(
			attribute.String("search.ean", ean),
			attribute.String("user.id", userID),
		),
	)
	defer span.End()

	markets, err := pm.GetUserMarkets(ctx, userID)
	if err != nil {
		return nil, err
	}

	if len(markets) == 0 {
		return []*types.Product{}, nil
	}

	marketPlaceholders := ""
	searchArgs := []interface{}{ean}
	
	for i, market := range markets {
		if i > 0 {
			marketPlaceholders += ", "
		}
		marketPlaceholders += fmt.Sprintf("$%d", i+2)
		searchArgs = append(searchArgs, market)
	}

	sql := fmt.Sprintf(`
		SELECT 
			p.id, p.mercado_id, p.produto_ean, p.data_de_cadastro, 
			p.data_de_validade, p.lote, p.quantidade_em_estoque,
			pi.nome_do_produto, pi.peso, pi.created_at as info_created_at, 
			pi.updated_at as info_updated_at
		FROM app.produtos p
		INNER JOIN app.produtos_info pi ON p.produto_ean = pi.ean
		WHERE p.produto_ean = $1 AND p.mercado_id IN (%s)
		ORDER BY p.data_de_cadastro DESC
	`, marketPlaceholders)

	response, err := pm.db.Query(ctx, sql, searchArgs)
	if err != nil {
		span.RecordError(err)
		return nil, fmt.Errorf("failed to search products by EAN: %w", err)
	}

	products := make([]*types.Product, 0, len(response.Rows))
	for _, row := range response.Rows {
		product, err := pm.rowToProduct(row)
		if err != nil {
			span.RecordError(err)
			return nil, err
		}
		products = append(products, product)
	}

	span.SetAttributes(attribute.Int("products.found", len(products)))
	return products, nil
}

func (pm *ProductModel) UpdateProduct(ctx context.Context, id int64, updates *types.UpdateProductRequest, userID string) (*types.Product, error) {
	ctx, span := pm.tracer.Start(ctx, "product_model.update",
		trace.WithAttributes(
			attribute.Int64("product.id", id),
			attribute.String("user.id", userID),
		),
	)
	defer span.End()

	currentProduct, err := pm.GetProduct(ctx, id, userID)
	if err != nil {
		return nil, err
	}

	statements := []types.TransactionStatement{}
	
	produtoFields := []string{}
	produtoArgs := []interface{}{}
	argIndex := 1

	if updates.DataDeValidade != nil {
		produtoFields = append(produtoFields, fmt.Sprintf("data_de_validade = $%d", argIndex))
		produtoArgs = append(produtoArgs, updates.DataDeValidade)
		argIndex++
	}
	if updates.Lote != nil {
		produtoFields = append(produtoFields, fmt.Sprintf("lote = $%d", argIndex))
		produtoArgs = append(produtoArgs, updates.Lote)
		argIndex++
	}
	if updates.QuantidadeEmEstoque != nil {
		produtoFields = append(produtoFields, fmt.Sprintf("quantidade_em_estoque = $%d", argIndex))
		produtoArgs = append(produtoArgs, updates.QuantidadeEmEstoque)
		argIndex++
	}

	if len(produtoFields) > 0 {
		produtoArgs = append(produtoArgs, id)
		produtoSQL := fmt.Sprintf(`
			UPDATE app.produtos 
			SET %s
			WHERE id = $%d
		`, joinStrings(produtoFields, ", "), argIndex)

		statements = append(statements, types.TransactionStatement{
			SQL:  produtoSQL,
			Args: produtoArgs,
		})
	}

	infoFields := []string{}
	infoArgs := []interface{}{}
	argIndex = 1

	if updates.NomeDoProduto != nil {
		infoFields = append(infoFields, fmt.Sprintf("nome_do_produto = $%d", argIndex))
		infoArgs = append(infoArgs, updates.NomeDoProduto)
		argIndex++
	}
	if updates.Peso != nil {
		infoFields = append(infoFields, fmt.Sprintf("peso = $%d", argIndex))
		infoArgs = append(infoArgs, updates.Peso)
		argIndex++
	}

	if len(infoFields) > 0 {
		now := time.Now().UTC().Format(time.RFC3339)
		infoFields = append(infoFields, fmt.Sprintf("updated_at = $%d", argIndex))
		infoArgs = append(infoArgs, now)
		argIndex++

		infoArgs = append(infoArgs, currentProduct.ProdutoEAN)
		infoSQL := fmt.Sprintf(`
			UPDATE app.produtos_info 
			SET %s
			WHERE ean = $%d
		`, joinStrings(infoFields, ", "), argIndex)

		statements = append(statements, types.TransactionStatement{
			SQL:  infoSQL,
			Args: infoArgs,
		})
	}

	if len(statements) == 0 {
		return nil, fmt.Errorf("no fields to update")
	}

	_, err = pm.db.Transaction(ctx, statements)
	if err != nil {
		span.RecordError(err)
		return nil, fmt.Errorf("failed to update product: %w", err)
	}

	updatedProduct, err := pm.GetProduct(ctx, id, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to retrieve updated product: %w", err)
	}

	err = pm.LogProductOperation(ctx, id, userID, types.LogOperationUpdate, currentProduct, updatedProduct)
	if err != nil {
		span.RecordError(err)
	}

	return updatedProduct, nil
}

func (pm *ProductModel) DeleteProduct(ctx context.Context, id int64, userID string) error {
	ctx, span := pm.tracer.Start(ctx, "product_model.delete",
		trace.WithAttributes(
			attribute.Int64("product.id", id),
			attribute.String("user.id", userID),
		),
	)
	defer span.End()

	currentProduct, err := pm.GetProduct(ctx, id, userID)
	if err != nil {
		return err
	}

	sql := `DELETE FROM app.produtos WHERE id = $1`

	response, err := pm.db.Execute(ctx, sql, []interface{}{id})
	if err != nil {
		span.RecordError(err)
		return fmt.Errorf("failed to delete product: %w", err)
	}

	if response.RowsAffected == 0 {
		return fmt.Errorf("product not found or no permission to delete")
	}

	err = pm.LogProductOperation(ctx, id, userID, types.LogOperationDelete, currentProduct, nil)
	if err != nil {
		span.RecordError(err)
	}

	return nil
}

func (pm *ProductModel) rowToProduct(row map[string]interface{}) (*types.Product, error) {
	product := &types.Product{}

	if id, ok := row["id"].(float64); ok {
		product.ID = int64(id)
	} else {
		return nil, fmt.Errorf("invalid id type")
	}

	if mercadoID, ok := row["mercado_id"].(float64); ok {
		product.MercadoID = int64(mercadoID)
	} else {
		return nil, fmt.Errorf("invalid mercado_id type")
	}

	if ean, ok := row["produto_ean"].(string); ok {
		product.ProdutoEAN = ean
	}

	if cadastro, ok := row["data_de_cadastro"].(string); ok {
		product.DataDeCadastro = cadastro
	}

	if validade, ok := row["data_de_validade"]; ok && validade != nil {
		if validadeStr, ok := validade.(string); ok {
			product.DataDeValidade = &validadeStr
		}
	}

	if lote, ok := row["lote"]; ok && lote != nil {
		if loteStr, ok := lote.(string); ok {
			product.Lote = &loteStr
		}
	}

	if estoque, ok := row["quantidade_em_estoque"].(float64); ok {
		product.QuantidadeEmEstoque = int(estoque)
	}

	if nome, ok := row["nome_do_produto"].(string); ok {
		product.NomeDoProduto = nome
	}

	if peso, ok := row["peso"]; ok && peso != nil {
		if pesoFloat, ok := peso.(float64); ok {
			product.Peso = &pesoFloat
		}
	}

	if infoCreated, ok := row["info_created_at"].(string); ok {
		product.InfoCreatedAt = infoCreated
	}

	if infoUpdated, ok := row["info_updated_at"].(string); ok {
		product.InfoUpdatedAt = infoUpdated
	}

	return product, nil
}

func joinStrings(strs []string, sep string) string {
	if len(strs) == 0 {
		return ""
	}
	if len(strs) == 1 {
		return strs[0]
	}
	
	result := strs[0]
	for i := 1; i < len(strs); i++ {
		result += sep + strs[i]
	}
	return result
}
