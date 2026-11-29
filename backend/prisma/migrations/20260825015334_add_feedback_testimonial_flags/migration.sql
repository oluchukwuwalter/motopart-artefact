-- AlterTable
ALTER TABLE "Feedback" ADD COLUMN     "isPublished" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isTestimonial" BOOLEAN NOT NULL DEFAULT false;
