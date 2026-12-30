-- AlterEnum
ALTER TYPE "UploadKind" ADD VALUE 'ANNOUNCEMENT';

-- AlterTable
ALTER TABLE "Announcement" ADD COLUMN     "photoAlt" TEXT,
ADD COLUMN     "photoVersion" TEXT;
