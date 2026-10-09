BEGIN;

-- CreateEnum
CREATE TYPE "SubmissionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "Figure" ADD COLUMN     "isThirdParty" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "UserCollection" ADD COLUMN     "quantity" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "PriceSale" ADD COLUMN     "externalId" TEXT,
ADD COLUMN     "sourceUrl" TEXT;

-- CreateTable
CREATE TABLE "FigureSnapshot" (
    "id" TEXT NOT NULL,
    "figureId" TEXT NOT NULL,
    "marketPrice" DOUBLE PRECISION NOT NULL,
    "snapshotAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FigureSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FigureSubmission" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "character" TEXT NOT NULL,
    "series" TEXT NOT NULL,
    "arc" TEXT,
    "releaseDate" TEXT,
    "msrp" DOUBLE PRECISION,
    "msrpJpy" INTEGER,
    "janCode" TEXT,
    "isWebExclusive" BOOLEAN NOT NULL DEFAULT false,
    "isRerelease" BOOLEAN NOT NULL DEFAULT false,
    "isThirdParty" BOOLEAN NOT NULL DEFAULT false,
    "version" TEXT,
    "description" TEXT,
    "accessories" TEXT[],
    "notes" TEXT,
    "status" "SubmissionStatus" NOT NULL DEFAULT 'PENDING',
    "submittedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FigureSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Feedback" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'feedback',
    "email" TEXT,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Feedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PriceSale_externalId_key" ON "PriceSale"("externalId");

-- AddForeignKey
ALTER TABLE "FigureSnapshot" ADD CONSTRAINT "FigureSnapshot_figureId_fkey" FOREIGN KEY ("figureId") REFERENCES "Figure"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FigureSubmission" ADD CONSTRAINT "FigureSubmission_submittedBy_fkey" FOREIGN KEY ("submittedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

COMMIT;
