import React from 'react';
import type { TrackedChange, ArticleMetadata } from '../types';
import LoadingSpinner from './LoadingSpinner';
import ChangeTable from './ChangeTable';
import FinalText from './FinalText';
import PublishingPanel from './PublishingPanel';

interface ResultsPanelProps {
  isLoading: boolean;
  error: string | null;
  changes: TrackedChange[] | null;
  finalText: string | null;
  originalTextForCounts: string;
  onToggleChange: (id: number, newStatus: 'accepted' | 'rejected') => void;
  isSubmitting: boolean;
  workflowStage: 'ap_style' | 'readability' | 'editor_in_chief';
  onProceedToReadability: () => void;
  onProceedToEIC: () => void;
  finalReadingGrade: string | null;
  isCalculatingGrade: boolean;
  // Publishing props
  articleId?: string;
  articleMetadata: ArticleMetadata | null;
  onMetadataChange: (field: keyof ArticleMetadata, value: string) => void;
  onPublishArticle: () => void;
  isFetchingMetadata: boolean;
}

const BookIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
    </svg>
);

const countWords = (text: string | null): number => {
    if (!text) return 0;
    return text.trim().split(/\s+/).filter(Boolean).length;
};

const countChars = (text: string | null): number => {
    if (!text) return 0;
    return text.length;
};

const getDelta = (original: number, final: number) => {
    const delta = final - original;
    if (delta === 0) return null;
    const sign = delta > 0 ? '+' : '';
    const color = delta > 0 ? 'text-green-400' : 'text-red-400';
    return <span className={`text-xs ml-1 ${color}`}>({sign}{delta})</span>;
};

const ResultsPanel: React.FC<ResultsPanelProps> = ({ 
    isLoading, 
    error, 
    changes, 
    finalText,
    originalTextForCounts,
    onToggleChange, 
    isSubmitting,
    workflowStage,
    onProceedToReadability,
    onProceedToEIC,
    finalReadingGrade,
    isCalculatingGrade,
    articleId,
    articleMetadata,
    onMetadataChange,
    onPublishArticle,
    isFetchingMetadata,
}) => {
  const renderContent = () => {
    if (isLoading || isFetchingMetadata) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-slate-400">
          <LoadingSpinner />
          <p className="mt-4 text-lg">
            {isFetchingMetadata ? 'Fetching article data...' : 'AI is processing your text...'}
          </p>
          <p className="text-sm">This may take a moment.</p>
        </div>
      );
    }

    // Use a separate variable for publishing error to show it in the publishing panel
    const publishingError = workflowStage === 'editor_in_chief' ? error : null;
    const generalError = workflowStage !== 'editor_in_chief' ? error : null;

    if (generalError) {
      return (
        <div className="flex items-center justify-center h-full text-center">
          <div className="bg-red-900/50 border border-red-700 text-red-300 p-6 rounded-lg">
            <h3 className="font-bold text-lg mb-2">An Error Occurred</h3>
            <p className="text-sm">{generalError}</p>
          </div>
        </div>
      );
    }

    if (changes && finalText) {
      const originalWords = countWords(originalTextForCounts);
      const originalChars = countChars(originalTextForCounts);
      const finalWords = countWords(finalText);
      const finalChars = countChars(finalText);

      return (
        <div className="space-y-8">
          <ChangeTable changes={changes} onToggleChange={onToggleChange} />

          <div>
            <h3 className="text-xl font-semibold text-slate-200 mb-4">Text Statistics</h3>
            <div className="grid grid-cols-2 gap-4 bg-slate-700/50 rounded-lg p-4">
                <div className="text-center">
                    <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                        Word Count
                    </p>
                    <p className="text-2xl font-bold text-slate-100 mt-2">
                        {finalWords} {getDelta(originalWords, finalWords)}
                    </p>
                    <p className="text-xs text-slate-500">
                        Original: {originalWords}
                    </p>
                </div>
                <div className="text-center">
                    <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                        Character Count
                    </p>
                    <p className="text-2xl font-bold text-slate-100 mt-2">
                        {finalChars} {getDelta(originalChars, finalChars)}
                    </p>
                     <p className="text-xs text-slate-500">
                        Original: {originalChars}
                    </p>
                </div>
            </div>
          </div>

          {workflowStage === 'readability' && (
             <div>
                <h3 className="text-xl font-semibold text-slate-200 mb-4">Readability Result</h3>
                <div className="bg-slate-700/50 rounded-lg p-4 text-center">
                    <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                        Final Text Grade Level
                    </p>
                    <div className="flex items-center justify-center space-x-2 mt-2 h-8">
                        {isCalculatingGrade ? (
                            <LoadingSpinner />
                        ) : finalReadingGrade ? (
                            <>
                                <BookIcon className="w-6 h-6 text-cyan-400" />
                                <p className="text-2xl font-bold text-slate-100">{finalReadingGrade}</p>
                            </>
                        ) : (
                            <p className="text-slate-500 text-sm italic">Could not determine grade.</p>
                        )}
                    </div>
                </div>
            </div>
          )}

          <FinalText text={finalText} />
          
          {workflowStage === 'ap_style' && (
            <div className="border-t border-slate-700 pt-6">
                <h3 className="text-lg font-semibold text-slate-200 mb-4">Next Workflow Step</h3>
                <p className="text-slate-400 mb-4 text-sm">
                    Continue to the next step to adjust the reading grade level.
                </p>
                <button
                    onClick={onProceedToReadability}
                    className="w-full bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out"
                >
                    Adjust Readability
                </button>
            </div>
          )}
          {workflowStage === 'readability' && (
            <div className="border-t border-slate-700 pt-6">
                <h3 className="text-lg font-semibold text-slate-200 mb-4">Next Workflow Step</h3>
                <p className="text-slate-400 mb-4 text-sm">
                    Proceed to the final Editor-in-Chief review for a comprehensive quality check.
                </p>
                <button
                    onClick={onProceedToEIC}
                    className="w-full bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out"
                >
                    Editor-in-Chief Review
                </button>
            </div>
          )}
           {workflowStage === 'editor_in_chief' && articleMetadata && articleId && (
             <PublishingPanel
                articleId={articleId}
                metadata={articleMetadata}
                onMetadataChange={onMetadataChange}
                onPublish={onPublishArticle}
                isSubmitting={isSubmitting}
                error={publishingError}
             />
           )}
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center h-full text-center text-slate-500">
        <div>
          <h3 className="text-xl font-semibold">Ready for Analysis</h3>
          <p>Your results and a detailed breakdown of changes will appear here.</p>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-slate-800 rounded-lg shadow-lg p-6 h-[75vh] overflow-y-auto">
      {renderContent()}
    </div>
  );
};

export default ResultsPanel;