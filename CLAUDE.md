# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Writing Buddy is an AI-powered suite of tools for writers that integrates with Notion via a proxy server (effect-notion). It provides an AP Style copyeditor, readability analyzer, and workflow management for editorial processes.

**Key Stack:**
- Frontend: React 19, TypeScript, Vite, Tailwind CSS
- AI: Google Gemini API (via @google/generative-ai)
- Backend Integration: Notion API via effect-notion proxy server
- Runtime: Bun (development), Node.js (compatible)

## Common Commands

### Development
```bash
# Install dependencies
bun install

# Start dev server (runs on port 3000)
bun run dev

# Build for production
bun run build

# Preview production build
bun run preview
```

### Health Check
```bash
# Basic health check of the proxy server
bun run health-check

# Detailed health check with verbose output
bun run health-check:detailed
```

## Architecture

### Application Flow

1. **Workflow Selection** (`App.tsx` view: `workflow_selection`)
   - User selects from three workflows: `publishing`, `idea_editing`, or `promotion`
   - Selection stored in localStorage and determines subsequent behavior

2. **Item List View** (`App.tsx` view: `list`)
   - Fetches items from Notion via proxy based on workflow
   - Items filtered by status (e.g., "In Review" for publishing)
   - Supports bulk selection and batch property updates

3. **Editor View** (`App.tsx` view: `editor`)
   - Different panels based on workflow:
     - **Publishing**: Multi-stage process (AP Style → Readability → Editor-in-Chief)
     - **Idea Editing**: Simple text editor to flesh out ideas
     - **Promotion**: Form to add metadata and promote idea to article

### Key Services

**`services/notionService.ts`**: Handles all Notion proxy communication
- `listItems()` - Fetch items with filters
- `getArticle()` - Retrieve full article with content and metadata
- `updateArticle()` - Update properties and/or content
- `createArticle()` - Create new article (used in promotion workflow)
- `checkServerHealth()` - Verify proxy server connectivity

**`services/geminiService.ts`**: AI-powered text processing
- `copyeditText()` - AP Style copyediting with tracked changes
- `adjustReadingGrade()` - Adjust text to target reading level
- `editorInChiefReview()` - Final editorial review
- `calculateReadingGrade()` - Analyze text reading level
- API key and model configurable via UI settings

**`services/apiEndpoints.ts`**: Centralized API endpoint definitions
- All endpoints follow `/api/articles/*` pattern
- Uses source-based routing (not direct database IDs)

### Configuration System

