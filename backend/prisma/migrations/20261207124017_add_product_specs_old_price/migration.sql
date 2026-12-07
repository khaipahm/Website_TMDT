-- AlterTable
ALTER TABLE "product_variants" ADD COLUMN     "color_hex" TEXT,
ADD COLUMN     "old_price" DECIMAL(12,0);

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "is_featured" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "is_hot_deal" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "specs" JSONB;
