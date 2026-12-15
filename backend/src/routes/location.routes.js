import express from 'express';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';

const router = express.Router();

const BASE_V2 = 'https://provinces.open-api.vn/api/v2';

// Cache trong bộ nhớ để tránh gọi quá nhiều lần lên API công cộng
let cachedProvinces = null;
const cachedWardsByProvince = new Map();

// ── GET /api/locations/provinces — Danh sách 34 Tỉnh/Thành (v2 sau sáp nhập 07/2025) ──
router.get(
  '/provinces',
  asyncHandler(async (req, res) => {
    if (!cachedProvinces) {
      const response = await fetch(`${BASE_V2}/p/`, {
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        throw new AppError('Không thể tải danh sách Tỉnh/Thành phố từ Open API', 502);
      }
      const raw = await response.json();
      cachedProvinces = (Array.isArray(raw) ? raw : []).map((p) => ({
        code: p.code,
        name: p.name,
        divisionType: p.division_type,
      }));
    }

    res.json({
      success: true,
      data: { provinces: cachedProvinces },
    });
  })
);

// ── GET /api/locations/provinces/:code/wards — Danh sách Phường/Xã theo Tỉnh ──
router.get(
  '/provinces/:code/wards',
  asyncHandler(async (req, res) => {
    const code = Number(req.params.code);
    if (!Number.isInteger(code) || code <= 0) {
      throw new AppError('Mã Tỉnh/Thành phố không hợp lệ', 400);
    }

    if (!cachedWardsByProvince.has(code)) {
      const response = await fetch(`${BASE_V2}/p/${code}?depth=2`, {
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        throw new AppError('Không thể tải danh sách Phường/Xã từ Open API', 502);
      }
      const data = await response.json();
      const wards = (Array.isArray(data?.wards) ? data.wards : []).map((w) => ({
        code: w.code,
        name: w.name,
        divisionType: w.division_type,
      }));
      cachedWardsByProvince.set(code, wards);
    }

    res.json({
      success: true,
      data: { wards: cachedWardsByProvince.get(code) },
    });
  })
);

export default router;