User configuration (`ConnectionConfig` type) stored in localStorage:
- `proxyUrl`: effect-notion server URL (default: http://localhost:3000)
- `articlesSourceAlias`: Notion database alias for articles (default: 'blog')
- `ideasSourceAlias`: Notion database alias for ideas (default: 'ideas')
- `geminiApiKey`: Google Gemini API key
- `geminiModel`: Model name (default: 'gemini-1.5-pro-latest')

Configuration managed through `ConfigMenu` component, auto-saves to localStorage.

### State Management

All state managed in `App.tsx` using React hooks:
- **View state**: Controls which screen is shown (workflow_selection, list, editor)
- **Workflow state**: Tracks current workflow and stage (for publishing: ap_style, readability, editor_in_chief)
- **Editor state**: Original text, tracked changes, final text, metadata
- **Server state**: Connection status, loading states, errors

State flows unidirectionally from parent to child components via props.

### Publishing Workflow Stages

The publishing workflow is a three-stage process where text flows between stages:

1. **AP Style** (`EditorPanel`):
   - Input: `originalText`
   - Process: `copyeditText()` via Gemini
   - Output: `trackedChanges[]` + `finalText`

2. **Readability** (`ReadabilityPanel`):
   - Input: `textForReadability` (from previous `finalText`)
   - Process: `adjustReadingGrade()` via Gemini
   - Output: `trackedChanges[]` + `finalText`
   - Auto-calculates reading grade using `calculateReadingGrade()`

3. **Editor-in-Chief** (`EditorInChiefPanel`):
   - Input: `textForEIC` (from previous `finalText`)
   - Process: `editorInChiefReview()` via Gemini
   - Output: `trackedChanges[]` + `finalText`
   - Final text + metadata sent to Notion with status "Approved"

Each stage's output becomes the next stage's input, maintaining editorial history.

### Component Architecture

Components follow a clear separation of concerns:

- **Layout Components**: `Header`, `WorkflowSelector`
- **Configuration**: `ConfigMenu`, `BulkEditModal`
- **Workflow Panels**: `EditorPanel`, `ReadabilityPanel`, `EditorInChiefPanel`, `IdeaEditor`, `PromotionPanel`
- **Results Display**: `ResultsPanel`, `ChangeTable`, `DiffView`, `FinalText`
- **Selection**: `ItemSelector`, `ArticleSelector`
- **UI Utilities**: `LoadingSpinner`, `ReadingAgeDisplay`

All components use TypeScript with strict typing from `types.ts`.

### Error Handling

- Network errors caught and displayed via `error` state
- `getErrorMessage()` utility extracts user-friendly messages
- Server health monitored on mount and config changes
- Timeout handling in `fetchWithTimeout()` (60s default, 5s for health)

## Important Patterns

### Notion Proxy Integration

This app does NOT communicate directly with Notion. All Notion operations go through the effect-notion proxy server:

```typescript
// ❌ NEVER do this
import { Client } from '@notionhq/client';

// ✅ ALWAYS use the proxy
import { listItems, getArticle, updateArticle } from './services/notionService';
```

The proxy handles authentication, schema mapping, and field transformations.

### Tracked Changes Pattern

Editorial changes are tracked and can be toggled:

```typescript
interface TrackedChange {
  id: number;
  originalPhrase: string;
  suggestedChange: string;
  reason: string;
  status: 'accepted' | 'rejected';
}
```

Changes update `finalText` bidirectionally when toggled in the UI.

### URL Sanitization

The `sanitizeProxyUrl()` function handles common user input errors:
- Adds protocol (http:// for localhost, https:// for others)
- Normalizes malformed protocols (http:/, http::, etc.)
- Removes trailing slashes

Always use this before making requests.

### LocalStorage Usage

- Configuration: `localStorage.getItem('notionConfig')`
- Workflow persistence: `localStorage.getItem('selectedWorkflow')`
- Metadata autosave: `localStorage.setItem('autosave-metadata-${itemId}', ...)`

Remember to handle parse errors and provide defaults.

## Common Development Tasks

### Adding a New Workflow Stage

1. Add stage to `PublishingWorkflowStage` type in `App.tsx`
2. Create new panel component (e.g., `components/NewStagePanel.tsx`)
3. Add Gemini service function if needed (e.g., `services/geminiService.ts`)
4. Update `renderEditorContent()` switch statement
5. Add transition handlers (`handleProceedToNewStage`)

### Adding a New Notion Field

1. Update relevant type in `types.ts` (e.g., `ArticleMetadata`)
2. Update form fields in corresponding panel component
3. No changes needed in `notionService.ts` - proxy handles field mapping

### Modifying API Endpoints

1. Update `services/apiEndpoints.ts` with new endpoint
2. Add corresponding function in `notionService.ts`
3. Ensure proper error handling with `handleApiError()`

## Environment Variables

The app expects `GEMINI_API_KEY` or `VITE_GEMINI_API_KEY` in `.env`:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

Vite exposes this via `import.meta.env.VITE_GEMINI_API_KEY`.

Users can override this via the UI config menu (stored in localStorage).

## TypeScript Configuration

- Uses `bundler` module resolution
- Supports `.ts` file extensions in imports
- Path alias: `@/*` maps to project root
- JSX: `react-jsx` (React 19)
- `noEmit: true` - Vite handles compilation
