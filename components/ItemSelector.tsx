import React, { useState } from 'react';
import type { ItemListItem, ConnectionConfig, Workflow } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface ItemSelectorProps {
  config: ConnectionConfig;
  onFetchItems: () => void;
  items: ItemListItem[];
  onSelectItem: (item: ItemListItem) => void;
  isLoading: boolean;
  error: string | null;
  hasAttemptedFetch: boolean;
  workflow: Workflow | null;
  selectedItemIds: Set<string>;
  onToggleItemSelection: (itemId: string) => void;
  onToggleAllItems: (itemIds: string[]) => void;
  onOpenBulkEdit: () => void;
}

const WarningIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
);


const ErrorDisplay: React.FC<{ error: string }> = ({ error }) => {
  const urlRegex = /(https?:\/\/\S+)/;
  const urlMatch = error.match(urlRegex);
  const url = urlMatch ? urlMatch[0] : null;

  if (error.includes('Failed to fetch')) {
    const isLocalhost = url && (url.includes('localhost') || url.includes('127.0.0.1'));
    const isHttpApi = url && url.startsWith('http:');
    const isAppHttps = window.location.protocol === 'https:';

    if (isAppHttps && isHttpApi && isLocalhost) {
      return (
        <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg mb-6 text-left">
            <p className="font-bold text-red-200">Mixed Content Error</p>
            <p className="mt-2 text-sm">
                Your browser has blocked the request because this application is running on a secure connection (<code className="text-xs font-mono bg-slate-700 px-1 rounded">https</code>) but is trying to fetch data from an insecure local server (<code className="text-xs font-mono bg-slate-700 px-1 rounded">http</code>).
            </p>
            <p className="font-bold text-red-200 mt-3">How to Fix:</p>
            <ul className="list-disc list-inside mt-2 text-sm space-y-1">
                <li>
                    <strong>Recommended:</strong> If your local development server for this app supports it, run it using <code className="text-xs font-mono bg-slate-700 px-1 rounded">http</code> instead of <code className="text-xs font-mono bg-slate-700 px-1 rounded">https</code>.
                </li>
                <li>
                    Alternatively, you can configure your browser to allow "insecure content" for this page (often in the site settings next to the URL bar).
                </li>
                 <li>
                    <strong>Try a Hard Refresh:</strong> Press <code className="text-xs font-mono bg-slate-700 px-1 rounded">Cmd+Shift+R</code> (Mac) or <code className="text-xs font-mono bg-slate-700 px-1 rounded">Ctrl+Shift+R</code> (Windows) to clear the browser cache for this page.
                </li>
            </ul>
            <div className="mt-3 pt-3 border-t border-red-700/50">
                <p className="text-xs font-semibold text-red-200">Blocked Request URL:</p>
                <code className="text-xs font-mono text-red-300/80 break-all">{url}</code>
            </div>
        </div>
      );
    }

    // Enhanced CORS error for local development
    if (isLocalhost) {
       return (
        <div className="bg-slate-800 border border-yellow-600 text-yellow-200 p-6 rounded-lg mb-6 text-left shadow-lg">
          <div className="flex items-center mb-4">
            <WarningIcon className="h-6 w-6 mr-3 text-yellow-400" />
            <h3 className="font-bold text-yellow-200 text-lg">Let's Fix This: Common Local Server Issue</h3>
          </div>
          <p className="text-sm text-slate-300 mb-4">
            You're right, an instant "Failed to fetch" error means the browser blocked the request. This is a security feature called CORS, and it's a very common hurdle in local development. Your server needs to give this app permission to talk to it.
          </p>
          <p className="font-bold text-yellow-300 mb-3">Here is a step-by-step checklist to resolve it:</p>
          <div className="space-y-4 text-sm">
            <div className="bg-slate-900/50 p-3 rounded-md">
              <p className="font-semibold text-slate-200 mb-2">1. Configure CORS on Your Server</p>
              <p className="text-slate-400 mb-2">Open the <code className="text-xs font-mono bg-slate-700 px-1 rounded">.env</code> file in your <code className="text-xs font-mono bg-slate-700 px-1 rounded">effect-notion</code> server project and add these lines:</p>
              <pre className="bg-slate-900 rounded p-2 mt-1 text-xs text-cyan-300">
                <code>
                {`CORS_ORIGIN=*\nCORS_ALLOWED_METHODS=POST,GET,OPTIONS\nCORS_ALLOWED_HEADERS=Content-Type,Authorization,x-request-id`}
                </code>
              </pre>
              <p className="text-slate-400 mt-2 text-xs italic">The `ALLOWED_METHODS` and `ALLOWED_HEADERS` are crucial for requests with JSON bodies, which this app sends.</p>
            </div>
            <div className="bg-slate-900/50 p-3 rounded-md border-l-4 border-yellow-500">
              <p className="font-semibold text-slate-200 mb-2">2. CRITICAL: Restart Your Server</p>
              <p className="text-slate-400">
                After saving the <code className="text-xs font-mono bg-slate-700 px-1 rounded">.env</code> file, you <strong className="text-yellow-400 underline">must stop and then restart</strong> your server. Environment variables are only loaded on startup.
              </p>
            </div>
            <div className="bg-slate-900/50 p-3 rounded-md">
              <p className="font-semibold text-slate-200 mb-2">3. Verify the Fix</p>
              <p className="text-slate-400 mb-1">
                Try fetching items again. If it still fails, the browser might have cached the old failed request.
              </p>
              <p className="text-slate-400">
                 → <strong className="text-yellow-400">Try a hard refresh:</strong> press <code className="text-xs font-mono bg-slate-700 px-1 rounded">Cmd+Shift+R</code> (Mac) or <code className="text-xs font-mono bg-slate-700 px-1 rounded">Ctrl+Shift+R</code> (Windows).
              </p>
            </div>
          </div>
          {url && (
            <div className="mt-4 pt-3 border-t border-yellow-600/50">
              <p className="text-xs font-semibold text-yellow-300">Blocked Request URL:</p>
              <code className="text-xs font-mono text-slate-400 break-all">{url}</code>
            </div>
          )}
        </div>
      );
    }
  }

  if (error.includes('404 Not Found') || error.toLowerCase().includes('could not find database')) {
    return (
      <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg mb-6 text-left">
        <p className="font-bold text-red-200">Database Not Found (404)</p>
        <p className="mt-2 text-sm">
          The Notion Database ID associated with your source alias could not be found. This means the app cannot connect to your database.
        </p>
        <p className="font-bold text-red-200 mt-3">What to do next:</p>
        <ul className="list-disc list-inside mt-2 text-sm space-y-1">
          <li>
            <span className="font-semibold">Check the Database ID</span> in your server's environment variables or `sources.config.json` file.
          </li>
          <li>
            Ensure your Notion integration has been <span className="font-semibold">shared with that specific database</span> (click "Share" in Notion).
          </li>
        </ul>
      </div>
    );
  }

  if (error.includes('401 Unauthorized')) {
    return (
      <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg mb-6 text-left">
        <p className="font-bold text-red-200">Authorization Error (401)</p>
        <p className="mt-2 text-sm">
          Your proxy server's request to Notion was unauthorized. This is usually an issue with the API token used on your server.
        </p>
        <p className="font-bold text-red-200 mt-3">What to do next:</p>
        <ul className="list-disc list-inside mt-2 text-sm space-y-1">
          <li>
            Verify the <span className="font-semibold">Notion Integration Token</span> in your proxy server's environment variables is correct and active.
          </li>
          <li>
            Make sure the integration has the necessary permissions for the database.
          </li>
        </ul>
      </div>
    );
  }
  
  if (error.includes('400 Bad Request')) {
    return (
      <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg mb-6 text-left">
        <p className="font-bold text-red-200">Invalid Request (400)</p>
        <p className="mt-2 text-sm">
            Notion rejected the request due to invalid parameters. This is often caused by a filter mismatch or incorrect data shape.
        </p>
        <p className="font-bold text-red-200 mt-3">What to do next:</p>
        <ul className="list-disc list-inside mt-2 text-sm space-y-1">
          <li>
            Ensure the 'Status' property and its options ('In Review', 'Idea', 'Ready', etc.) exist in your database as a 'Select' property.
          </li>
          <li>
            Check the proxy server logs for more specific details from the Notion API.
          </li>
        </ul>
      </div>
    );
  }

  if (error.includes('500 Internal Server Error')) {
    return (
      <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg mb-6 text-left">
        <p className="font-bold text-red-200">Proxy Server Error (500)</p>
        <p className="mt-2 text-sm">
          The proxy server is crashing when the application tries to fetch an item's content. This is a server-side issue, not a problem with this application's code.
        </p>
        <p className="mt-2 text-sm">
          This can happen even if a `curl` command works because browser requests have different security requirements (like CORS).
        </p>
        <p className="font-bold text-red-200 mt-3">What to do next:</p>
        <ul className="list-disc list-inside mt-2 text-sm space-y-1">
          <li>
            <span className="font-semibold">Check your server logs.</span> The logs will contain the exact error that is causing the crash.
          </li>
          <li>
            <span className="font-semibold">Verify your server's CORS configuration.</span> Ensure that `GET` requests to the `/api/get-article-content` endpoint are allowed from your application's origin.
          </li>
        </ul>
        {url && (
          <div className="mt-3 pt-3 border-t border-red-700/50">
            <p className="text-xs font-semibold text-red-200">Failing Request URL:</p>
            <code className="text-xs font-mono text-red-300/80 break-all">{url}</code>
          </div>
        )}
      </div>
    );
  }

  if (error.includes('Failed to fetch') || error.includes('Request timed out')) {
    return (
      <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg mb-6 text-left">
        <p className="font-bold text-red-200">Network Error</p>
        <p className="mt-2 text-sm">{error.replace(url ?? '', '')}</p>
        <p className="mt-2 text-sm">Please check the following:</p>
        <ul className="list-disc list-inside mt-2 text-sm space-y-1">
          <li>Is the server running and accessible at the URL below?</li>
          <li>
            <span className="font-semibold">Is there a CORS (Cross-Origin Resource Sharing) issue?</span> The error was instant, which often means the browser blocked the request.
          </li>
          <li className="pl-4">
            → In your `effect-notion` server's `.env` file, try setting <code className="text-xs font-mono bg-slate-700 px-1 rounded">CORS_ORIGIN=*</code> or to your app's specific origin.
          </li>
        </ul>
        {url && (
          <div className="mt-3 pt-3 border-t border-red-700/50">
            <p className="text-xs font-semibold text-red-200">Request URL:</p>
            <code className="text-xs font-mono text-red-300/80 break-all">{url}</code>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg mb-6 text-left">
      <p className="font-bold text-red-200">An Error Occurred</p>
      <pre className="mt-2 text-sm text-red-300/90 whitespace-pre-wrap font-mono">
        <code>{error}</code>
      </pre>
    </div>
  );
};


const SearchIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
);

const EditIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
    </svg>
);

const BulkIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
);


