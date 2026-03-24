-- CreateEnum
CREATE TYPE "ShippingMethod" AS ENUM ('standard', 'anonymous');

-- AlterTable
ALTER TABLE "CheckoutSession" ADD COLUMN     "shippingMethod" "ShippingMethod" NOT NULL DEFAULT 'standard';

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "shippingMethod" "ShippingMethod" NOT NULL DEFAULT 'standard';
