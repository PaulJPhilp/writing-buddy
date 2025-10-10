import { Data } from "effect";

export class NotionServiceError extends Data.TaggedError("NotionServiceError")<{
  readonly message: string;
  readonly details?: unknown;
}> {}

export class NotionAPIError extends Data.TaggedError("NotionAPIError")<{
  readonly status: number;
  readonly message: string;
  readonly details?: unknown;
}> {}
