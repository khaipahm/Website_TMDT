import express from 'express';
import {
  getBrands, createBrand, updateBrand, deleteBrand,
  getCategories, createCategory, updateCategory, deleteCategory,
} from '../controllers/catalog.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';

const router = express.Router();

// ── Brands ─────────────────────────────────────────────────
router.get('/brands', getBrands);
router.post('/brands', authenticate, authorize('ADMIN'), createBrand);
router.put('/brands/:id', authenticate, authorize('ADMIN'), updateBrand);
router.delete('/brands/:id', authenticate, authorize('ADMIN'), deleteBrand);

// ── Categories ─────────────────────────────────────────────
router.get('/categories', getCategories);
router.post('/categories', authenticate, authorize('ADMIN'), createCategory);
router.put('/categories/:id', authenticate, authorize('ADMIN'), updateCategory);
router.delete('/categories/:id', authenticate, authorize('ADMIN'), deleteCategory);

export default router;
