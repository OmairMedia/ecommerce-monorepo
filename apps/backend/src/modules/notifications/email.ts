import nodemailer from "nodemailer";
import type { FastifyBaseLogger } from "fastify";
import type { AppEnv } from "../../plugins/env.js";

type AnonymousOrderNotificationInput = {
  orderNumber: string;
  customerEmail: string | null;
  grandTotal: string;
  currency: string;
};

export async function sendAnonymousOrderNotification(
  env: AppEnv,
  logger: FastifyBaseLogger,
  input: AnonymousOrderNotificationInput
) {
  const subject = `Anonymous shipping order ${input.orderNumber}`;
  const text = [
    `Order ${input.orderNumber} requested anonymous shipping.`,
    `Customer email: ${input.customerEmail || "not provided"}`,
    `Total: ${input.grandTotal} ${input.currency}`,
    "Please arrange delivery manually and mark shipment delivered in admin."
  ].join("\n");

  if (!env.SMTP_URL) {
    logger.info(
      {
        ownerEmail: env.OWNER_NOTIFICATION_EMAIL,
        subject,
        text
      },
      "SMTP_URL is not configured, owner notification email logged"
    );
    return;
  }

  const transporter = nodemailer.createTransport(env.SMTP_URL);

  await transporter.sendMail({
    from: env.SMTP_FROM_EMAIL,
    to: env.OWNER_NOTIFICATION_EMAIL,
    subject,
    text
  });
}
