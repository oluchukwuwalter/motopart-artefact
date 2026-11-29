BEGIN;

CREATE TYPE "Role_new" AS ENUM ('BUYER', 'VENDOR', 'SUPERADMIN', 'MARKETADMIN');

ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;

ALTER TABLE "User"
ALTER COLUMN "role"
TYPE "Role_new"
USING ("role"::text::"Role_new");

ALTER TYPE "Role" RENAME TO "Role_old";

ALTER TYPE "Role_new" RENAME TO "Role";

DROP TYPE "Role_old";

ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'BUYER';

COMMIT;

-- AlterTable
ALTER TABLE "User"
ADD COLUMN "lga" VARCHAR(255),
ADD COLUMN "state" VARCHAR(255);

-- CreateTable
CREATE TABLE "Feedback" (
    "id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Feedback_pkey" PRIMARY KEY ("id")
);