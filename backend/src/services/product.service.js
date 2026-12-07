import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';

// ── Lấy danh sách sản phẩm có filter, search, phân trang ──
export const getProductsService = async (query) => {
  const {
    page = 1,
    limit = 12,
    brandId,
    categoryId,
    brandSlug,
    categorySlug,
    isFeatured,
    isHotDeal,
    minPrice,
    maxPrice,
    keyword,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.max(1, Number(limit) || 12);
  const skip = (pageNum - 1) * limitNum;

  const where = {
    ...(brandId && { brandId: Number(brandId) }),
    ...(categoryId && { categoryId: Number(categoryId) }),
    ...(brandSlug && { brand: { slug: brandSlug } }),
    ...(categorySlug && { category: { slug: categorySlug } }),
    ...(isFeatured === 'true' && { isFeatured: true }),
    ...(isHotDeal === 'true' && { isHotDeal: true }),
    ...(keyword && {
      OR: [
        { name: { contains: keyword, mode: 'insensitive' } },
        { description: { contains: keyword, mode: 'insensitive' } },
      ],
    }),
    ...(minPrice || maxPrice
      ? {
          variants: {
            some: {
              price: {
                ...(minPrice && { gte: Number(minPrice) }),
                ...(maxPrice && { lte: Number(maxPrice) }),
              },
            },
          },
        }
      : {}),
  };

  const allowedOrderFields = ['createdAt', 'name', 'updatedAt'];
  const orderField = allowedOrderFields.includes(sortBy) ? sortBy : 'createdAt';
  const orderDir = sortOrder === 'asc' ? 'asc' : 'desc';

  const includeConfig = {
    brand: { select: { id: true, name: true, slug: true } },
    category: { select: { id: true, name: true, slug: true } },
    images: { orderBy: { displayOrder: 'asc' } },
    variants: {
      select: { id: true, color: true, colorHex: true, ram: true, rom: true, price: true, oldPrice: true, stock: true, sku: true },
      orderBy: { price: 'asc' },
    },
    reviews: {
      where: { isVisible: true },
      select: { rating: true },
    },
    _count: { select: { reviews: true } },
  };

  let products;
  let total;

  if (sortBy === 'price-asc' || sortBy === 'price-desc' || sortBy === 'rating') {
    const allMatched = await prisma.product.findMany({
      where,
      include: includeConfig,
      orderBy: { createdAt: 'desc' },
    });
    total = allMatched.length;

    const getMinPrice = (p) => (p.variants?.[0] ? Number(p.variants[0].price) : 0);
    const getAvgRating = (p) =>
      p.reviews?.length
        ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length
        : 0;

    allMatched.sort((a, b) => {
      if (sortBy === 'price-asc') return getMinPrice(a) - getMinPrice(b);
      if (sortBy === 'price-desc') return getMinPrice(b) - getMinPrice(a);
      return getAvgRating(b) - getAvgRating(a);
    });

    products = allMatched.slice(skip, skip + limitNum);
  } else {
    [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { [orderField]: orderDir },
        include: includeConfig,
      }),
      prisma.product.count({ where }),
    ]);
  }

  const normalized = products.map(({ reviews, ...rest }) => {
    const avgRating = reviews?.length
      ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
      : 5.0;
    return {
      ...rest,
      avgRating,
      reviewCount: rest._count?.reviews || 0,
    };
  });

  return {
    products: normalized,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  };
};

