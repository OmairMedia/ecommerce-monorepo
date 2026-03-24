import { randomUUID } from "node:crypto";
import Stripe from "stripe";
import type { AppEnv } from "../../plugins/env.js";

type PaymentIntentStatus = "requires_payment_method" | "processing" | "succeeded" | "failed";

type CreateIntentInput = {
  checkoutSessionId: string;
  amount: string;
  currency: string;
};

type ConfirmIntentInput = {
  providerIntentId: string;
  testPaymentMethodId?: string;
};

export type ProviderCreateResult = {
  provider: string;
  providerIntentId: string;
  status: PaymentIntentStatus;
  clientSecret?: string | null;
};

export type ProviderConfirmResult = {
  status: PaymentIntentStatus;
};

type PaymentProvider = {
  createIntent(input: CreateIntentInput): Promise<ProviderCreateResult>;
  confirmIntent(input: ConfirmIntentInput): Promise<ProviderConfirmResult>;
  getIntent?: (
    providerIntentId: string
  ) => Promise<{ status: PaymentIntentStatus; clientSecret?: string | null }>;
};

function toMinorUnits(amount: string) {
  const [wholePartRaw, decimalPartRaw = ""] = amount.split(".");
  const wholePart = Number(wholePartRaw);
  const decimalPart = Number(`${decimalPartRaw}00`.slice(0, 2));
  return wholePart * 100 + decimalPart;
}

function mapStripeStatus(status: Stripe.PaymentIntent.Status): PaymentIntentStatus {
  if (status === "requires_payment_method") {
    return "requires_payment_method";
  }

  if (status === "processing" || status === "requires_action" || status === "requires_capture") {
    return "processing";
  }

  if (status === "succeeded") {
    return "succeeded";
  }

  return "failed";
}

function createPlaceholderProvider(): PaymentProvider {
  return {
    async createIntent() {
      return {
        provider: "placeholder",
        providerIntentId: `pi_${randomUUID().replace(/-/g, "")}`,
        status: "requires_payment_method"
      };
    },

    async confirmIntent() {
      return {
        status: "succeeded"
      };
    }
  };
}

function createStripeProvider(stripeSecretKey: string): PaymentProvider {
  const stripe = new Stripe(stripeSecretKey);

  return {
    async createIntent(input) {
      const stripeIntent = await stripe.paymentIntents.create({
        amount: toMinorUnits(input.amount),
        currency: input.currency.toLowerCase(),
        automatic_payment_methods: { enabled: true },
        metadata: {
          checkoutSessionId: input.checkoutSessionId
        }
      });

      return {
        provider: "stripe",
        providerIntentId: stripeIntent.id,
        status: mapStripeStatus(stripeIntent.status),
        clientSecret: stripeIntent.client_secret
      };
    },

    async getIntent(providerIntentId) {
      const stripeIntent = await stripe.paymentIntents.retrieve(providerIntentId);

      return {
        status: mapStripeStatus(stripeIntent.status),
        clientSecret: stripeIntent.client_secret
      };
    },

    async confirmIntent(input) {
      const stripeIntent = await stripe.paymentIntents.confirm(input.providerIntentId, {
        payment_method: input.testPaymentMethodId || "pm_card_visa"
      });

      return {
        status: mapStripeStatus(stripeIntent.status)
      };
    }
  };
}

export function createPaymentProvider(env: AppEnv): PaymentProvider {
  if (env.PAYMENT_PROVIDER === "stripe") {
    if (!env.STRIPE_SECRET_KEY) {
      throw new Error("STRIPE_SECRET_KEY is required when PAYMENT_PROVIDER=stripe");
    }

    return createStripeProvider(env.STRIPE_SECRET_KEY);
  }

  return createPlaceholderProvider();
}
