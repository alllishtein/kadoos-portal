-- CreateEnum
CREATE TYPE "TransactionSource" AS ENUM ('MANUAL');

-- CreateEnum
CREATE TYPE "TransactionEventType" AS ENUM (
  'CREATED',
  'UPDATED',
  'NOTE_ADDED',
  'NOTE_UPDATED',
  'FILE_ADDED',
  'FILE_REMOVED',
  'VOIDED'
);

-- AlterTable Transaction
ALTER TABLE "Transaction" ADD COLUMN "transactionNumber" TEXT;
ALTER TABLE "Transaction" ADD COLUMN "source" "TransactionSource" NOT NULL DEFAULT 'MANUAL';
ALTER TABLE "Transaction" ADD COLUMN "projectId" TEXT;
ALTER TABLE "Transaction" ADD COLUMN "voidedAt" TIMESTAMP(3);
ALTER TABLE "Transaction" ADD COLUMN "voidedById" TEXT;

-- Backfill transaction numbers for any existing rows
WITH numbered AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY "createdAt", id) AS rn
  FROM "Transaction"
)
UPDATE "Transaction" t
SET "transactionNumber" = 'TRX-' || LPAD(numbered.rn::text, 6, '0')
FROM numbered
WHERE t.id = numbered.id;

-- If table empty, still need NOT NULL + unique — set placeholder then constrain
UPDATE "Transaction"
SET "transactionNumber" = 'TRX-000000'
WHERE "transactionNumber" IS NULL;

ALTER TABLE "Transaction" ALTER COLUMN "transactionNumber" SET NOT NULL;
CREATE UNIQUE INDEX "Transaction_transactionNumber_key" ON "Transaction"("transactionNumber");

-- CreateTable
CREATE TABLE "TransactionFile" (
    "id" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT,
    "sizeBytes" INTEGER NOT NULL,
    "uploadedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TransactionFile_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TransactionNote" (
    "id" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TransactionNote_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TransactionEvent" (
    "id" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "actorId" TEXT,
    "type" "TransactionEventType" NOT NULL,
    "meta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TransactionEvent_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE INDEX "Transaction_projectId_idx" ON "Transaction"("projectId");
CREATE INDEX "Transaction_source_idx" ON "Transaction"("source");
CREATE INDEX "Transaction_voidedAt_idx" ON "Transaction"("voidedAt");
CREATE INDEX "TransactionFile_transactionId_idx" ON "TransactionFile"("transactionId");
CREATE INDEX "TransactionNote_transactionId_createdAt_idx" ON "TransactionNote"("transactionId", "createdAt");
CREATE INDEX "TransactionNote_authorId_idx" ON "TransactionNote"("authorId");
CREATE INDEX "TransactionEvent_transactionId_createdAt_idx" ON "TransactionEvent"("transactionId", "createdAt");
CREATE INDEX "TransactionEvent_type_idx" ON "TransactionEvent"("type");

-- FKs
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_voidedById_fkey" FOREIGN KEY ("voidedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "TransactionFile" ADD CONSTRAINT "TransactionFile_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TransactionFile" ADD CONSTRAINT "TransactionFile_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TransactionNote" ADD CONSTRAINT "TransactionNote_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TransactionNote" ADD CONSTRAINT "TransactionNote_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TransactionEvent" ADD CONSTRAINT "TransactionEvent_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TransactionEvent" ADD CONSTRAINT "TransactionEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