// ── Lấy chi tiết 1 sản phẩm theo ID hoặc slug ──
export const getProductDetailService = async (idOrSlug) => {
  const isNumeric = !isNaN(Number(idOrSlug));

  const product = await prisma.product.findFirst({
    where: isNumeric ? { id: Number(idOrSlug) } : { slug: idOrSlug },
    include: {
      brand: { select: { id: true, name: true, slug: true, logoUrl: true } },
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: { displayOrder: 'asc' } },
      variants: { orderBy: [{ color: 'asc' }, { rom: 'asc' }] },
      reviews: {
        where: { isVisible: true },
        include: {
          user: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
      _count: { select: { reviews: true } },
    },
  });

  if (!product) throw new AppError('Không tìm thấy sản phẩm', 404);

  const avgRating = product.reviews?.length
    ? Number((product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(1))
    : 5.0;

  return {
    ...product,
    avgRating,
    reviewCount: product._count?.reviews || 0,
  };
};

const toSlug = (text) =>
  String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// ── [Admin] Tạo sản phẩm mới ──
export const createProductService = async (data) => {
  const {
    name,
    slug: rawSlug,
    description,
    specs,
    isFeatured = false,
    isHotDeal = false,
    brandId,
    categoryId,
    variants = [],
    images = [],
  } = data;

  const slug = rawSlug?.trim() || `${toSlug(name)}-${Date.now().toString().slice(-4)}`;

  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) throw new AppError('Slug này đã được sử dụng', 400);

  const product = await prisma.product.create({
    data: {
      name,
      slug,
      description,
      ...(specs !== undefined && { specs }),
      isFeatured: Boolean(isFeatured),
      isHotDeal: Boolean(isHotDeal),
      brandId: Number(brandId),
      categoryId: Number(categoryId),
      images: {
        create: images.map((img, i) => ({
          url: img.url,
          displayOrder: img.displayOrder ?? i + 1,
        })),
      },
      variants: {
        create: variants.map((v, idx) => ({
          color: v.color || 'Tiêu chuẩn',
          colorHex: v.colorHex || '#1e293b',
          ram: v.ram || 'N/A',
          rom: v.rom || 'Tiêu chuẩn',
          price: v.price,
          ...(v.oldPrice !== undefined && v.oldPrice !== null && { oldPrice: v.oldPrice }),
          stock: v.stock ?? 0,
          sku: v.sku || `${slug.toUpperCase()}-${idx + 1}-${Date.now().toString().slice(-4)}`,
        })),
      },
    },
    include: {
      brand: true,
      category: true,
      images: true,
      variants: true,
    },
  });

  return product;
};

// ── [Admin] Cập nhật sản phẩm ──
export const updateProductService = async (id, data) => {
  const product = await prisma.product.findUnique({ where: { id: Number(id) } });
  if (!product) throw new AppError('Không tìm thấy sản phẩm', 404);

  const { name, slug, description, specs, isFeatured, isHotDeal, brandId, categoryId } = data;

  if (slug && slug !== product.slug) {
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) throw new AppError('Slug này đã được sử dụng', 400);
  }

  const updated = await prisma.product.update({
    where: { id: Number(id) },
    data: {
      ...(name && { name }),
      ...(slug && { slug }),
      ...(description !== undefined && { description }),
      ...(specs !== undefined && { specs }),
      ...(isFeatured !== undefined && { isFeatured: Boolean(isFeatured) }),
      ...(isHotDeal !== undefined && { isHotDeal: Boolean(isHotDeal) }),
      ...(brandId && { brandId: Number(brandId) }),
      ...(categoryId && { categoryId: Number(categoryId) }),
    },
    include: { brand: true, category: true, images: true, variants: true },
  });

  return updated;
};

// ── [Admin] Xoá sản phẩm ──
export const deleteProductService = async (id) => {
  const product = await prisma.product.findUnique({ where: { id: Number(id) } });
  if (!product) throw new AppError('Không tìm thấy sản phẩm', 404);

  await prisma.product.delete({ where: { id: Number(id) } });
};

// ── [Admin] Thêm biến thể sản phẩm ──
export const addVariantService = async (productId, data) => {
  const product = await prisma.product.findUnique({ where: { id: Number(productId) } });
  if (!product) throw new AppError('Không tìm thấy sản phẩm', 404);

  const existing = await prisma.productVariant.findUnique({ where: { sku: data.sku } });
  if (existing) throw new AppError('SKU này đã tồn tại', 400);

  return prisma.productVariant.create({
    data: {
      productId: Number(productId),
      color: data.color,
      ram: data.ram,
      rom: data.rom,
      price: data.price,
      stock: data.stock ?? 0,
      sku: data.sku,
    },
  });
};

// ── [Admin] Cập nhật biến thể ──
export const updateVariantService = async (variantId, data) => {
  const variant = await prisma.productVariant.findUnique({ where: { id: Number(variantId) } });
  if (!variant) throw new AppError('Không tìm thấy biến thể sản phẩm', 404);

  return prisma.productVariant.update({
    where: { id: Number(variantId) },
    data: {
      ...(data.color && { color: data.color }),
      ...(data.ram && { ram: data.ram }),
      ...(data.rom && { rom: data.rom }),
      ...(data.price !== undefined && { price: data.price }),
      ...(data.stock !== undefined && { stock: data.stock }),
    },
  });
};

// ── [Admin] Xoá biến thể ──
export const deleteVariantService = async (variantId) => {
  const variant = await prisma.productVariant.findUnique({ where: { id: Number(variantId) } });
  if (!variant) throw new AppError('Không tìm thấy biến thể sản phẩm', 404);

  await prisma.productVariant.delete({ where: { id: Number(variantId) } });
};
