-- CreateEnum
CREATE TYPE "VendorApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "SpecialOrderStatus" AS ENUM ('PENDING', 'INFORMATION_REQUIRED', 'APPROVED', 'DECLINED', 'CONFIRMED', 'CANCELLED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "SpecialOrderPaymentStatus" AS ENUM ('NOT_REQUIRED', 'PENDING', 'PAY_ON_DELIVERY', 'PROCESSING', 'PAID', 'FAILED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "SpecialOrderPaymentMethod" AS ENUM ('PAY_IMMEDIATELY', 'PAY_ON_DELIVERY');

-- CreateEnum
CREATE TYPE "SpecialOrderDeliveryStatus" AS ENUM ('NOT_STARTED', 'PREPARING', 'PROCUREMENT', 'READY_FOR_DISPATCH', 'SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'RETURNED');

-- CreateEnum
CREATE TYPE "SpecialOrderMessageSender" AS ENUM ('CUSTOMER', 'ADMIN', 'SYSTEM');

-- AlterTable
ALTER TABLE "GlobalItem" DROP COLUMN "partNumber";

-- AlterTable
ALTER TABLE "VendorInventory" ADD COLUMN     "partNumber" VARCHAR(255);

-- AlterTable
ALTER TABLE "VendorProfile" ADD COLUMN     "approvalStatus" "VendorApprovalStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "approvedById" UUID,
ADD COLUMN     "rejectionReason" TEXT;

-- CreateTable
CREATE TABLE "GlobalItemImage" (
    "id" UUID NOT NULL,
    "globalItemId" UUID NOT NULL,
    "imageUrl" VARCHAR(500) NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "objectKey" VARCHAR(500) NOT NULL,

    CONSTRAINT "GlobalItemImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpecialOrder" (
    "id" UUID NOT NULL,
    "referenceNumber" VARCHAR(50) NOT NULL,
    "userId" UUID NOT NULL,
    "partName" VARCHAR(255) NOT NULL,
    "partNumber" VARCHAR(255),
    "partDescription" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "vehicleName" VARCHAR(255) NOT NULL,
    "vehicleMake" VARCHAR(255) NOT NULL,
    "vehicleModel" VARCHAR(255) NOT NULL,
    "vehicleYear" INTEGER NOT NULL,
    "chassisNumber" VARCHAR(255) NOT NULL,
    "faultDescription" TEXT NOT NULL,
    "status" "SpecialOrderStatus" NOT NULL DEFAULT 'PENDING',
    "paymentStatus" "SpecialOrderPaymentStatus" NOT NULL DEFAULT 'NOT_REQUIRED',
    "deliveryStatus" "SpecialOrderDeliveryStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "adminComment" TEXT,
    "declineReason" TEXT,
    "approvedAt" TIMESTAMP(3),
    "declinedAt" TIMESTAMP(3),
    "confirmedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "additionalInformation" TEXT,
    "paymentMethod" "SpecialOrderPaymentMethod",

    CONSTRAINT "SpecialOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpecialOrderAttachment" (
    "id" UUID NOT NULL,
    "specialOrderId" UUID NOT NULL,
    "fileName" VARCHAR(255) NOT NULL,
    "fileUrl" VARCHAR(1000) NOT NULL,
    "objectKey" VARCHAR(1000),
    "mimeType" VARCHAR(100),
    "fileSize" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpecialOrderAttachment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpecialOrderMessage" (
    "id" UUID NOT NULL,
    "specialOrderId" UUID NOT NULL,
    "senderId" UUID,
    "senderType" "SpecialOrderMessageSender" NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpecialOrderMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpecialOrderStatusHistory" (
    "id" UUID NOT NULL,
    "specialOrderId" UUID NOT NULL,
    "statusType" VARCHAR(50) NOT NULL,
    "fromStatus" VARCHAR(50),
    "toStatus" VARCHAR(50) NOT NULL,
    "comment" TEXT,
    "changedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpecialOrderStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GlobalItemImage_globalItemId_idx" ON "GlobalItemImage"("globalItemId");

-- CreateIndex
CREATE UNIQUE INDEX "SpecialOrder_referenceNumber_key" ON "SpecialOrder"("referenceNumber");

-- CreateIndex
CREATE INDEX "SpecialOrder_userId_idx" ON "SpecialOrder"("userId");

-- CreateIndex
CREATE INDEX "SpecialOrder_status_idx" ON "SpecialOrder"("status");

-- CreateIndex
CREATE INDEX "SpecialOrder_paymentStatus_idx" ON "SpecialOrder"("paymentStatus");

-- CreateIndex
CREATE INDEX "SpecialOrder_deliveryStatus_idx" ON "SpecialOrder"("deliveryStatus");

-- CreateIndex
CREATE INDEX "SpecialOrder_createdAt_idx" ON "SpecialOrder"("createdAt");

-- CreateIndex
CREATE INDEX "SpecialOrder_chassisNumber_idx" ON "SpecialOrder"("chassisNumber");

-- CreateIndex
CREATE INDEX "SpecialOrder_partNumber_idx" ON "SpecialOrder"("partNumber");

-- CreateIndex
CREATE INDEX "SpecialOrderAttachment_specialOrderId_idx" ON "SpecialOrderAttachment"("specialOrderId");

-- CreateIndex
CREATE UNIQUE INDEX "SpecialOrderAttachment_specialOrderId_objectKey_key" ON "SpecialOrderAttachment"("specialOrderId", "objectKey");

-- CreateIndex
CREATE INDEX "SpecialOrderMessage_specialOrderId_idx" ON "SpecialOrderMessage"("specialOrderId");

-- CreateIndex
CREATE INDEX "SpecialOrderMessage_createdAt_idx" ON "SpecialOrderMessage"("createdAt");

-- CreateIndex
CREATE INDEX "SpecialOrderStatusHistory_specialOrderId_idx" ON "SpecialOrderStatusHistory"("specialOrderId");

-- CreateIndex
CREATE INDEX "SpecialOrderStatusHistory_createdAt_idx" ON "SpecialOrderStatusHistory"("createdAt");

-- AddForeignKey
ALTER TABLE "GlobalItemImage" ADD CONSTRAINT "GlobalItemImage_globalItemId_fkey" FOREIGN KEY ("globalItemId") REFERENCES "GlobalItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpecialOrder" ADD CONSTRAINT "SpecialOrder_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpecialOrderAttachment" ADD CONSTRAINT "SpecialOrderAttachment_specialOrderId_fkey" FOREIGN KEY ("specialOrderId") REFERENCES "SpecialOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpecialOrderMessage" ADD CONSTRAINT "SpecialOrderMessage_specialOrderId_fkey" FOREIGN KEY ("specialOrderId") REFERENCES "SpecialOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpecialOrderStatusHistory" ADD CONSTRAINT "SpecialOrderStatusHistory_specialOrderId_fkey" FOREIGN KEY ("specialOrderId") REFERENCES "SpecialOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

