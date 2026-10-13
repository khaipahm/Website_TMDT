import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';

// ── Viết đánh giá sản phẩm ────────────────────────────────
export const createReviewService = async (userId, productId, { rating, comment }) => {
  // Kiểm tra sản phẩm tồn tại
  const product = await prisma.product.findUnique({ where: { id: Number(productId) } });
  if (!product) throw new AppError('Không tìm thấy sản phẩm', 404);

  // Kiểm tra user đã mua sản phẩm này chưa
  const hasPurchased = await prisma.orderItem.findFirst({
    where: {
      variant: { productId: Number(productId) },
      order: { userId, status: 'DELIVERED' },
    },
  });
  if (!hasPurchased) {
    throw new AppError('Bạn cần mua và nhận sản phẩm này trước khi đánh giá', 403);
  }

  // Kiểm tra đã review chưa (unique userId + productId)
  const existing = await prisma.review.findUnique({
    where: { userId_productId: { userId, productId: Number(productId) } },
  });
  if (existing) throw new AppError('Bạn đã đánh giá sản phẩm này rồi', 400);

  return prisma.review.create({
    data: {
      userId,
      productId: Number(productId),
      rating: Number(rating),
      comment,
    },
    include: {
      user: { select: { id: true, name: true } },
    },
  });
};

// ── Lấy danh sách review của sản phẩm ─────────────────────
export const getProductReviewsService = async (productId, query = {}) => {
  const { page = 1, limit = 10 } = query;
  const skip = (Number(page) - 1) * Number(limit);

  const where = { productId: Number(productId), isVisible: true };

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, name: true } } },
    }),
    prisma.review.count({ where }),
  ]);

  // Tính điểm trung bình
  const avgRating = await prisma.review.aggregate({
    where: { productId: Number(productId), isVisible: true },
    _avg: { rating: true },
  });

  return {
    reviews,
    avgRating: avgRating._avg.rating ? Number(avgRating._avg.rating).toFixed(1) : null,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

// ── [Admin] Ẩn/hiện review ────────────────────────────────
export const toggleReviewVisibilityService = async (reviewId) => {
  const review = await prisma.review.findUnique({ where: { id: Number(reviewId) } });
  if (!review) throw new AppError('Không tìm thấy đánh giá', 404);

  return prisma.review.update({
    where: { id: Number(reviewId) },
    data: { isVisible: !review.isVisible },
  });
};
