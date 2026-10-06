import asyncHandler from '../utils/asyncHandler.js';
import {
  getProductsService,
  getProductDetailService,
  createProductService,
  updateProductService,
  deleteProductService,
  addVariantService,
  updateVariantService,
  deleteVariantService,
} from '../services/product.service.js';

export const getProducts = asyncHandler(async (req, res) => {
  const result = await getProductsService(req.query);
  res.json({ success: true, data: result });
});

export const getProductDetail = asyncHandler(async (req, res) => {
  const product = await getProductDetailService(req.params.idOrSlug);
  res.json({ success: true, data: { product } });
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await createProductService(req.body);
  res.status(201).json({ success: true, message: 'Tạo sản phẩm thành công', data: { product } });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await updateProductService(req.params.id, req.body);
  res.json({ success: true, message: 'Cập nhật sản phẩm thành công', data: { product } });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  await deleteProductService(req.params.id);
  res.json({ success: true, message: 'Xoá sản phẩm thành công' });
});

export const addVariant = asyncHandler(async (req, res) => {
  const variant = await addVariantService(req.params.id, req.body);
  res.status(201).json({ success: true, message: 'Thêm biến thể thành công', data: { variant } });
});

export const updateVariant = asyncHandler(async (req, res) => {
  const variant = await updateVariantService(req.params.variantId, req.body);
  res.json({ success: true, message: 'Cập nhật biến thể thành công', data: { variant } });
});

export const deleteVariant = asyncHandler(async (req, res) => {
  await deleteVariantService(req.params.variantId);
  res.json({ success: true, message: 'Xoá biến thể thành công' });
});
