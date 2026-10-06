import express from 'express';
import {
  getProducts, getProductDetail, createProduct, updateProduct, deleteProduct,
  addVariant, updateVariant, deleteVariant,
} from '../controllers/product.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';

const router = express.Router();

// ── Public routes ──────────────────────────────────────────
router.get('/', getProducts);
router.get('/:idOrSlug', getProductDetail);

// ── Admin only routes ──────────────────────────────────────
router.post('/', authenticate, authorize('ADMIN'), createProduct);
router.put('/:id', authenticate, authorize('ADMIN'), updateProduct);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteProduct);

// ── Variants (Admin only) ──────────────────────────────────
router.post('/:id/variants', authenticate, authorize('ADMIN'), addVariant);
router.put('/:id/variants/:variantId', authenticate, authorize('ADMIN'), updateVariant);
router.delete('/:id/variants/:variantId', authenticate, authorize('ADMIN'), deleteVariant);

export default router;
