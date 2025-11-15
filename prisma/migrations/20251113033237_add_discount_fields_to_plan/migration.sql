-- AlterTable
ALTER TABLE "Plan" ADD COLUMN     "discountEnd" TIMESTAMP(3),
ADD COLUMN     "discountPercent" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN     "discountStart" TIMESTAMP(3),
ADD COLUMN     "isDiscountActive" BOOLEAN NOT NULL DEFAULT false;
