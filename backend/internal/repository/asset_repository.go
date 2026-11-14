package repository

import (
	"backend/internal/model"
	"fmt"
	"strings"
	"time"

	"gorm.io/gorm"
)

type AssetRepository interface {
	// Categories
	GetCategories(search string) ([]model.AssetCategory, error)
	GetCategoryByID(id uint) (*model.AssetCategory, error)
	CreateCategory(cat *model.AssetCategory) error
	UpdateCategory(cat *model.AssetCategory) error
	DeleteCategory(id uint) error

	// Rooms
	GetRooms(search string, departmentID uint) ([]model.AssetRoom, error)
	GetRoomByID(id uint) (*model.AssetRoom, error)
	CreateRoom(room *model.AssetRoom) error
	UpdateRoom(room *model.AssetRoom) error
	DeleteRoom(id uint) error
	GenerateRoomCode() (string, error)

	// Assets
	GetAssets(page, perPage int, search string, categoryID, departmentID uint, status string) ([]model.Asset, int64, error)
	GetAssetsByLocation(location string) ([]model.Asset, error)
	GetAssetByID(id uint) (*model.Asset, error)
	CreateAsset(asset *model.Asset) error
	UpdateAsset(asset *model.Asset) error
	DeleteAsset(id uint) error
	GenerateAssetCode(categoryCode, assetName string, purchaseYear int) (string, error)

	// Depreciations
	GetDepreciations(assetID uint, periodDate string) ([]model.AssetDepreciation, error)
	CreateDepreciation(dep *model.AssetDepreciation) error

	// Maintenances
	GetMaintenances(assetID uint, status string) ([]model.AssetMaintenance, error)
	GetMaintenanceByID(id uint) (*model.AssetMaintenance, error)
	CreateMaintenance(m *model.AssetMaintenance) error
	UpdateMaintenance(m *model.AssetMaintenance) error

	// Disposals
	GetDisposals(status string) ([]model.AssetDisposal, error)
	GetDisposalByID(id uint) (*model.AssetDisposal, error)
	CreateDisposal(d *model.AssetDisposal) error
	UpdateDisposal(d *model.AssetDisposal) error

	// Transfers
	GetTransfers(assetID uint, status string) ([]model.AssetTransfer, error)
	GetTransferByID(id uint) (*model.AssetTransfer, error)
	CreateTransfer(t *model.AssetTransfer) error
	UpdateTransfer(t *model.AssetTransfer) error

	// Budgets (RAB)
	GetBudgets(fiscalYear int, status string) ([]model.AssetBudget, error)
	GetBudgetByID(id uint) (*model.AssetBudget, error)
	CreateBudget(b *model.AssetBudget) error
	UpdateBudget(b *model.AssetBudget) error

	// Dashboard Stats
	GetDashboardStats() (map[string]interface{}, error)
}

type assetRepository struct {
	db *gorm.DB
}

func NewAssetRepository(db *gorm.DB) AssetRepository {
	return &assetRepository{db: db}
}

// ==========================================
// CATEGORIES
// ==========================================
func (r *assetRepository) GetCategories(search string) ([]model.AssetCategory, error) {
	var categories []model.AssetCategory
	query := r.db.Preload("AccountAsset").
		Preload("AccountDepreciation").
		Preload("AccountExpense")

	if search != "" {
		q := "%" + search + "%"
		query = query.Where("code ILIKE ? OR name ILIKE ?", q, q)
	}

	err := query.Order("code ASC").Find(&categories).Error
	if err != nil {
		return nil, err
	}

	// Hitung assets_count
	for i := range categories {
		var count int64
		r.db.Model(&model.Asset{}).Where("category_id = ?", categories[i].ID).Count(&count)
		categories[i].AssetsCount = count
	}

	return categories, nil
}

func (r *assetRepository) GetCategoryByID(id uint) (*model.AssetCategory, error) {
	var cat model.AssetCategory
	err := r.db.Preload("AccountAsset").
		Preload("AccountDepreciation").
		Preload("AccountExpense").
		First(&cat, id).Error
	if err != nil {
		return nil, err
	}
	return &cat, nil
}

func (r *assetRepository) CreateCategory(cat *model.AssetCategory) error {
	return r.db.Create(cat).Error
}

func (r *assetRepository) UpdateCategory(cat *model.AssetCategory) error {
	return r.db.Save(cat).Error
}

