import { Data } from "effect";

export class ConfigError extends Data.TaggedError("ConfigError")<{
  readonly message: string;
  readonly details?: string;
}> {}

export class HttpError extends Data.TaggedError("HttpError")<{
  readonly status: number;
  readonly message: string;
  readonly details?: unknown;
}> {}

export type AIProvider = "openai" | "google" | "anthropic" | "unknown";

export class AIApiError extends Data.TaggedError("AIApiError")<{
  readonly provider: AIProvider;
  readonly message: string;
  readonly details?: unknown;
}> {}
