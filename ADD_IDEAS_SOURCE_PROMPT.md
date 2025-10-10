# Prompt: Add Ideas Database Source to effect-notion Server

## Context

The writing-buddy application requires two separate Notion databases to function properly:
1. **Articles Database** (alias: `blog`) - For published and in-review articles
2. **Ideas Database** (alias: `ideas`) - For managing article ideas through their lifecycle

Currently, only the `blog` source is configured in the effect-notion proxy server, causing 500 errors when the writing-buddy app tries to fetch items for the Ideas or Develop workflows.

## Goal

Configure the effect-notion server to support an `ideas` source that connects to a separate Notion database for managing article ideas.

## Working Directory

The effect-notion server is located at: `/Users/paul/Projects/effect-notion`

## Step-by-Step Instructions

### Step 1: Verify the Ideas Source Configuration

The ideas source has already been added to `/Users/paul/Projects/effect-notion/sources.config.json`:

```json
{
  "alias": "ideas",
  "kind": "articles",
  "databaseId": "${NOTION_DB_IDEAS}",
  "adapter": "blog",
  "capabilities": {
    "update": true,
    "delete": true
  },
  "description": "Ideas database for article development"
}
```

**Verification:** Read the file to confirm this configuration exists.

### Step 2: Add the NOTION_DB_IDEAS Environment Variable

**Location:** `/Users/paul/Projects/effect-notion/.env`

**Task:** Add the following environment variable to the `.env` file:

```bash
NOTION_DB_IDEAS=<NOTION_DATABASE_ID>
```

**Where to find the database ID:**
1. Open the Notion ideas database in your browser
2. Look at the URL - it will be in this format:
   ```
   https://www.notion.so/<WORKSPACE>/<DATABASE_ID>?v=<VIEW_ID>
   ```
3. The `DATABASE_ID` is the long string of characters (32 characters with hyphens) between the workspace name and the `?v=`
4. Example: If the URL is `https://www.notion.so/myworkspace/abc123def456?v=xyz789`, then `abc123def456` is the database ID

**Important Notes:**
- The database ID should NOT include hyphens if you're copying it directly from Notion
- If the user doesn't provide the database ID, prompt them to provide it
- The database ID is typically 32 characters long (without hyphens)

### Step 3: Verify Environment Variables

**Task:** Read the `.env` file to verify both environment variables are present:
- `NOTION_DB_ARTICLES_BLOG` (should already exist)
- `NOTION_DB_IDEAS` (newly added)

### Step 4: Restart the effect-notion Server

The effect-notion server must be restarted to pick up the new environment variable and source configuration.

**Instructions:**
1. Find the running effect-notion server process (it's running on port 3000)
2. Stop the current process
3. Navigate to `/Users/paul/Projects/effect-notion`
4. Start the server using: `bun run dev`

**Expected Output:**
The server should start successfully and log that it's running on port 3000. Look for confirmation that the sources have been loaded.

### Step 5: Verify the Configuration Works

Test the new `ideas` source by making a request to the server:

```bash
curl -X POST http://localhost:3000/api/articles/list \
  -H "Content-Type: application/json" \
  -d '{"source":"ideas","pageSize":10}'
```

**Expected Result:**
- HTTP 200 response
- JSON response with a `results` array containing items from the ideas database
- No 500 errors

**If it fails:**
- Check the server logs for detailed error messages
- Verify the `NOTION_DB_IDEAS` value is correct
- Verify the Notion database exists and is accessible with the configured API key
- Ensure the Notion integration has access to the ideas database

### Step 6: Test with the writing-buddy App

Once the server is working:
1. Open the writing-buddy app at http://localhost:3002/
2. Select the "Ideas" workflow
3. Verify that items are fetched successfully without errors
4. Try the "Develop" workflow as well (it also uses the ideas source)

## Expected Behavior After Completion

- **Ideas workflow**: Should fetch items from the ideas database
- **Develop workflow**: Should fetch items from the ideas database (filtered by Status = "Ready")
- **Publish workflow**: Should fetch items from the blog database (filtered by Status = "In Review")

Note: The filters are currently disabled in the writing-buddy app for debugging purposes, so all workflows will show all items from their respective databases.

## Troubleshooting

### Error: "Source 'ideas' not found"
- Verify the sources.config.json file has the ideas source configured
- Restart the effect-notion server after making config changes

### Error: "NOTION_DB_IDEAS is not defined"
- Check the .env file contains the NOTION_DB_IDEAS variable
- Ensure there are no typos in the variable name
- Restart the server after adding the variable

### Error: 500 Internal Server Error
- Check the effect-notion server logs for the specific error
- Verify the database ID is correct
- Verify the Notion integration has access to the database
- Check that the database exists and is not archived

### Error: "object_not_found" from Notion API
- The database ID is incorrect or the database doesn't exist
- The Notion integration doesn't have access to this database
- Go to Notion → Settings & Members → Integrations and verify the integration has access

## Success Criteria

✅ The effect-notion server starts without errors
✅ The `curl` test returns a 200 response with data
✅ The writing-buddy Ideas workflow loads items successfully
✅ The writing-buddy Develop workflow loads items successfully
✅ No 500 errors appear in either application

## Additional Context

### Database Schema Expectations

The ideas database should have similar properties to the blog database, including:
- `Name` or `Title` (title property)
- `Status` (select property with values like: "Idea", "Editing", "Ready", "Rejected", "Promoted")
- Content blocks for the idea text

The blog adapter is being used for both sources since they share a similar structure. If the schemas differ significantly, you may need to create a custom adapter for the ideas database.

### Related Files

- **Source config**: `/Users/paul/Projects/effect-notion/sources.config.json`
- **Environment**: `/Users/paul/Projects/effect-notion/.env`
- **App config**: `/Users/paul/Projects/writing-buddy/App.tsx` (lines 43-49)
- **Notion service**: `/Users/paul/Projects/writing-buddy/services/notionService.ts`

### Environment Variable Pattern

The effect-notion server uses environment variable substitution in the sources config:
- Pattern in config: `"databaseId": "${NOTION_DB_IDEAS}"`
- Actual value from: `.env` file's `NOTION_DB_IDEAS` variable
- Substitution happens at server startup