func (r *assetRepository) DeleteCategory(id uint) error {
	var assetCount int64
	r.db.Model(&model.Asset{}).Where("category_id = ?", id).Count(&assetCount)
	if assetCount > 0 {
		return fmt.Errorf("kategori tidak dapat dihapus karena masih digunakan oleh %d aset", assetCount)
	}
	return r.db.Delete(&model.AssetCategory{}, id).Error
}

// ==========================================
// ROOMS (MASTER RUANGAN)
// ==========================================
func (r *assetRepository) GetRooms(search string, departmentID uint) ([]model.AssetRoom, error) {
	var rooms []model.AssetRoom
	query := r.db.Preload("Department")

	if search != "" {
		q := "%" + search + "%"
		query = query.Where("code ILIKE ? OR name ILIKE ? OR building ILIKE ? OR floor ILIKE ?", q, q, q, q)
	}
	if departmentID > 0 {
		query = query.Where("department_id = ?", departmentID)
	}

	if err := query.Order("code ASC, name ASC").Find(&rooms).Error; err != nil {
		return nil, err
	}

	for i := range rooms {
		var count int64
		r.db.Model(&model.Asset{}).Where("location = ?", rooms[i].Name).Count(&count)
		rooms[i].AssetsCount = count
	}

	return rooms, nil
}

func (r *assetRepository) GetRoomByID(id uint) (*model.AssetRoom, error) {
	var room model.AssetRoom
	if err := r.db.Preload("Department").First(&room, id).Error; err != nil {
		return nil, err
	}
	var count int64
	r.db.Model(&model.Asset{}).Where("location = ?", room.Name).Count(&count)
	room.AssetsCount = count
	return &room, nil
}

func (r *assetRepository) CreateRoom(room *model.AssetRoom) error {
	return r.db.Create(room).Error
}

func (r *assetRepository) UpdateRoom(room *model.AssetRoom) error {
	return r.db.Save(room).Error
}

func (r *assetRepository) DeleteRoom(id uint) error {
	return r.db.Delete(&model.AssetRoom{}, id).Error
}

func (r *assetRepository) GenerateRoomCode() (string, error) {
	var count int64
	r.db.Model(&model.AssetRoom{}).Count(&count)
	next := count + 1
	for {
		code := fmt.Sprintf("RM-%04d", next)
		var exists int64
		r.db.Model(&model.AssetRoom{}).Where("code = ?", code).Count(&exists)
		if exists == 0 {
			return code, nil
		}
		next++
	}
}

// ==========================================
// ASSETS
// ==========================================
func (r *assetRepository) GetAssets(page, perPage int, search string, categoryID, departmentID uint, status string) ([]model.Asset, int64, error) {
	var assets []model.Asset
	var total int64

	query := r.db.Model(&model.Asset{}).
		Preload("Category").
		Preload("Department").
		Preload("Supplier")

	if search != "" {
		q := "%" + search + "%"
		query = query.Where("code ILIKE ? OR name ILIKE ? OR brand ILIKE ? OR serial_number ILIKE ? OR plate_number ILIKE ?", q, q, q, q, q)
	}
	if categoryID > 0 {
		query = query.Where("category_id = ?", categoryID)
	}
	if departmentID > 0 {
		query = query.Where("department_id = ?", departmentID)
	}
	if status != "" && status != "all" {
		query = query.Where("status = ?", status)
	}

	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	offset := (page - 1) * perPage
	err := query.Order("id DESC").Limit(perPage).Offset(offset).Find(&assets).Error
	return assets, total, err
}

func (r *assetRepository) GetAssetsByLocation(location string) ([]model.Asset, error) {
	var assets []model.Asset
	err := r.db.Preload("Category").
		Preload("Department").
		Where("location = ?", location).
		Order("code ASC, id DESC").
		Find(&assets).Error
	return assets, err
}

func (r *assetRepository) GetAssetByID(id uint) (*model.Asset, error) {
	var asset model.Asset
	err := r.db.Preload("Category.AccountAsset").
		Preload("Category.AccountDepreciation").
		Preload("Category.AccountExpense").
		Preload("Department").
		Preload("Supplier").
		Preload("Purchase").
		Preload("Depreciations", func(db *gorm.DB) *gorm.DB {
			return db.Order("period_date DESC, id DESC")
		}).
		Preload("Maintenances", func(db *gorm.DB) *gorm.DB {
			return db.Order("scheduled_date DESC, id DESC")
		}).
		Preload("Transfers", func(db *gorm.DB) *gorm.DB {
			return db.Preload("FromDepartment").Preload("ToDepartment").Order("transfer_date DESC, id DESC")
		}).
		Preload("Disposals", func(db *gorm.DB) *gorm.DB {
			return db.Order("disposal_date DESC, id DESC")
		}).
		First(&asset, id).Error
	if err != nil {
		return nil, err
	}
	return &asset, nil
}

