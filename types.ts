export interface EditorialChange {
  originalPhrase: string;
  suggestedChange: string;
  reason: string;
}

export interface CopyeditResponse {
  editorialChanges: EditorialChange[];
  finalText: string;
}

export interface TrackedChange extends EditorialChange {
  id: number;
  status: 'accepted' | 'rejected';
}

export interface ItemListItem {
  id: string;
  pageId: string;
  name: string;
  status: string;
}

export interface ConnectionConfig {
  proxyUrl: string;
  articlesSourceAlias: string;
  ideasSourceAlias: string;
  geminiApiKey?: string;
  geminiModel?: string;
  openaiApiKey?: string;
}

export type Workflow = 'publishing' | 'idea_editing' | 'promotion';

export interface ArticleMetadata {
  slug: string;
  title: string;
  dateAdded: string;
  description: string;
  focusArea: string;
  contentType: string;
}

// Data required to promote an idea to an article
export interface PromotionData {
  quoteBlock: string;
  jtbd: string;
  priority: 'Urgent' | 'High' | 'Medium' | 'Low' | '';
}

export interface ArticlePropertiesUpdate {
  status?: string;
  published?: boolean;
  publishedDate?: string; // ISO string for dates
  slug?: string;
  description?: string;
  focusArea?: string;
  contentType?: string;
  quoteBlock?: string;
  jtbd?: string;
  priority?: string;
}
