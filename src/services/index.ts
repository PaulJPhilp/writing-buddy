import { ConfigService } from "@/config";
import { Effect, Layer } from "effect";

export interface HealthCheckService {
  readonly getStatus: Effect.Effect<string>;
}

export const HealthCheckService = Effect.Service<HealthCheckService>()(
  "HealthCheckService",
  { succeed: {} }
);

export const HealthCheckServiceLive = Layer.effect(
  HealthCheckService,
  Effect.gen(function* () {
    const config = yield* ConfigService;
    // Real health check would depend on config, etc.
    return {
      getStatus: Effect.succeed(`OK (env: ${config.nodeEnv})`),
    } satisfies HealthCheckService;
  })
);
