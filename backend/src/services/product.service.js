import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';

// ── Lấy danh sách sản phẩm có filter, search, phân trang ──
export const getProductsService = async (query) => {
  const {
    page = 1,
    limit = 12,
    brandId,
    categoryId,
    minPrice,
    maxPrice,
    keyword,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = query;

  const skip = (Number(page) - 1) * Number(limit);

  const where = {
    ...(brandId && { brandId: Number(brandId) }),
    ...(categoryId && { categoryId: Number(categoryId) }),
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

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { [sortBy]: sortOrder },
      include: {
        brand: { select: { id: true, name: true, slug: true } },
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { displayOrder: 'asc' }, take: 1 },
        variants: {
          select: { id: true, color: true, ram: true, rom: true, price: true, stock: true },
          orderBy: { price: 'asc' },
        },
        _count: { select: { reviews: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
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
        take: 10,
      },
      _count: { select: { reviews: true } },
    },
  });

  if (!product) throw new AppError('Không tìm thấy sản phẩm', 404);
  return product;
};

// ── [Admin] Tạo sản phẩm mới ──
export const createProductService = async (data) => {
  const { name, slug, description, brandId, categoryId, variants = [], images = [] } = data;

  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) throw new AppError('Slug này đã được sử dụng', 400);

  const product = await prisma.product.create({
    data: {
      name,
      slug,
      description,
      brandId: Number(brandId),
      categoryId: Number(categoryId),
      images: {
        create: images.map((img, i) => ({
          url: img.url,
          displayOrder: img.displayOrder ?? i + 1,
        })),
      },
      variants: {
        create: variants.map((v) => ({
          color: v.color,
          ram: v.ram,
          rom: v.rom,
          price: v.price,
          stock: v.stock ?? 0,
          sku: v.sku,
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

  const { name, slug, description, brandId, categoryId } = data;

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
