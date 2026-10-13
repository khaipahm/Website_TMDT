import asyncHandler from '../utils/asyncHandler.js';
import {
  createReviewService,
  getProductReviewsService,
  toggleReviewVisibilityService,
} from '../services/review.service.js';

export const createReview = asyncHandler(async (req, res) => {
  const review = await createReviewService(req.user.id, req.params.productId, req.body);
  res.status(201).json({
    success: true,
    message: 'Đánh giá của bạn đã được ghi nhận',
    data: { review },
  });
});

export const getProductReviews = asyncHandler(async (req, res) => {
  const result = await getProductReviewsService(req.params.productId, req.query);
  res.json({ success: true, data: result });
});

export const toggleReviewVisibility = asyncHandler(async (req, res) => {
  const review = await toggleReviewVisibilityService(req.params.reviewId);
  res.json({
    success: true,
    message: `Đánh giá đã được ${review.isVisible ? 'hiện' : 'ẩn'}`,
    data: { review },
  });
});
