import { Config, Effect, Layer, Option } from "effect";
import { ConfigError } from "@/errors";

export type AIProvider = "openai" | "google" | "anthropic";

export interface ServiceConfig {
  readonly port: number;
  readonly nodeEnv: "development" | "production" | "test";
  readonly defaultAiProvider: AIProvider;
  readonly openaiApiKey: string;
  readonly googleApiKey?: string;
  readonly anthropicApiKey?: string;
}

export interface ConfigService extends ServiceConfig {}

export const ConfigService = Effect.Service<ConfigService>()(
  "ConfigService",
  { succeed: {} }
);

export const ConfigServiceLive = Layer.effect(
  ConfigService,
  Effect.gen(function* () {
    try {
      const port = yield* Config.integer("PORT").pipe(Config.withDefault(3000));
      const nodeEnv = yield* Config.string("NODE_ENV").pipe(
        Config.withDefault("development"),
        Config.map((value) => {
          if (["development", "production", "test"].includes(value)) {
            return value as ServiceConfig["nodeEnv"];
          }
          throw new Error(`Invalid NODE_ENV: ${value}`);
        })
      );
      const defaultAiProvider = yield* Config.string(
        "DEFAULT_AI_PROVIDER"
      ).pipe(
        Config.withDefault("openai"),
        Config.map((value) => {
          if (["openai", "google", "anthropic"].includes(value)) {
            return value as AIProvider;
          }
          throw new Error(`Invalid DEFAULT_AI_PROVIDER: ${value}`);
        })
      );
      const openaiApiKeyOption = yield* Config.option(
        Config.string("OPENAI_API_KEY")
      );
      const googleApiKeyOption = yield* Config.option(
        Config.string("GOOGLE_API_KEY")
      );
      const anthropicApiKeyOption = yield* Config.option(
        Config.string("ANTHROPIC_API_KEY")
      );

      const openaiApiKey = Option.getOrUndefined(openaiApiKeyOption);
      const googleApiKey = Option.getOrUndefined(googleApiKeyOption);
      const anthropicApiKey = Option.getOrUndefined(anthropicApiKeyOption);

      const requiredKey = (() => {
        switch (defaultAiProvider) {
          case "openai":
            return openaiApiKey;
          case "google":
            return googleApiKey;
          case "anthropic":
            return anthropicApiKey;
        }
      })();

      if (!requiredKey || requiredKey.trim().length === 0) {
        yield* Effect.fail(
          new ConfigError({
            message: `Missing API key for default AI provider: ${defaultAiProvider}`,
          })
        );
      }

      return {
        port,
        nodeEnv,
        defaultAiProvider,
        openaiApiKey: openaiApiKey ?? "",
        googleApiKey,
        anthropicApiKey,
      } satisfies ConfigService;
    } catch (err) {
      if (err instanceof ConfigError) {
        throw err;
      }
      throw new ConfigError({
        message: "Failed to load config",
        details: String(err),
      });
    }
  })
);
