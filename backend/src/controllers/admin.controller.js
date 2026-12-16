import asyncHandler from '../utils/asyncHandler.js';
import {
  getRevenueStatsService,
  getDashboardSummaryService,
  getTopProductsService,
  getOrderStatusStatsService,
  getUsersService,
  createUserByAdminService,
  updateUserByAdminService,
  deleteUserByAdminService,
} from '../services/admin.service.js';

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummaryService();
  res.json({ success: true, data: { summary } });
});

export const getRevenueStats = asyncHandler(async (req, res) => {
  const stats = await getRevenueStatsService(req.query.year);
  res.json({ success: true, data: { stats } });
});

export const getTopProducts = asyncHandler(async (req, res) => {
  const products = await getTopProductsService(req.query.limit);
  res.json({ success: true, data: { products } });
});

export const getOrderStatusStats = asyncHandler(async (req, res) => {
  const stats = await getOrderStatusStatsService();
  res.json({ success: true, data: { stats } });
});

// ── Quản trị tài khoản ─────────────────────────────────────
export const getAdminUsers = asyncHandler(async (req, res) => {
  const result = await getUsersService(req.query);
  res.json({ success: true, data: result });
});

export const createAdminUser = asyncHandler(async (req, res) => {
  const user = await createUserByAdminService(req.body);
  res.status(201).json({ success: true, message: 'Tạo tài khoản thành công', data: { user } });
});

export const updateAdminUser = asyncHandler(async (req, res) => {
  const user = await updateUserByAdminService(req.params.id, req.user.id, req.body);
  res.json({ success: true, message: 'Cập nhật tài khoản thành công', data: { user } });
});

export const deleteAdminUser = asyncHandler(async (req, res) => {
  await deleteUserByAdminService(req.params.id, req.user.id);
  res.json({ success: true, message: 'Xoá tài khoản thành công' });
});