func (r *assetRepository) CreateAsset(asset *model.Asset) error {
	return r.db.Create(asset).Error
}

func (r *assetRepository) UpdateAsset(asset *model.Asset) error {
	return r.db.Save(asset).Error
}

func (r *assetRepository) DeleteAsset(id uint) error {
	return r.db.Delete(&model.Asset{}, id).Error
}

func (r *assetRepository) GenerateAssetCode(categoryCode, assetName string, purchaseYear int) (string, error) {
	if purchaseYear <= 0 {
		purchaseYear = time.Now().Year()
	}

	catCode := strings.ToUpper(strings.TrimSpace(categoryCode))
	if catCode == "" {
		catCode = "AST"
	}

	cleanName := strings.ReplaceAll(strings.TrimSpace(assetName), "-", " ")
	cleanName = strings.Join(strings.Fields(cleanName), " ")
	cleanName = strings.ToUpper(cleanName)
	if cleanName == "" {
		cleanName = "ASET"
	}

	var totalCount int64
	r.db.Unscoped().Model(&model.Asset{}).Count(&totalCount)

	var sameCount int64
	r.db.Unscoped().Model(&model.Asset{}).
		Where("LOWER(TRIM(name)) = LOWER(TRIM(?))", assetName).
		Count(&sameCount)

	globalSeq := totalCount + 1
	sameSeq := sameCount + 1

	for {
		candidate := fmt.Sprintf("%04d-%s-%s-%04d-%03d", globalSeq, catCode, cleanName, purchaseYear, sameSeq)
		var existing int64
		r.db.Unscoped().Model(&model.Asset{}).Where("code = ?", candidate).Count(&existing)
		if existing == 0 {
			return candidate, nil
		}
		globalSeq++
	}
}

// ==========================================
// DEPRECIATIONS
// ==========================================
func (r *assetRepository) GetDepreciations(assetID uint, periodDate string) ([]model.AssetDepreciation, error) {
	var list []model.AssetDepreciation
	query := r.db.Preload("Asset.Category").Preload("Jurnal")

	if assetID > 0 {
		query = query.Where("asset_id = ?", assetID)
	}
	if periodDate != "" {
		query = query.Where("period_date = ?", periodDate)
	}

	err := query.Order("period_date DESC, id DESC").Find(&list).Error
	return list, err
}

func (r *assetRepository) CreateDepreciation(dep *model.AssetDepreciation) error {
	return r.db.Create(dep).Error
}

// ==========================================
// MAINTENANCES
// ==========================================
func (r *assetRepository) GetMaintenances(assetID uint, status string) ([]model.AssetMaintenance, error) {
	var list []model.AssetMaintenance
	query := r.db.Preload("Asset.Category").Preload("Asset.Department")

	if assetID > 0 {
		query = query.Where("asset_id = ?", assetID)
	}
	if status != "" && status != "all" {
		query = query.Where("status = ?", status)
	}

	err := query.Order("scheduled_date DESC, id DESC").Find(&list).Error
	return list, err
}

func (r *assetRepository) GetMaintenanceByID(id uint) (*model.AssetMaintenance, error) {
	var m model.AssetMaintenance
	err := r.db.Preload("Asset.Category").Preload("Asset.Department").First(&m, id).Error
	return &m, err
}

func (r *assetRepository) CreateMaintenance(m *model.AssetMaintenance) error {
	return r.db.Create(m).Error
}

func (r *assetRepository) UpdateMaintenance(m *model.AssetMaintenance) error {
	return r.db.Save(m).Error
}

// ==========================================
// DISPOSALS
// ==========================================
func (r *assetRepository) GetDisposals(status string) ([]model.AssetDisposal, error) {
	var list []model.AssetDisposal
	query := r.db.Preload("Asset.Category").Preload("Asset.Department").Preload("Jurnal")

	if status != "" && status != "all" {
		query = query.Where("status = ?", status)
	}

	err := query.Order("disposal_date DESC, id DESC").Find(&list).Error
	return list, err
}

func (r *assetRepository) GetDisposalByID(id uint) (*model.AssetDisposal, error) {
	var d model.AssetDisposal
	err := r.db.Preload("Asset.Category").Preload("Asset.Department").Preload("Jurnal").First(&d, id).Error
	return &d, err
}

func (r *assetRepository) CreateDisposal(d *model.AssetDisposal) error {
	return r.db.Create(d).Error
}

