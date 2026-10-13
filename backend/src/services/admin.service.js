import prisma from '../config/db.js';

// ── Thống kê doanh thu theo tháng ─────────────────────────
export const getRevenueStatsService = async (year) => {
  const targetYear = Number(year) || new Date().getFullYear();

  // Lấy doanh thu từng tháng trong năm (chỉ đơn DELIVERED hoặc PAID)
  const orders = await prisma.order.findMany({
    where: {
      status: { in: ['PAID', 'DELIVERED'] },
      createdAt: {
        gte: new Date(`${targetYear}-01-01`),
        lte: new Date(`${targetYear}-12-31`),
      },
    },
    select: { totalAmount: true, createdAt: true },
  });

  // Gom nhóm theo tháng
  const monthlyRevenue = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    revenue: 0,
    orderCount: 0,
  }));

  for (const order of orders) {
    const month = new Date(order.createdAt).getMonth(); // 0-indexed
    monthlyRevenue[month].revenue += Number(order.totalAmount);
    monthlyRevenue[month].orderCount += 1;
  }

  const totalRevenue = monthlyRevenue.reduce((sum, m) => sum + m.revenue, 0);
  const totalOrders = monthlyRevenue.reduce((sum, m) => sum + m.orderCount, 0);

  return { year: targetYear, totalRevenue, totalOrders, monthlyRevenue };
};

// ── Thống kê tổng quan (Dashboard cards) ──────────────────
export const getDashboardSummaryService = async () => {
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [
    totalUsers,
    totalProducts,
    totalOrders,
    pendingOrders,
    monthRevenue,
    lowStockVariants,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.product.count(),
    prisma.order.count(),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.aggregate({
      where: {
        status: { in: ['PAID', 'DELIVERED'] },
        createdAt: { gte: startOfMonth },
      },
      _sum: { totalAmount: true },
    }),
    prisma.productVariant.findMany({
      where: { stock: { lte: 5 } },
      include: { product: { select: { name: true } } },
      orderBy: { stock: 'asc' },
      take: 10,
    }),
  ]);

  return {
    totalUsers,
    totalProducts,
    totalOrders,
    pendingOrders,
    revenueThisMonth: Number(monthRevenue._sum.totalAmount) || 0,
    lowStockVariants,
  };
};

// ── Top sản phẩm bán chạy ─────────────────────────────────
export const getTopProductsService = async (limit = 10) => {
  const topVariants = await prisma.orderItem.groupBy({
    by: ['variantId'],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: 'desc' } },
    take: Number(limit),
  });

  const variantIds = topVariants.map((v) => v.variantId);
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: {
      product: {
        include: { images: { orderBy: { displayOrder: 'asc' }, take: 1 } },
      },
    },
  });

  // Gắn thêm totalSold vào kết quả
  return topVariants.map((tv) => ({
    ...variants.find((v) => v.id === tv.variantId),
    totalSold: tv._sum.quantity,
  }));
};

// ── Thống kê đơn hàng theo trạng thái ─────────────────────
export const getOrderStatusStatsService = async () => {
  const stats = await prisma.order.groupBy({
    by: ['status'],
    _count: { _all: true },
  });

  return stats.map((s) => ({ status: s.status, count: s._count._all }));
};
