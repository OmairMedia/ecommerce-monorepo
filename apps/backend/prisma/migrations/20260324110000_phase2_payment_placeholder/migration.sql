-- CreateEnum
CREATE TYPE "PaymentIntentStatus" AS ENUM (
  'requires_payment_method',
  'processing',
  'succeeded',
  'failed'
);

-- AlterTable
ALTER TABLE "Order"
ADD COLUMN "paymentIntentId" TEXT;

-- CreateTable
CREATE TABLE "PaymentIntent" (
  "id" TEXT NOT NULL,
  "checkoutSessionId" TEXT NOT NULL,
  "provider" TEXT NOT NULL DEFAULT 'placeholder',
  "providerIntentId" TEXT NOT NULL,
  "status" "PaymentIntentStatus" NOT NULL DEFAULT 'requires_payment_method',
  "amount" DECIMAL(12,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "PaymentIntent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Order_paymentIntentId_key" ON "Order"("paymentIntentId");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentIntent_checkoutSessionId_key" ON "PaymentIntent"("checkoutSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentIntent_providerIntentId_key" ON "PaymentIntent"("providerIntentId");

-- AddForeignKey
ALTER TABLE "Order"
ADD CONSTRAINT "Order_paymentIntentId_fkey" FOREIGN KEY ("paymentIntentId") REFERENCES "PaymentIntent"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentIntent"
ADD CONSTRAINT "PaymentIntent_checkoutSessionId_fkey" FOREIGN KEY ("checkoutSessionId") REFERENCES "CheckoutSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
