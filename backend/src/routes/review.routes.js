import express from 'express';
import {
  createReview,
  getProductReviews,
  toggleReviewVisibility,
} from '../controllers/review.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';

const router = express.Router({ mergeParams: true }); // để nhận productId từ parent route

// GET /api/products/:productId/reviews — public
router.get('/', getProductReviews);

// POST /api/products/:productId/reviews — phải đăng nhập
router.post('/', authenticate, createReview);

// PATCH /api/reviews/:reviewId/visibility — Admin only
// (route này mount riêng ở app.js)
router.patch('/:reviewId/visibility', authenticate, authorize('ADMIN'), toggleReviewVisibility);

export default router;
