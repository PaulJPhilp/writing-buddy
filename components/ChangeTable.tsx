import React, { useState } from 'react';
import type { TrackedChange } from '../types';
import DiffView from './DiffView';

const AcceptIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
);

const RejectIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
);

interface ChangeTableProps {
  changes: TrackedChange[];
  onToggleChange: (id: number, newStatus: 'accepted' | 'rejected') => void;
}

const ChangeTable: React.FC<ChangeTableProps> = ({ changes, onToggleChange }) => {
  const [showDeletions, setShowDeletions] = useState(true);

  if (changes.length === 0) {
    return (
        <div className="bg-slate-700/50 border border-slate-600 text-slate-300 p-4 rounded-lg text-center">
            <p className="font-semibold">No significant edits were required. The text aligns well with the requested style.</p>
        </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-slate-200">Editorial Changes</h3>
        <label htmlFor="show-deletions" className="flex items-center cursor-pointer">
          <span className="text-sm text-slate-400 mr-3">Show Deletions</span>
          <div className="relative">
            <input 
              type="checkbox" 
              id="show-deletions" 
              className="sr-only peer" 
              checked={showDeletions}
              onChange={() => setShowDeletions(!showDeletions)}
            />
            <div className="block bg-slate-600 w-14 h-8 rounded-full peer-checked:bg-cyan-600 transition-colors"></div>
            <div className="dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform peer-checked:transform peer-checked:translate-x-6"></div>
          </div>
        </label>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-700">
        <table className="w-full text-sm text-left text-slate-300">
          <thead className="text-xs text-cyan-300 uppercase bg-slate-700">
            <tr>
              <th scope="col" className="px-6 py-3 w-[60%]">
                Change
              </th>
              <th scope="col" className="px-6 py-3 w-[30%]">
                Reason
              </th>
              <th scope="col" className="px-6 py-3 w-[10%] text-center">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {changes.map((change) => (
              <tr 
                key={change.id} 
                className={`
                  bg-slate-800 border-b border-slate-700 hover:bg-slate-700/50 transition-all duration-200
                  ${change.status === 'rejected' ? 'opacity-50' : ''}
                `}
              >
                <td className="px-6 py-4 align-top">
                  <DiffView 
                    originalText={change.originalPhrase} 
                    suggestedText={change.suggestedChange} 
                    showDeleted={showDeletions}
                  />
                </td>
                <td className="px-6 py-4 text-slate-400 align-top">
                  {change.reason}
                </td>
                <td className="px-6 py-4 align-top">
                    <div className="flex justify-center items-center space-x-2">
                        <button
                            title="Accept Change"
                            onClick={() => onToggleChange(change.id, 'accepted')}
                            disabled={change.status === 'accepted'}
                            className="p-1.5 rounded-full transition-colors text-slate-400 disabled:text-green-500 disabled:cursor-not-allowed enabled:hover:bg-green-500/20 enabled:hover:text-green-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                        >
                            <AcceptIcon className="w-5 h-5" />
                        </button>
                         <button
                            title="Reject Change"
                            onClick={() => onToggleChange(change.id, 'rejected')}
                            disabled={change.status === 'rejected'}
                            className="p-1.5 rounded-full transition-colors text-slate-400 disabled:text-red-500 disabled:cursor-not-allowed enabled:hover:bg-red-500/20 enabled:hover:text-red-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                        >
                            <RejectIcon className="w-5 h-5" />
                        </button>
                    </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ChangeTable;