const ItemSelector: React.FC<ItemSelectorProps> = ({
  config,
  onFetchItems,
  items,
  onSelectItem,
  isLoading,
  error,
  hasAttemptedFetch,
  workflow,
  selectedItemIds,
  onToggleItemSelection,
  onToggleAllItems,
  onOpenBulkEdit,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  let isConfigured = false;
  if (workflow === 'publishing') {
      isConfigured = !!(config.proxyUrl.trim() && config.articlesSourceAlias.trim());
  } else if (workflow === 'idea_editing' || workflow === 'promotion') {
      isConfigured = !!(config.proxyUrl.trim() && config.ideasSourceAlias.trim());
  }

  const handleEditSelected = () => {
    if (selectedItemIds.size === 0) {
      return;
    }

    // Sets in JS preserve insertion order. We can reliably get the first-added item.
    const firstSelectedId = selectedItemIds.values().next().value;
    const itemToEdit = items.find(item => item.id === firstSelectedId);

    if (itemToEdit) {
      onSelectItem(itemToEdit);
    } else {
      // This case is unlikely but good to handle.
      console.warn("Could not find the selected item to edit.");
    }
  };

  const filteredItems = items.filter(item =>
    item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ?? true
  );
  
  const showInitialPrompt = !isLoading && !error && items.length === 0 && !hasAttemptedFetch && isConfigured;
  const showNoResultsMessage = !isLoading && !error && items.length === 0 && hasAttemptedFetch;

  // Logic for the header checkbox
  const numSelected = filteredItems.filter(item => selectedItemIds.has(item.id)).length;
  const rowCount = filteredItems.length;
  const isAllSelected = rowCount > 0 && numSelected === rowCount;
  const isSomeSelected = numSelected > 0 && numSelected < rowCount;

  return (
    <div className="max-w-4xl mx-auto bg-slate-800 rounded-lg shadow-lg p-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-100">Select an Item from Notion</h2>
        <p className="text-slate-400 mt-2">
          Connect to your Notion database to fetch and edit items.
        </p>
      </div>
      
      <div className="mb-8">
        <button
            onClick={onFetchItems}
            disabled={isLoading || !isConfigured}
            className="w-full flex justify-center items-center bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition duration-300"
        >
            {isLoading ? <LoadingSpinner /> : 'Fetch Items'}
        </button>
        {!isConfigured && (
            <p className="text-center text-sm text-yellow-500 mt-3">
                Please provide connection settings for this workflow in the menu (top-right) to enable fetching.
            </p>
        )}
      </div>

      {error && <ErrorDisplay error={error} />}

      <div className="space-y-3">
        {isLoading && !items.length && (
            <div className="text-center text-slate-400 py-4">
                <p>Fetching items...</p>
            </div>
        )}
        
        {items.length > 0 && (
          <div className="space-y-4">
             <h3 className="text-lg font-semibold text-slate-200">Your Items</h3>
             <div className="relative mb-4">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <SearchIcon className="w-5 h-5 text-slate-500" />
                </div>
                <input
                    type="search"
                    id="item-search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    disabled={isLoading}
                    className="block w-full p-3 pl-10 text-sm text-slate-300 border border-slate-700 rounded-lg bg-slate-900 focus:ring-cyan-500 focus:border-cyan-500 disabled:opacity-50"
                    placeholder="Search items..."
                    aria-label="Search for an item"
                />
            </div>
            <div className="bg-slate-900/50 rounded-lg border border-slate-700 max-h-80 overflow-y-auto">
              {filteredItems.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left text-slate-300">
                    <thead className="text-xs text-cyan-300 uppercase bg-slate-700 sticky top-0">
                      <tr>
                        <th scope="col" className="p-4">
                          <div className="flex items-center">
                            <input
                              id="checkbox-all-items"
                              type="checkbox"
                              className="w-4 h-4 text-cyan-600 bg-slate-800 border-slate-600 rounded focus:ring-cyan-500"
                              checked={isAllSelected}
                              ref={el => { if (el) el.indeterminate = isSomeSelected; }}
                              onChange={() => onToggleAllItems(filteredItems.map(item => item.id))}
                              aria-label="Select all visible items"
                            />
                          </div>
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Title
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                      {filteredItems.map((item) => (
                        <tr
                          key={item.id}
                          onClick={() => onSelectItem(item)}
                          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelectItem(item)}
                          className={`hover:bg-slate-700/50 transition-colors duration-200 cursor-pointer ${selectedItemIds.has(item.id) ? 'bg-slate-700' : ''}`}
                          tabIndex={0}
                          aria-label={`Edit item: ${item.name}`}
                          role="button"
                        >
                          <td className="p-4" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center">
                              <input
                                id={`checkbox-item-${item.id}`}
                                type="checkbox"
                                className="w-4 h-4 text-cyan-600 bg-slate-800 border-slate-600 rounded focus:ring-cyan-500"
                                checked={selectedItemIds.has(item.id)}
                                onChange={() => onToggleItemSelection(item.id)}
                                aria-labelledby={`item-title-${item.id}`}
                              />
                            </div>
                          </td>
                          <td id={`item-title-${item.id}`} className="px-6 py-4 font-medium text-slate-200">
                            {item.name}
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-900 text-yellow-300">
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                ) : (
                <div className="text-center text-slate-500 p-8">
                    <p>No items match your search.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {showNoResultsMessage && (
            <div className="text-center text-slate-400 bg-slate-900/50 p-6 rounded-lg border border-slate-700">
                <h3 className="font-semibold text-slate-200 text-lg">No Items Found</h3>
                <p className="mt-2 text-sm text-slate-500">
                    The app is filtering for items that match the status criteria for the selected workflow.
                </p>
                <p className="mt-2 text-sm text-slate-500">
                    Your query returned zero items. This could be because:
                </p>
                 <ul className="list-disc list-inside text-left text-sm text-slate-500 mt-2 space-y-1 mx-auto max-w-md">
                    <li>No items currently have the required status in your Notion database.</li>
                    <li>Your connection settings (Source Alias, etc.) might be pointing to an empty or incorrect source.</li>
                </ul>
            </div>
        )}

         {showInitialPrompt && (
            <div className="text-center text-slate-500 py-8">
                <p>Click "Fetch Items" to begin.</p>
            </div>
         )}
      </div>

      {selectedItemIds.size > 0 && (
        <div className="mt-6 pt-6 border-t border-slate-700 flex items-center justify-between">
            <p className="text-sm text-slate-400">
                {selectedItemIds.size} {selectedItemIds.size === 1 ? 'item' : 'items'} selected.
            </p>
            <div className="flex items-center space-x-3">
              {selectedItemIds.size > 1 && (
                <button
                  onClick={onOpenBulkEdit}
                  className="flex items-center space-x-2 bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-md transition duration-300 ease-in-out text-sm"
                  aria-label="Bulk edit metadata for selected items"
                >
                  <BulkIcon className="w-5 h-5" />
                  <span>Bulk Edit</span>
                </button>
              )}
              <button
                  onClick={handleEditSelected}
                  className="flex items-center space-x-2 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 ease-in-out text-sm"
                  aria-label="Open editor for the first selected item"
              >
                  <span>Open Editor</span>
                  <EditIcon className="w-5 h-5" />
              </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default ItemSelector;