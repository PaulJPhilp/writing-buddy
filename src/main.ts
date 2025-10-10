import { ConfigService, ConfigServiceLive } from "@/config";
import { HealthCheckService, HealthCheckServiceLive } from "@/services";
import { Effect, Logger } from "effect";

Logger.replace(Logger.pretty());

const program = Effect.gen(function* () {
  yield* Effect.logInfo("Effect Backend Starting...");
  const config = yield* ConfigService;
  yield* Effect.logInfo(`Config: port ${config.port}, env ${config.nodeEnv}`);
  const health = yield* HealthCheckService.getStatus;
  yield* Effect.logInfo(`Healthcheck: ${health}`);
  yield* Effect.logInfo("Effect Backend Running...");
}).pipe(
  Effect.provide(ConfigServiceLive),
  Effect.provide(HealthCheckServiceLive),
  Effect.catchAll((error) =>
    Effect.logError("Application crashed: " + String(error))
  )
);

Effect.runPromise(program);
