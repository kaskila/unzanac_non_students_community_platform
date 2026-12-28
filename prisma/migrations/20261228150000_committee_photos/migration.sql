-- AlterEnum
ALTER TYPE "UploadKind" ADD VALUE 'COMMITTEE';

-- AlterTable
ALTER TABLE "Committee" ADD COLUMN     "photoAlt" TEXT,
ADD COLUMN     "photoVersion" TEXT;
