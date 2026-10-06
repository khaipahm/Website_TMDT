import asyncHandler from '../utils/asyncHandler.js';
import {
  getCartService,
  addCartItemService,
  updateCartItemService,
  removeCartItemService,
  clearCartService,
} from '../services/cart.service.js';

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getCartService(req.user.id);
  res.json({ success: true, data: { cart } });
});

export const addCartItem = asyncHandler(async (req, res) => {
  const item = await addCartItemService(req.user.id, req.body);
  res.status(201).json({ success: true, message: 'Đã thêm vào giỏ hàng', data: { item } });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const item = await updateCartItemService(req.user.id, req.params.itemId, req.body.quantity);
  res.json({ success: true, message: 'Đã cập nhật số lượng', data: { item } });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  await removeCartItemService(req.user.id, req.params.itemId);
  res.json({ success: true, message: 'Đã xoá sản phẩm khỏi giỏ hàng' });
});

export const clearCart = asyncHandler(async (req, res) => {
  await clearCartService(req.user.id);
  res.json({ success: true, message: 'Đã xoá toàn bộ giỏ hàng' });
});
