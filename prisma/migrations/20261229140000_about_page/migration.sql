-- CreateEnum
CREATE TYPE "SlidePlace" AS ENUM ('HOME', 'ABOUT');

-- CreateEnum
CREATE TYPE "LeaderTeam" AS ENUM ('MINISTERS', 'YOUTH');

-- AlterEnum
ALTER TYPE "UploadKind" ADD VALUE 'LEADER';

-- AlterTable
ALTER TABLE "HeroSlide" ADD COLUMN     "place" "SlidePlace" NOT NULL DEFAULT 'HOME';

-- CreateTable
CREATE TABLE "Leader" (
    "id" TEXT NOT NULL,
    "team" "LeaderTeam" NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "message" TEXT,
    "photoVersion" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Leader_pkey" PRIMARY KEY ("id")
);
