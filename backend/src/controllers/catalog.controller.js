import asyncHandler from '../utils/asyncHandler.js';
import {
  getBrandsService, createBrandService, updateBrandService, deleteBrandService,
  getCategoriesService, createCategoryService, updateCategoryService, deleteCategoryService,
} from '../services/catalog.service.js';

// ── Brands ─────────────────────────────────────────────────
export const getBrands = asyncHandler(async (req, res) => {
  const brands = await getBrandsService();
  res.json({ success: true, data: { brands } });
});

export const createBrand = asyncHandler(async (req, res) => {
  const brand = await createBrandService(req.body);
  res.status(201).json({ success: true, message: 'Tạo hãng thành công', data: { brand } });
});

export const updateBrand = asyncHandler(async (req, res) => {
  const brand = await updateBrandService(req.params.id, req.body);
  res.json({ success: true, message: 'Cập nhật hãng thành công', data: { brand } });
});

export const deleteBrand = asyncHandler(async (req, res) => {
  await deleteBrandService(req.params.id);
  res.json({ success: true, message: 'Xoá hãng thành công' });
});

// ── Categories ─────────────────────────────────────────────
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await getCategoriesService();
  res.json({ success: true, data: { categories } });
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await createCategoryService(req.body);
  res.status(201).json({ success: true, message: 'Tạo danh mục thành công', data: { category } });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await updateCategoryService(req.params.id, req.body);
  res.json({ success: true, message: 'Cập nhật danh mục thành công', data: { category } });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  await deleteCategoryService(req.params.id);
  res.json({ success: true, message: 'Xoá danh mục thành công' });
});
