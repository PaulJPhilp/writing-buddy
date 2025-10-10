import Anthropic from "@anthropic-ai/sdk";
import type { MessageCreateParams } from "@anthropic-ai/sdk/resources/messages";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Effect, Layer, Match } from "effect";
import OpenAI from "openai";

import type { AIProvider } from "@/config";
import { ConfigService } from "@/config";
import { AIApiError } from "@/errors";
import {
  type AIChatRequest,
  type AIExpandContentRequest,
  type AIGenerateOutlineRequest,
} from "@/schemas";

export interface AIService {
  readonly chat: (
    request: AIChatRequest
  ) => Effect.Effect<AsyncIterable<string>, AIApiError>;
  readonly generateOutline: (
    request: AIGenerateOutlineRequest
  ) => Effect.Effect<string, AIApiError>;
  readonly expandContent: (
    request: AIExpandContentRequest
  ) => Effect.Effect<string, AIApiError>;
}

export const AIService = Effect.Service<AIService>()("AIService", {
  succeed: {},
});

const MAX_DOCUMENT_LENGTH = 20000;
const MAX_SELECTION_LENGTH = 5000;

const truncate = (text: string, maxLength: number) =>
  text.length <= maxLength ? text : `${text.slice(0, maxLength - 3)}...`;

const formatHistory = (request: AIChatRequest) =>
  request.messages
    .map((message) => `${message.role.toUpperCase()}: ${message.content}`)
    .join("\n\n");

const buildChatPrompt = (request: AIChatRequest) => {
  const documentContext = truncate(request.document, MAX_DOCUMENT_LENGTH);
  const selectionContext = request.selection
    ? truncate(request.selection, MAX_SELECTION_LENGTH)
    : undefined;
  const history = formatHistory(request);

  const sections = [
    "You are a writing assistant that improves documents while respecting " +
      "user intent.",
    `Document Context:\n${documentContext}`,
    selectionContext ? `Selection Context:\n${selectionContext}` : undefined,
    history.length > 0 ? `Conversation So Far:\n${history}` : undefined,
    `User Request:\n${request.userMessage}`,
    "Respond with helpful, precise guidance tailored to the request.",
  ];

  return sections.filter(Boolean).join("\n\n");
};

const toStream = (text: string): AsyncIterable<string> => ({
  async *[Symbol.asyncIterator]() {
    if (text.length > 0) {
      yield text;
    }
  },
});

const callOpenAI = async (client: OpenAI, prompt: string) => {
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
  });

  const text = (response.choices ?? [])
    .map((choice) => choice.message?.content ?? "")
    .join("\n")
    .trim();

  return text;
};

const callGoogle = async (client: GoogleGenerativeAI, prompt: string) => {
  const model = client.getGenerativeModel({ model: "gemini-1.5-flash" });
  const result = await model.generateContent(prompt);

  const primary = (result as unknown as { response?: { text?: () => string } })
    .response;
  if (primary?.text) {
    const text = primary.text();
    if (text) {
      return text.trim();
    }
  }

  const fallback = (result as unknown as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  }).candidates;
  if (fallback) {
    const text = fallback
      .flatMap((candidate) =>
        (candidate.content?.parts ?? []).map((part) => part.text ?? "")
      )
      .join("\n")
      .trim();
    if (text.length > 0) {
      return text;
    }
  }

  return "";
};

const makeAnthropicMessages = (
  prompt: string
): MessageCreateParams["messages"] => [
  {
    role: "user",
    content: [{ type: "text", text: prompt }],
  },
];

const callAnthropic = async (client: Anthropic, prompt: string) => {
  const response = await client.messages.create({
    model: "claude-3-haiku-20240307",
    max_tokens: 1024,
    messages: makeAnthropicMessages(prompt),
  });

  const content = (response as unknown as {
    content?: { type: string; text?: string }[];
  }).content;

  if (!content) {
    return "";
  }

  return content
    .map((block) => (block.type === "text" ? block.text ?? "" : ""))
    .join("\n")
    .trim();
};

