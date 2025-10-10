import React, { useState } from 'react';
import type { PromotionData } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface PromotionPanelProps {
  title: string;
  data: PromotionData;
  onDataChange: (field: keyof PromotionData, value: string) => void;
  onPromote: () => void;
  isPromoting: boolean;
  error: string | null;
}

const PromoteIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 19.5v-15m0 0l-6.75 6.75M12 4.5l6.75 6.75" />
    </svg>
);

const PromotionPanel: React.FC<PromotionPanelProps> = ({
  title,
  data,
  onDataChange,
  onPromote,
  isPromoting,
  error,
}) => {
  const [touched, setTouched] = useState<{ quoteBlock?: boolean; jtbd?: boolean; priority?: boolean; }>({});
  
  const handleBlur = (field: keyof PromotionData) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const isFormInvalid = !data.quoteBlock || !data.jtbd || !data.priority;
  const priorityOptions: Array<PromotionData['priority']> = ['Urgent', 'High', 'Medium', 'Low'];

  const quoteBlockError = touched.quoteBlock && !data.quoteBlock.trim();
  const jtbdError = touched.jtbd && !data.jtbd.trim();
  const priorityError = touched.priority && !data.priority;

  return (
    <div className="bg-slate-800 rounded-lg shadow-lg p-6 flex flex-col h-[75vh]">
        <div className="mb-4">
             <h2 className="text-xl font-semibold text-slate-200 mb-1">Promote Idea to Article</h2>
             <p className="text-lg text-cyan-400">{title}</p>
        </div>
      
        <p className="text-slate-400 text-sm mb-4">
            To promote this idea, please provide the following details. This will create a new item in your Articles database.
        </p>

        <div className="space-y-4 flex-grow overflow-y-auto pr-2">
            <div>
                <label htmlFor="promote-quote" className="block text-sm font-medium text-slate-400 mb-1">Quote Block</label>
                <textarea
                    id="promote-quote"
                    rows={3}
                    value={data.quoteBlock}
                    onChange={(e) => onDataChange('quoteBlock', e.target.value)}
                    onBlur={() => handleBlur('quoteBlock')}
                    className={`w-full bg-slate-900 border rounded-md p-3 text-slate-300 focus:ring-2 focus:border-cyan-500 transition duration-200 resize-y ${
                        quoteBlockError ? 'border-red-500 ring-red-500/50' : 'border-slate-700 focus:ring-cyan-500'
                    }`}
                    placeholder="A compelling quote or summary for the article."
                    disabled={isPromoting}
                    aria-invalid={!!quoteBlockError}
                    aria-describedby="quote-error"
                />
                {quoteBlockError && <p id="quote-error" className="text-sm text-red-400 mt-1">This field cannot be empty.</p>}
            </div>
            <div>
                <label htmlFor="promote-jtbd" className="block text-sm font-medium text-slate-400 mb-1">JTBD (Jobs To Be Done)</label>
                <textarea
                    id="promote-jtbd"
                    rows={3}
                    value={data.jtbd}
                    onChange={(e) => onDataChange('jtbd', e.target.value)}
                    onBlur={() => handleBlur('jtbd')}
                    className={`w-full bg-slate-900 border rounded-md p-3 text-slate-300 focus:ring-2 focus:border-cyan-500 transition duration-200 resize-y ${
                        jtbdError ? 'border-red-500 ring-red-500/50' : 'border-slate-700 focus:ring-cyan-500'
                    }`}
                    placeholder="What job is the user hiring this article to do?"
                    disabled={isPromoting}
                    aria-invalid={!!jtbdError}
                    aria-describedby="jtbd-error"
                />
                {jtbdError && <p id="jtbd-error" className="text-sm text-red-400 mt-1">This field cannot be empty.</p>}
            </div>
             <div>
                <label htmlFor="promote-priority" className="block text-sm font-medium text-slate-400 mb-1">Priority</label>
                <select
                    id="promote-priority"
                    value={data.priority}
                    onChange={(e) => onDataChange('priority', e.target.value)}
                    onBlur={() => handleBlur('priority')}
                    className={`w-full bg-slate-900 border rounded-md p-3 text-slate-300 focus:ring-2 focus:border-cyan-500 transition duration-200 ${
                        priorityError ? 'border-red-500 ring-red-500/50' : 'border-slate-700 focus:ring-cyan-500'
                    }`}
                    disabled={isPromoting}
                    aria-invalid={!!priorityError}
                    aria-describedby="priority-error"
                >
                    <option value="" disabled>Select a priority...</option>
                    {priorityOptions.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                </select>
                {priorityError && <p id="priority-error" className="text-sm text-red-400 mt-1">Please select a priority.</p>}
            </div>
        </div>
      
        {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-sm mt-4">
                <p className="font-bold mb-1">Promotion Failed</p>
                <p>{error}</p>
            </div>
        )}

        <div className="mt-4 pt-4 border-t border-slate-700">
            <button
                onClick={onPromote}
                disabled={isPromoting || isFormInvalid}
                className="w-full flex justify-center items-center bg-green-600 hover:bg-green-700 disabled:bg-slate-600 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out"
                aria-label={isFormInvalid ? 'Please fill out all fields' : 'Promote Idea'}
            >
                {isPromoting ? <LoadingSpinner /> : <PromoteIcon className="w-5 h-5 mr-2" />}
                {isPromoting ? 'Promoting...' : 'Promote to Article'}
            </button>
        </div>
    </div>
  );
};

export default PromotionPanel;