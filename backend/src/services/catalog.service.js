import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';

// ── Brand ──────────────────────────────────────────────────
export const getBrandsService = async () => {
  return prisma.brand.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: 'asc' },
  });
};

export const createBrandService = async ({ name, slug, logoUrl }) => {
  const existing = await prisma.brand.findUnique({ where: { slug } });
  if (existing) throw new AppError('Slug hãng này đã tồn tại', 400);
  return prisma.brand.create({ data: { name, slug, logoUrl } });
};

export const updateBrandService = async (id, data) => {
  const brand = await prisma.brand.findUnique({ where: { id: Number(id) } });
  if (!brand) throw new AppError('Không tìm thấy hãng', 404);
  return prisma.brand.update({ where: { id: Number(id) }, data });
};

export const deleteBrandService = async (id) => {
  const brand = await prisma.brand.findUnique({ where: { id: Number(id) } });
  if (!brand) throw new AppError('Không tìm thấy hãng', 404);
  await prisma.brand.delete({ where: { id: Number(id) } });
};

// ── Category ──────────────────────────────────────────────
export const getCategoriesService = async () => {
  return prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: 'asc' },
  });
};

export const createCategoryService = async ({ name, slug, description }) => {
  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) throw new AppError('Slug danh mục này đã tồn tại', 400);
  return prisma.category.create({ data: { name, slug, description } });
};

export const updateCategoryService = async (id, data) => {
  const cat = await prisma.category.findUnique({ where: { id: Number(id) } });
  if (!cat) throw new AppError('Không tìm thấy danh mục', 404);
  return prisma.category.update({ where: { id: Number(id) }, data });
};

export const deleteCategoryService = async (id) => {
  const cat = await prisma.category.findUnique({ where: { id: Number(id) } });
  if (!cat) throw new AppError('Không tìm thấy danh mục', 404);
  await prisma.category.delete({ where: { id: Number(id) } });
};
