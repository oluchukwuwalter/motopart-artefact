ALTER TABLE "User"
ADD COLUMN "pendingEmail" VARCHAR(255),
ADD COLUMN "emailChangeOtp" VARCHAR(255),
ADD COLUMN "emailChangeOtpExpiresAt" TIMESTAMP(3);