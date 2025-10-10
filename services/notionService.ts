import type { ArticlePropertiesUpdate, ItemListItem } from "../types.js";
import { API_ENDPOINTS } from "./apiEndpoints.js";

/**
 * Cleans and sanitizes the user-provided proxy URL to prevent common typos and parsing errors.
 * It intelligently defaults to http for localhost and https for other domains.
 * @param url The raw URL string.
 * @returns A sanitized URL string.
 */
const sanitizeProxyUrl = (url: string): string => {
  let cleaned = url.trim();
  if (!cleaned) return "";

  // First, normalize any string that looks like it's trying to be an http/https protocol.
  // This handles user input typos like "http:", "http:/", "http::" and standardizes them to "http://"
  // before we decide whether to add a protocol.
  if (/^https?:/i.test(cleaned)) {
    // Replaces `http:` with `http://`, `http:/` with `http://`, etc.
    cleaned = cleaned.replace(/^(https?:)[/:]*/, "$1//");
  }

  // Now, if there's still no valid protocol, add one.
  // This handles inputs like "example.com" or "localhost:3000".
  if (!/^(https?:\/\/)/i.test(cleaned)) {
    if (cleaned.startsWith("localhost") || cleaned.startsWith("127.0.0.1")) {
      cleaned = `http://${cleaned}`;
    } else {
      cleaned = `https://${cleaned}`;
    }
  }

  // Finally, remove any trailing slashes to prevent double slashes in the final endpoint path.
  cleaned = cleaned.replace(/\/+$/, "");

  return cleaned;
};

/**
 * A wrapper for fetch that adds a timeout.
 * If the request takes longer than the timeout, it will be aborted.
 * @param resource The URL to fetch.
 * @param options Fetch options, including an optional `timeout` in ms.
 */
const fetchWithTimeout = async (
  resource: RequestInfo | URL,
  options: RequestInit & { timeout?: number } = {}
): Promise<Response> => {
  const { timeout = 60000 } = options; // Default timeout: 60 seconds

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort(new Error("Request timed out"));
  }, timeout);

  try {
    const response = await fetch(resource, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      // Re-throw with a more user-friendly message that includes the URL
      throw new Error(
        `Request timed out to ${resource.toString()}. The server did not respond in time.`
      );
    }
    // Re-throw other errors (e.g., network failures)
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

const handleApiError = async (
  response: Response,
  action: string,
  url: string
) => {
  if (!response.ok) {
    const errorBody = await response.text();
    // Include the URL in the error message for better debugging.
    throw new Error(
      `Failed to ${action} at ${url}: ${response.status} ${response.statusText} - ${errorBody}`
    );
  }
};

export const listItems = async (
  source: string,
  proxyUrl: string,
  filter?: unknown
): Promise<ItemListItem[]> => {
  const cleanProxyUrl = sanitizeProxyUrl(proxyUrl);
  if (!cleanProxyUrl) throw new Error("Proxy Server URL cannot be empty.");

  const endpoint = `${cleanProxyUrl}${API_ENDPOINTS.LIST_ARTICLES}`;
  try {
    const requestBody: {
      source: string;
      pageSize: number;
      filter?: unknown;
    } = {
      source,
      pageSize: 100,
    };

    // Only include filter if it's defined
    if (filter !== undefined) {
      requestBody.filter = filter;
    }

    const response = await fetchWithTimeout(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });
    await handleApiError(response, "list items", endpoint);

    const data = await response.json();

    if (data && Array.isArray(data.results)) {
      return data.results as ItemListItem[];
    }

    console.error(
      "API response for listItems is not in the expected format:",
      data
    );
    throw new Error(
      "Failed to list items: The proxy server returned an unexpected data format. Expected { results: [...] }."
    );
  } catch (error) {
    console.error("Error in listItems:", error);
    if (error instanceof Error) {
      throw new Error(`${error.message} (at ${endpoint})`);
    }
    throw new Error(
      `An unknown error occurred while trying to list items at ${endpoint}`
    );
  }
};

/**
 * Fetches the full article data (content and metadata) from the proxy.
 */
