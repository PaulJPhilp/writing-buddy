
import React from 'react';
import type { Workflow } from '../types';

interface WorkflowSelectorProps {
  onSelectWorkflow: (workflow: Workflow) => void;
}

const PublishIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
    </svg>
);

const LightBulbIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.913 2.625a5.25 5.25 0 0 1 4.174 0 .75.75 0 0 0 .584-1.123 6.75 6.75 0 0 0-5.342 0 .75.75 0 0 0 .584 1.123ZM12.75 9h.008v.008h-.008V9Zm-.75.75h.008v.008h-.008v-.008Zm.75 2.25h.008v.008h-.008v-.008Zm-.75 2.25h.008v.008h-.008V15Zm-3.375-3h.008v.008h-.008v-.008ZM12 15.75a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0v-2.25a.75.75 0 0 1 .75-.75Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.043 4.291a9 9 0 0 1 5.914 0M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM12 21v-1.5c0-1.492.713-2.822 1.841-3.665a5.24 5.24 0 0 0 3.829-1.95.75.75 0 0 0-.82-1.223 3.74 3.74 0 0 1-2.99 1.417c-1.521 0-2.833-.923-3.414-2.235a.75.75 0 0 0-1.214-.239 5.24 5.24 0 0 0-3.829 1.95.75.75 0 0 0 .82 1.223 3.74 3.74 0 0 1 2.99-1.417 4.51 4.51 0 0 1 3.414 2.235c-1.128.843-1.841 2.173-1.841 3.665V21Z" />
    </svg>
);

const PromoteIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 19.5v-15m0 0l-6.75 6.75M12 4.5l6.75 6.75" />
    </svg>
);


const WorkflowSelector: React.FC<WorkflowSelectorProps> = ({ onSelectWorkflow }) => {
  return (
    <div className="max-w-2xl mx-auto bg-slate-800 rounded-lg shadow-lg p-8 text-center">
      <h2 className="text-3xl font-bold text-slate-100 mb-4">Select a Workflow</h2>
      <p className="text-slate-400 mb-8">
        Choose a tool to begin processing your content from Notion.
      </p>
      
      <div className="grid grid-cols-1 gap-6">
        <button
          onClick={() => onSelectWorkflow('idea_editing')}
          className="group bg-slate-900/50 hover:bg-slate-700/50 border border-slate-700 hover:border-cyan-500 rounded-lg p-6 text-left transition-all duration-300 ease-in-out transform hover:-translate-y-1"
        >
          <div className="flex items-center">
            <div className="bg-yellow-900/50 text-yellow-400 rounded-lg p-3 mr-4">
                <LightBulbIcon className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-slate-100 group-hover:text-cyan-400 transition-colors">
                Ideas
              </h3>
              <p className="text-slate-400 mt-1">
                Flesh out new ideas, then mark them as 'Ready' for promotion or 'Rejected'.
              </p>
            </div>
          </div>
        </button>

        <button
          onClick={() => onSelectWorkflow('promotion')}
          className="group bg-slate-900/50 hover:bg-slate-700/50 border border-slate-700 hover:border-cyan-500 rounded-lg p-6 text-left transition-all duration-300 ease-in-out transform hover:-translate-y-1"
        >
          <div className="flex items-center">
            <div className="bg-green-900/50 text-green-400 rounded-lg p-3 mr-4">
                <PromoteIcon className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-slate-100 group-hover:text-cyan-400 transition-colors">
                Develop
              </h3>
              <p className="text-slate-400 mt-1">
                Select an idea with a 'Ready' status and promote it to a new article.
              </p>
            </div>
          </div>
        </button>

        <button
          onClick={() => onSelectWorkflow('publishing')}
          className="group bg-slate-900/50 hover:bg-slate-700/50 border border-slate-700 hover:border-cyan-500 rounded-lg p-6 text-left transition-all duration-300 ease-in-out transform hover:-translate-y-1"
        >
          <div className="flex items-center">
            <div className="bg-cyan-900/50 text-cyan-400 rounded-lg p-3 mr-4">
                <PublishIcon className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-slate-100 group-hover:text-cyan-400 transition-colors">
                Publish
              </h3>
              <p className="text-slate-400 mt-1">
                Take an article from 'In Review' to 'Approved' with a full editorial and metadata review.
              </p>
            </div>
          </div>
        </button>

        <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-6 text-left opacity-50 cursor-not-allowed">
            <h3 className="text-xl font-semibold text-slate-500">
                More Workflows Coming Soon...
            </h3>
        </div>
      </div>
    </div>
  );
};

export default WorkflowSelector;