export const AIServiceLive = Layer.effect(
  AIService,
  Effect.gen(function* () {
    const config = yield* ConfigService;

    const openaiClient =
      config.openaiApiKey.trim().length > 0
        ? new OpenAI({ apiKey: config.openaiApiKey })
        : undefined;
    const googleClient =
      config.googleApiKey && config.googleApiKey.trim().length > 0
        ? new GoogleGenerativeAI(config.googleApiKey)
        : undefined;
    const anthropicClient =
      config.anthropicApiKey && config.anthropicApiKey.trim().length > 0
        ? new Anthropic({ apiKey: config.anthropicApiKey })
        : undefined;

    const providerError = (provider: AIProvider, message: string) =>
      Effect.fail(new AIApiError({ provider, message }));

    const unsupportedProviderError = (provider: AIProvider) =>
      Effect.fail(
        new AIApiError({
          provider: "unknown",
          message: "Unsupported AI provider configured",
          details: provider,
        })
      );

    const fromProviderPromise = <T>(
      provider: AIProvider,
      failureMessage: string,
      task: () => Promise<T>
    ) =>
      Effect.tryPromise({
        try: task,
        catch: (error) =>
          error instanceof AIApiError
            ? error
            : new AIApiError({
                provider,
                message: failureMessage,
                details: error,
              }),
      });

    const resolveProvider = <T>(handlers: {
      readonly openai: (client: OpenAI) => Effect.Effect<T, AIApiError>;
      readonly google: (client: GoogleGenerativeAI) => Effect.Effect<T, AIApiError>;
      readonly anthropic: (client: Anthropic) => Effect.Effect<T, AIApiError>;
    }): Effect.Effect<T, AIApiError> =>
      Match.value(config.defaultAiProvider).pipe(
        Match.when("openai", () => {
          if (!openaiClient) {
            return providerError("openai", "OpenAI client not initialised");
          }
          return handlers.openai(openaiClient);
        }),
        Match.when("google", () => {
          if (!googleClient) {
            return providerError(
              "google",
              "Google Generative AI client not initialised"
            );
          }
          return handlers.google(googleClient);
        }),
        Match.when("anthropic", () => {
          if (!anthropicClient) {
            return providerError("anthropic", "Anthropic client not initialised");
          }
          return handlers.anthropic(anthropicClient);
        }),
        Match.orElse(() =>
          unsupportedProviderError(config.defaultAiProvider)
        )
      );

    const chat = (request: AIChatRequest) => {
      const prompt = buildChatPrompt(request);
      return resolveProvider({
        openai: (client) =>
          fromProviderPromise(
            "openai",
            "Failed to execute chat request",
            () => callOpenAI(client, prompt)
          ),
        google: (client) =>
          fromProviderPromise(
            "google",
            "Failed to execute chat request",
            () => callGoogle(client, prompt)
          ),
        anthropic: (client) =>
          fromProviderPromise(
            "anthropic",
            "Failed to execute chat request",
            () => callAnthropic(client, prompt)
          ),
      }).pipe(Effect.map(toStream));
    };

    const generateOutline = (request: AIGenerateOutlineRequest) => {
      const prompt =
        `Generate a clear, structured outline for the document titled ` +
        `"${request.title}". Highlight key sections, subsections, and ` +
        `bullet points. Document content:\n${truncate(
          request.document,
          MAX_DOCUMENT_LENGTH
        )}`;

      return resolveProvider({
        openai: (client) =>
          fromProviderPromise(
            "openai",
            "Failed to generate outline",
            () => callOpenAI(client, prompt)
          ),
        google: (client) =>
          fromProviderPromise(
            "google",
            "Failed to generate outline",
            () => callGoogle(client, prompt)
          ),
        anthropic: (client) =>
          fromProviderPromise(
            "anthropic",
            "Failed to generate outline",
            () => callAnthropic(client, prompt)
          ),
      });
    };

    const expandContent = (request: AIExpandContentRequest) => {
      const selectionPrompt = request.selection
        ? `Focus on expanding the selection:\n${truncate(
            request.selection,
            MAX_SELECTION_LENGTH
          )}\n`
        : "";
      const prompt =
        `${selectionPrompt}Expand the document content while ` +
        `maintaining the original tone and intent. Provide detailed, ` +
        `engaging paragraphs that enhance clarity and depth.` +
        `\nFull document context:\n${truncate(
          request.document,
          MAX_DOCUMENT_LENGTH
        )}`;

      return resolveProvider({
        openai: (client) =>
          fromProviderPromise(
            "openai",
            "Failed to expand content",
            () => callOpenAI(client, prompt)
          ),
        google: (client) =>
          fromProviderPromise(
            "google",
            "Failed to expand content",
            () => callGoogle(client, prompt)
          ),
        anthropic: (client) =>
          fromProviderPromise(
            "anthropic",
            "Failed to expand content",
            () => callAnthropic(client, prompt)
          ),
      });
    };

    return {
      chat,
      generateOutline,
      expandContent,
    } satisfies AIService;
  })
);
