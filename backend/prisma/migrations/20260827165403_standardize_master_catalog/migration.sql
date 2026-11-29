/*
  Warnings:

  - You are about to drop the column `laneId` on the `Category` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[name]` on the table `Category` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[subCategoryId,name]` on the table `GlobalItem` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[marketId,name]` on the table `Lane` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[categoryId,name]` on the table `SubCategory` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "Category" DROP CONSTRAINT "Category_laneId_fkey";

-- AlterTable
ALTER TABLE "Category" DROP COLUMN "laneId";

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");

-- CreateIndex
CREATE UNIQUE INDEX "GlobalItem_subCategoryId_name_key" ON "GlobalItem"("subCategoryId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "Lane_marketId_name_key" ON "Lane"("marketId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "SubCategory_categoryId_name_key" ON "SubCategory"("categoryId", "name");
