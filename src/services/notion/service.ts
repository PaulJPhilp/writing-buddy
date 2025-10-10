import { Effect, Layer } from "effect";
import {
  createArticle as createItemRaw,
  getArticle as getItemRaw,
  checkServerHealth as healthCheckRaw,
  listItems as listItemsRaw,
  updateArticle as updateItemRaw,
} from "../../../services/notionService";
import { NotionServiceError } from "./errors";
import type {
  CreateItemParams,
  CreateItemResult,
  GetItemParams,
  GetItemResult,
  ListItemsParams,
  ListItemsResult,
  NotionService,
  UpdateItemParams,
  UpdateItemResult,
} from "./types";

export const NotionService = Effect.Service<NotionService>()("NotionService", {
  succeed: {},
});

export const NotionServiceLive = Layer.succeed(NotionService, {
  listItems: (params: ListItemsParams) =>
    Effect.tryPromise({
      try: () =>
        listItemsRaw(
          params.source,
          process.env.NOTION_PROXY_URL ?? "",
          params.filter
        ),
      catch: (error) => new NotionServiceError({ message: String(error) }),
    }).pipe(Effect.map((results) => ({ results } satisfies ListItemsResult))),

  getItem: (params: GetItemParams) =>
    Effect.tryPromise({
      try: () =>
        getItemRaw(
          params.source,
          params.pageId,
          process.env.NOTION_PROXY_URL ?? ""
        ),
      catch: (error) => new NotionServiceError({ message: String(error) }),
    }) as Effect.Effect<GetItemResult, NotionServiceError>,

  updateItem: (params: UpdateItemParams) =>
    Effect.tryPromise({
      try: () =>
        updateItemRaw(
          params.source,
          params.pageId,
          params.patch,
          process.env.NOTION_PROXY_URL ?? ""
        ),
      catch: (error) => new NotionServiceError({ message: String(error) }),
    }).pipe(Effect.as({ success: true } satisfies UpdateItemResult)),

  createItem: (params: CreateItemParams) =>
    Effect.tryPromise({
      try: () =>
        createItemRaw(
          params.source,
          params.data,
          process.env.NOTION_PROXY_URL ?? ""
        ),
      catch: (error) => new NotionServiceError({ message: String(error) }),
    }).pipe(Effect.map((result) => ({ ...result } as CreateItemResult))),

  healthCheck: () =>
    Effect.tryPromise({
      try: () => healthCheckRaw(process.env.NOTION_PROXY_URL ?? ""),
      catch: (error) => new NotionServiceError({ message: String(error) }),
    }),
});
