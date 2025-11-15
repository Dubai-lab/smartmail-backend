-- AlterTable
ALTER TABLE "Banner" ADD COLUMN     "buttonBorderRadius" TEXT DEFAULT '0.5rem',
ADD COLUMN     "buttonColor" TEXT DEFAULT '#007bff',
ADD COLUMN     "buttonFont" TEXT DEFAULT 'Inter',
ADD COLUMN     "buttonFontSize" TEXT DEFAULT '1rem',
ADD COLUMN     "buttonLink" TEXT,
ADD COLUMN     "buttonPadding" TEXT DEFAULT '0.75rem 1.5rem',
ADD COLUMN     "buttonText" TEXT,
ADD COLUMN     "buttonTextColor" TEXT DEFAULT '#ffffff';
