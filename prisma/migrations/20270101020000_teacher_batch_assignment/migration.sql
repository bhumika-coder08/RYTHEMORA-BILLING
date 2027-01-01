-- AlterTable
ALTER TABLE "Batch" ADD COLUMN     "teacherUserId" TEXT;

-- CreateIndex
CREATE INDEX "Batch_teacherUserId_idx" ON "Batch"("teacherUserId");

-- AddForeignKey
ALTER TABLE "Batch" ADD CONSTRAINT "Batch_teacherUserId_fkey" FOREIGN KEY ("teacherUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

