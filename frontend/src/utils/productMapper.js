/**
 * Chuẩn hóa object Product từ Backend Prisma API sang dữ liệu hiển thị Card & Giỏ hàng
 */
export function mapProductToCard(product) {
  const variants = product.variants || [];
  const defaultVariant = variants[0] || {};
  const price = Number(defaultVariant.price || 0);
  const oldPrice = defaultVariant.oldPrice
    ? Number(defaultVariant.oldPrice)
    : Math.round(price * 1.15);
  const totalStock = variants.reduce((sum, v) => sum + (v.stock || 0), 0);

  return {
    id: product.id,
    variantId: defaultVariant.id || product.id,
    name: product.name,
    slug: product.slug,
    category: product.category?.name || 'Sản phẩm',
    categorySlug: product.category?.slug || '',
    brand: product.brand?.name || '',
    brandSlug: product.brand?.slug || '',
    color: defaultVariant.color || 'Tiêu chuẩn',
    storage: defaultVariant.rom || '',
    price,
    oldPrice,
    rating: Number(product.avgRating || 5.0),
    reviewCount: product.reviewCount ?? product._count?.reviews ?? 0,
    image:
      product.images?.[0]?.url ||
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400',
    inStock: totalStock > 0,
    totalStock,
    variants,
  };
}
