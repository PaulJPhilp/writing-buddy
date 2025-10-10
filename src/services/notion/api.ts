import type {
  CreateItemParams,
  CreateItemResult,
  GetItemParams,
  GetItemResult,
  ListItemsParams,
  ListItemsResult,
  UpdateItemParams,
  UpdateItemResult,
} from "./types";

export interface NotionServiceApi {
  listItems(params: ListItemsParams): Promise<ListItemsResult>;
  getItem(params: GetItemParams): Promise<GetItemResult>;
  updateItem(params: UpdateItemParams): Promise<UpdateItemResult>;
  createItem(params: CreateItemParams): Promise<CreateItemResult>;
  healthCheck(): Promise<boolean>;
}
