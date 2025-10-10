
import React from 'react';
import LoadingSpinner from './LoadingSpinner';

interface EditorInChiefPanelProps {
  text: string;
  targetAudience: string;
  goal: string;
  onReview: () => void;
  isLoading: boolean;
}

const EditorInChiefPanel: React.FC<EditorInChiefPanelProps> = ({ 
    text, 
    targetAudience, 
    goal, 
    onReview, 
    isLoading 
}) => {
  return (
    <div className="bg-slate-800 rounded-lg shadow-lg p-6 flex flex-col h-[75vh]">
      <h2 className="text-xl font-semibold text-slate-200 mb-4">Step 3: Editor-in-Chief Review</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">
                Target Audience
            </label>
            <div className="w-full bg-slate-900 border border-slate-700 rounded-md p-3 text-slate-300 font-semibold">
              {targetAudience || <span className="text-slate-500 italic">Not specified</span>}
            </div>
        </div>
        <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">
                Goal
            </label>
            <div className="w-full bg-slate-900 border border-slate-700 rounded-md p-3 text-slate-300 font-semibold">
              {goal || <span className="text-slate-500 italic">Not specified</span>}
            </div>
        </div>
      </div>

      <div className="flex-grow w-full bg-slate-900 border border-slate-700 rounded-md p-4 text-slate-300 overflow-y-auto mb-4">
        <h3 className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">Text to Review</h3>
        <pre className="whitespace-pre-wrap font-sans">{text}</pre>
      </div>
      
      <button
        onClick={onReview}
        disabled={isLoading || !text.trim()}
        className="w-full flex justify-center items-center bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-cyan-500"
      >
        {isLoading ? <LoadingSpinner /> : 'Run Editor-in-Chief Review'}
      </button>
    </div>
  );
};

export default EditorInChiefPanel;
