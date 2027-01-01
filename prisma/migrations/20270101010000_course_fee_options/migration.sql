-- CreateEnum
CREATE TYPE "FeeFrequency" AS ENUM ('FULL', 'MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY', 'CUSTOM');

-- AlterTable
ALTER TABLE "Enrolment" ADD COLUMN     "feePlanLabel" TEXT,
ADD COLUMN     "feeStructureId" TEXT;

-- CreateTable
CREATE TABLE "CourseFeeStructure" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "frequency" "FeeFrequency" NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CourseFeeStructure_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CourseFeeStructure_courseId_active_idx" ON "CourseFeeStructure"("courseId", "active");

-- CreateIndex
CREATE UNIQUE INDEX "CourseFeeStructure_courseId_label_key" ON "CourseFeeStructure"("courseId", "label");

-- AddForeignKey
ALTER TABLE "CourseFeeStructure" ADD CONSTRAINT "CourseFeeStructure_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrolment" ADD CONSTRAINT "Enrolment_feeStructureId_fkey" FOREIGN KEY ("feeStructureId") REFERENCES "CourseFeeStructure"("id") ON DELETE SET NULL ON UPDATE CASCADE;

