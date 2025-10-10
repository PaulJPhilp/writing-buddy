
import React from 'react';
import LoadingSpinner from './LoadingSpinner';

interface EditorPanelProps {
  text: string;
  setText: (text: string) => void;
  onEdit: () => void;
  isLoading: boolean;
  targetAudience: string;
  setTargetAudience: (value: string) => void;
  goal: string;
  setGoal: (value: string) => void;
}

const EditorPanel: React.FC<EditorPanelProps> = ({ 
  text, 
  setText, 
  onEdit, 
  isLoading, 
  targetAudience, 
  setTargetAudience, 
  goal, 
  setGoal 
}) => {
  return (
    <div className="bg-slate-800 rounded-lg shadow-lg p-6 flex flex-col h-[75vh]">
      <h2 className="text-xl font-semibold text-slate-200 mb-4">Step 1: AP Style Edit</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label htmlFor="target-audience" className="block text-sm font-medium text-slate-400 mb-1">Target Audience</label>
          <input
            id="target-audience"
            type="text"
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            disabled={isLoading}
            className="w-full bg-slate-900 border border-slate-700 rounded-md p-3 text-slate-300 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200"
            placeholder="e.g., Senior Software Engineers"
          />
        </div>
        <div>
          <label htmlFor="goal" className="block text-sm font-medium text-slate-400 mb-1">Goal</label>
          <input
            id="goal"
            type="text"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            disabled={isLoading}
            className="w-full bg-slate-900 border border-slate-700 rounded-md p-3 text-slate-300 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200"
            placeholder="e.g., To announce a new feature"
          />
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="flex-grow w-full bg-slate-900 border border-slate-700 rounded-md p-4 text-slate-300 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200 resize-none leading-relaxed"
        placeholder="Paste your article here..."
      />
      <button
        onClick={onEdit}
        disabled={isLoading || !text.trim()}
        className="mt-4 w-full flex justify-center items-center bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-cyan-500"
      >
        {isLoading ? <LoadingSpinner /> : 'Apply AP Style Edits'}
      </button>
    </div>
  );
};

export default EditorPanel;
