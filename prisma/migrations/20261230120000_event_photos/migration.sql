-- AlterEnum
ALTER TYPE "UploadKind" ADD VALUE 'EVENT';

-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "photoAlt" TEXT,
ADD COLUMN     "photoAspect" DOUBLE PRECISION,
ADD COLUMN     "photoVersion" TEXT;
