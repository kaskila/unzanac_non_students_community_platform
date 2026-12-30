-- AlterEnum
ALTER TYPE "UploadKind" ADD VALUE 'MATERIAL_PHOTO';

-- AlterTable
ALTER TABLE "Material" ADD COLUMN     "photoAlt" TEXT,
ADD COLUMN     "photoAspect" DOUBLE PRECISION,
ADD COLUMN     "photoVersion" TEXT;