func (r *assetRepository) UpdateDisposal(d *model.AssetDisposal) error {
	return r.db.Save(d).Error
}

// ==========================================
// TRANSFERS
// ==========================================
func (r *assetRepository) GetTransfers(assetID uint, status string) ([]model.AssetTransfer, error) {
	var list []model.AssetTransfer
	query := r.db.Preload("Asset").Preload("FromDepartment").Preload("ToDepartment")

	if assetID > 0 {
		query = query.Where("asset_id = ?", assetID)
	}
	if status != "" && status != "all" {
		query = query.Where("status = ?", status)
	}

	err := query.Order("transfer_date DESC, id DESC").Find(&list).Error
	return list, err
}

func (r *assetRepository) GetTransferByID(id uint) (*model.AssetTransfer, error) {
	var t model.AssetTransfer
	err := r.db.Preload("Asset").Preload("FromDepartment").Preload("ToDepartment").First(&t, id).Error
	return &t, err
}

func (r *assetRepository) CreateTransfer(t *model.AssetTransfer) error {
	return r.db.Create(t).Error
}

func (r *assetRepository) UpdateTransfer(t *model.AssetTransfer) error {
	return r.db.Save(t).Error
}

// ==========================================
// BUDGETS (RAB)
// ==========================================
func (r *assetRepository) GetBudgets(fiscalYear int, status string) ([]model.AssetBudget, error) {
	list := []model.AssetBudget{}
	query := r.db.Model(&model.AssetBudget{}).
		Preload("Department").
		Preload("Items.Category").
		Preload("Items.Department")

	if fiscalYear > 0 {
		query = query.Where("fiscal_year = ?", fiscalYear)
	}
	if status != "" && status != "all" {
		query = query.Where("status = ?", status)
	}

	err := query.Order("fiscal_year DESC, id DESC").Find(&list).Error
	if err != nil {
		// Fallback query tanpa preload jika skema tabel lama belum sinkron
		fallbackQuery := r.db.Model(&model.AssetBudget{})
		if fiscalYear > 0 {
			fallbackQuery = fallbackQuery.Where("fiscal_year = ?", fiscalYear)
		}
		if status != "" && status != "all" {
			fallbackQuery = fallbackQuery.Where("status = ?", status)
		}
		fallbackErr := fallbackQuery.Order("fiscal_year DESC, id DESC").Find(&list).Error
		if fallbackErr == nil {
			return list, nil
		}
		return []model.AssetBudget{}, err
	}
	return list, nil
}

func (r *assetRepository) GetBudgetByID(id uint) (*model.AssetBudget, error) {
	var b model.AssetBudget
	err := r.db.Preload("Department").Preload("Items.Category").Preload("Items.Department").First(&b, id).Error
	return &b, err
}

func (r *assetRepository) CreateBudget(b *model.AssetBudget) error {
	return r.db.Create(b).Error
}

func (r *assetRepository) UpdateBudget(b *model.AssetBudget) error {
	return r.db.Save(b).Error
}

// ==========================================
// DASHBOARD STATS
// ==========================================
func (r *assetRepository) GetDashboardStats() (map[string]interface{}, error) {
	var totalAssets int64
	var totalActive int64
	var totalMaintenance int64
	var totalDisposed int64

	var totalAcquisitionCost float64
	var totalCurrentBookValue float64
	var totalAccumulatedDepreciation float64

	r.db.Model(&model.Asset{}).Count(&totalAssets)
	r.db.Model(&model.Asset{}).Where("status = 'active'").Count(&totalActive)
	r.db.Model(&model.Asset{}).Where("status = 'maintenance'").Count(&totalMaintenance)
	r.db.Model(&model.Asset{}).Where("status = 'disposed'").Count(&totalDisposed)

	r.db.Model(&model.Asset{}).Select("COALESCE(SUM(acquisition_cost), 0)").Scan(&totalAcquisitionCost)
	r.db.Model(&model.Asset{}).Select("COALESCE(SUM(current_book_value), 0)").Scan(&totalCurrentBookValue)
	r.db.Model(&model.Asset{}).Select("COALESCE(SUM(accumulated_depreciation), 0)").Scan(&totalAccumulatedDepreciation)

	return map[string]interface{}{
		"total_assets":                   totalAssets,
		"total_active":                   totalActive,
		"total_maintenance":              totalMaintenance,
		"total_disposed":                 totalDisposed,
		"total_acquisition_cost":         totalAcquisitionCost,
		"total_current_book_value":       totalCurrentBookValue,
		"total_accumulated_depreciation": totalAccumulatedDepreciation,
	}, nil
}
