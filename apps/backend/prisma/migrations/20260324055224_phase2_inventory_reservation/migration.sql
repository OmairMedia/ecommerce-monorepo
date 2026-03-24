-- AlterTable
ALTER TABLE "CheckoutSession" ADD COLUMN     "inventoryReservedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "ProductVariant" ADD COLUMN     "stockOnHand" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "stockReserved" INTEGER NOT NULL DEFAULT 0;
