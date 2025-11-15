-- AlterTable
ALTER TABLE "Banner" ADD COLUMN     "countdownColor" TEXT DEFAULT '#ffffff',
ADD COLUMN     "descFont" TEXT DEFAULT 'Inter',
ADD COLUMN     "descFontSize" TEXT DEFAULT '1.2rem',
ADD COLUMN     "titleFont" TEXT DEFAULT 'Inter',
ADD COLUMN     "titleFontSize" TEXT DEFAULT '2.5rem',
ALTER COLUMN "descColor" SET DEFAULT '#ffffff',
ALTER COLUMN "titleColor" SET DEFAULT '#ffffff';
