export interface NotionService {
  listItems(params: ListItemsParams): Promise<ListItemsResult>;
  getItem(params: GetItemParams): Promise<GetItemResult>;
  updateItem(params: UpdateItemParams): Promise<UpdateItemResult>;
  createItem(params: CreateItemParams): Promise<CreateItemResult>;
  healthCheck(): Promise<boolean>;
}

export interface ListItemsParams {
  source: string;
  filter?: unknown;
}
export interface ListItemsResult {
  results: unknown[];
}

export interface GetItemParams {
  source: string;
  pageId: string;
}
export interface GetItemResult {
  [key: string]: unknown;
  content: string;
}

export interface UpdateItemParams {
  source: string;
  pageId: string;
  patch: unknown;
}
export interface UpdateItemResult {
  success: boolean;
}

export interface CreateItemParams {
  source: string;
  data: unknown;
}
export interface CreateItemResult {
  id: string;
  [key: string]: unknown;
}