export const getArticle = async (
  source: string,
  pageId: string,
  proxyUrl: string
): Promise<{ [key: string]: unknown } & { content: string }> => {
  const cleanProxyUrl = sanitizeProxyUrl(proxyUrl);
  if (!cleanProxyUrl) throw new Error("Proxy Server URL cannot be empty.");

  // Fetch metadata
  const metadataEndpoint = `${cleanProxyUrl}${
    API_ENDPOINTS.GET_ARTICLE
  }?source=${encodeURIComponent(source)}&pageId=${encodeURIComponent(pageId)}`;

  // Fetch content (using legacy endpoint that returns content)
  const contentEndpoint = `${cleanProxyUrl}/api/get-article-content?pageId=${encodeURIComponent(
    pageId
  )}`;

  try {
    // Make both requests in parallel
    const [metadataResponse, contentResponse] = await Promise.all([
      fetchWithTimeout(metadataEndpoint),
      fetchWithTimeout(contentEndpoint),
    ]);

    await handleApiError(
      metadataResponse,
      "get article metadata",
      metadataEndpoint
    );
    await handleApiError(
      contentResponse,
      "get article content",
      contentEndpoint
    );

    const metadata = await metadataResponse.json();
    const contentData = await contentResponse.json();

    if (!metadata || typeof metadata !== "object") {
      throw new Error("Invalid article metadata format from proxy.");
    }

    // Combine metadata and content
    return {
      ...metadata,
      content: contentData.content || "",
    };
  } catch (error) {
    console.error("Error in getArticle:", error);
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error("An unknown error occurred while trying to get an article");
  }
};

/**
 * Updates the properties and/or content of a Notion page via a patch object.
 */
export const updateArticle = async (
  source: string,
  pageId: string,
  patch: ArticlePropertiesUpdate,
  proxyUrl: string
): Promise<void> => {
  const cleanProxyUrl = sanitizeProxyUrl(proxyUrl);
  if (!cleanProxyUrl) throw new Error("Proxy Server URL cannot be empty.");

  const endpoint = `${cleanProxyUrl}${API_ENDPOINTS.UPDATE_ARTICLE}`;

  try {
    const response = await fetchWithTimeout(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source, pageId, patch: patch }),
    });
    await handleApiError(response, "update article", endpoint);
  } catch (error) {
    console.error("Error in updateArticle:", error);
    if (error instanceof Error) {
      throw new Error(`${error.message} (at ${endpoint})`);
    }
    throw new Error(
      `An unknown error occurred while trying to update an article at ${endpoint}`
    );
  }
};

/**
 * Updates the content of a Notion page.
 */
export const updateArticleContent = async (
  pageId: string,
  content: string,
  proxyUrl: string
): Promise<void> => {
  const cleanProxyUrl = sanitizeProxyUrl(proxyUrl);
  if (!cleanProxyUrl) throw new Error("Proxy Server URL cannot be empty.");

  const endpoint = `${cleanProxyUrl}/api/update-article-content`;

  try {
    const response = await fetchWithTimeout(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageId, content }),
    });
    await handleApiError(response, "update article content", endpoint);
  } catch (error) {
    console.error("Error in updateArticleContent:", error);
    if (error instanceof Error) {
      throw new Error(`${error.message} (at ${endpoint})`);
    }
    throw new Error(
      `An unknown error occurred while trying to update article content at ${endpoint}`
    );
  }
};

/**
 * Creates a new article in the specified source database.
 */
export const createArticle = async (
  source: string,
  data: unknown,
  proxyUrl: string
): Promise<unknown> => {
  const cleanProxyUrl = sanitizeProxyUrl(proxyUrl);
  if (!cleanProxyUrl) throw new Error("Proxy Server URL cannot be empty.");

  const endpoint = `${cleanProxyUrl}${API_ENDPOINTS.CREATE_ARTICLE}`;

  try {
    const response = await fetchWithTimeout(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source, data }),
    });
    await handleApiError(response, "create article", endpoint);
    return await response.json();
  } catch (error) {
    console.error("Error in createArticle:", error);
    if (error instanceof Error) {
      throw new Error(`${error.message} (at ${endpoint})`);
    }
    throw new Error(
      `An unknown error occurred while trying to create an article at ${endpoint}`
    );
  }
};

/**
 * Pings the server's health check endpoint to verify connectivity.
 * @param proxyUrl The base URL of the proxy server.
 * @returns {Promise<boolean>} True if the server is healthy, false otherwise.
 */
export const checkServerHealth = async (proxyUrl: string): Promise<boolean> => {
  const cleanProxyUrl = sanitizeProxyUrl(proxyUrl);
  if (!cleanProxyUrl) return false;

  const endpoint = `${cleanProxyUrl}${API_ENDPOINTS.HEALTH_CHECK}`;
  try {
    // Use a shorter timeout for health checks
    const response = await fetchWithTimeout(endpoint, { timeout: 5000 });
    return response.ok;
  } catch (error) {
    // Errors (timeout, network error, CORS) mean the server is not reachable/healthy
    console.warn(`Health check failed for ${proxyUrl}:`, error);
    return false;
  }
};
