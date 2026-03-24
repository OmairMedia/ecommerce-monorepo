import type { FastifyBaseLogger } from "fastify";

type TransitionInput = {
  domain: "checkout" | "payment" | "order" | "shipment";
  entityId: string;
  event: string;
  from?: string | null;
  to?: string | null;
  source: "api" | "webhook" | "system";
  metadata?: Record<string, unknown>;
};

type DriftInput = {
  domain: "payment" | "order" | "shipment";
  reason: string;
  details?: Record<string, unknown>;
};

export function logStateTransition(logger: FastifyBaseLogger, input: TransitionInput) {
  logger.info(
    {
      observability: "state-transition",
      domain: input.domain,
      entityId: input.entityId,
      event: input.event,
      from: input.from ?? null,
      to: input.to ?? null,
      source: input.source,
      metadata: input.metadata ?? {}
    },
    "State transition"
  );
}

export function logStateDrift(logger: FastifyBaseLogger, input: DriftInput) {
  logger.error(
    {
      observability: "state-drift",
      domain: input.domain,
      reason: input.reason,
      details: input.details ?? {}
    },
    "State drift detected"
  );
}
