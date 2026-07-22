-- AlterTable
ALTER TABLE "Department" ADD COLUMN "managerId" TEXT;

-- CreateIndex
CREATE INDEX "Department_managerId_idx" ON "Department"("managerId");

-- AddForeignKey
ALTER TABLE "Department" ADD CONSTRAINT "Department_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
