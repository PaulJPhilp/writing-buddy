import React, { useState, useEffect, useRef } from 'react';
import type { ArticleMetadata } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface PublishingPanelProps {
  articleId: string;
  metadata: ArticleMetadata;
  onMetadataChange: (field: keyof ArticleMetadata, value: string) => void;
  onPublish: () => void;
  isSubmitting: boolean;
  error: string | null;
}

const PublishIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 8.25H7.5a2.25 2.25 0 0 0-2.25 2.25v9a2.25 2.25 0 0 0 2.25 2.25h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25H15m0-3-3-3m0 0-3 3m3-3v11.25" />
    </svg>
);

const PublishingPanel: React.FC<PublishingPanelProps> = ({
  articleId,
  metadata,
  onMetadataChange,
  onPublish,
  isSubmitting,
  error,
}) => {
  const [slugError, setSlugError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const isInitialMount = useRef(true);

  // Effect to load metadata from localStorage when the component mounts or articleId changes
  useEffect(() => {
    const storageKey = `autosave-metadata-${articleId}`;
    const savedData = localStorage.getItem(storageKey);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData) as Partial<ArticleMetadata>;
        // Update parent state with cached values if they exist
        if (parsed.slug && parsed.slug !== metadata.slug) onMetadataChange('slug', parsed.slug);
        if (parsed.description && parsed.description !== metadata.description) onMetadataChange('description', parsed.description);
        if (parsed.focusArea && parsed.focusArea !== metadata.focusArea) onMetadataChange('focusArea', parsed.focusArea);
      } catch (e) {
        console.error("Failed to parse autosaved metadata:", e);
      }
    }
  }, [articleId]);

  // Effect to auto-save metadata to localStorage on change (debounced)
  useEffect(() => {
    // Skip saving on the initial render when props are first passed down
    if (isInitialMount.current) {
        isInitialMount.current = false;
        return;
    }

    setSaveStatus('saving');
    const timer = setTimeout(() => {
        const storageKey = `autosave-metadata-${articleId}`;
        const dataToSave = {
            slug: metadata.slug,
            description: metadata.description,
            focusArea: metadata.focusArea,
        };
        localStorage.setItem(storageKey, JSON.stringify(dataToSave));
        setSaveStatus('saved');
        const resetTimer = setTimeout(() => setSaveStatus('idle'), 2000);
        // This cleanup is for the reset timer, not strictly necessary but good practice
        return () => clearTimeout(resetTimer);
    }, 1000); // Debounce for 1 second

    // Cleanup function to clear the main save timer
    return () => {
        clearTimeout(timer);
    };
}, [metadata, articleId]);


  useEffect(() => {
    const slug = metadata.slug;
    if (slug.startsWith('-') || slug.endsWith('-')) {
      setSlugError('Slug cannot start or end with a hyphen.');
    } else {
      setSlugError(null);
    }
  }, [metadata.slug]);

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Sanitize in real-time: lowercase, and only allow alphanumeric characters and hyphens.
    const sanitizedValue = e.target.value
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '');
    onMetadataChange('slug', sanitizedValue);
  };

  const isFormInvalid = 
    !metadata.slug || 
    !metadata.description || 
    !metadata.focusArea || 
    !!slugError;

  return (
    <div className="border-t border-slate-700 pt-6 space-y-4">
      <h3 className="text-lg font-semibold text-slate-200">Step 4: Publish to Notion</h3>
      <p className="text-slate-400 text-sm">
        Review and confirm the article's metadata below. Once published, the article's status will be updated to 'Approved' and the content will be overwritten.
      </p>

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
                <label htmlFor="publish-slug" className="block text-sm font-medium text-slate-400 mb-1">Slug</label>
                <input
                    id="publish-slug"
                    type="text"
                    value={metadata.slug}
                    onChange={handleSlugChange}
                    className={`w-full bg-slate-900 border rounded-md p-3 text-slate-300 focus:ring-2 focus:border-cyan-500 transition duration-200 ${
                        slugError ? 'border-red-500 ring-red-500/50' : 'border-slate-700 focus:ring-cyan-500'
                    }`}
                    placeholder="e.g., my-awesome-article"
                    aria-invalid={!!slugError}
                    aria-describedby="slug-error"
                />
                {slugError && <p id="slug-error" className="text-sm text-red-400 mt-1">{slugError}</p>}
            </div>
             <div>
                <label htmlFor="publish-focus-area" className="block text-sm font-medium text-slate-400 mb-1">Focus Area</label>
                <input
                    id="publish-focus-area"
                    type="text"
                    value={metadata.focusArea}
                    onChange={(e) => onMetadataChange('focusArea', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md p-3 text-slate-300 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200"
                    placeholder="e.g., Frontend Development"
                />
            </div>
        </div>

        <div>
            <label htmlFor="publish-description" className="block text-sm font-medium text-slate-400 mb-1">Description</label>
            <textarea
                id="publish-description"
                rows={3}
                value={metadata.description}
                onChange={(e) => onMetadataChange('description', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md p-3 text-slate-300 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200 resize-y"
                placeholder="A brief summary for SEO and social media."
            />
        </div>

      </div>
      
      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-sm">
            <p className="font-bold mb-1">Publishing Failed</p>
            <p>{error}</p>
        </div>
      )}

      <div className="flex justify-between items-center mt-2">
        <div className="text-sm text-slate-500 h-5">
            {saveStatus === 'saving' && <span className="italic">Saving...</span>}
            {saveStatus === 'saved' && <span className="text-green-400">✓ All changes saved</span>}
        </div>
        <button
            onClick={onPublish}
            disabled={isSubmitting || isFormInvalid}
            className="w-1/2 flex justify-center items-center bg-green-600 hover:bg-green-700 disabled:bg-slate-600 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out"
            aria-label={isFormInvalid ? 'Please fill out all metadata fields correctly' : 'Publish Article'}
        >
            {isSubmitting ? <LoadingSpinner /> : <PublishIcon className="w-5 h-5 mr-2" />}
            {isSubmitting ? 'Publishing...' : 'Publish Article'}
        </button>
      </div>
    </div>
  );
};

export default PublishingPanel;