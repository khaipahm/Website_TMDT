import asyncHandler from '../utils/asyncHandler.js';
import {
  getRevenueStatsService,
  getDashboardSummaryService,
  getTopProductsService,
  getOrderStatusStatsService,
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
