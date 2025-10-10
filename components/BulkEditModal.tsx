import React, { useState } from 'react';
import type { Workflow, ArticlePropertiesUpdate, PromotionData } from '../types';
import LoadingSpinner from './LoadingSpinner';

const CloseIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
);

interface BulkEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (updates: ArticlePropertiesUpdate) => void;
  selectedItemCount: number;
  workflow: Workflow | null;
  isApplying: boolean;
}

const BulkEditModal: React.FC<BulkEditModalProps> = ({ 
    isOpen, 
    onClose, 
    onApply, 
    selectedItemCount, 
    workflow,
    isApplying
}) => {
  const [updates, setUpdates] = useState<ArticlePropertiesUpdate>({});
  const [isConfirming, setIsConfirming] = useState(false);
  
  if (!isOpen) {
    return null;
  }
  
  const handleModalContentClick = (e: React.MouseEvent) => e.stopPropagation();

  const handleApplyClick = () => {
    // Only proceed to confirmation if there are actual changes
    if (Object.keys(updates).length > 0) {
      setIsConfirming(true);
    }
  };

  const handleConfirm = () => {
    onApply(updates);
    // Let the parent component handle closing the modal after the operation.
    // Resetting state here might be premature if the operation fails.
  };

  const handleClose = () => {
    setUpdates({});
    setIsConfirming(false);
    onClose();
  };

  const renderConfirmation = () => (
    <div>
        <h3 className="text-xl font-bold text-slate-100 mb-2">Confirm Bulk Changes</h3>
        <p className="text-slate-400 mb-4">
            You are about to apply the following updates to <strong>{selectedItemCount} items</strong>. This action cannot be undone.
        </p>
        <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4 space-y-2 text-sm">
            {Object.entries(updates).map(([key, value]) => (
                <div key={key} className="flex justify-between items-center">
                    <span className="text-slate-400 capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                    <span className="font-semibold text-cyan-400">{value || 'N/A'}</span>
                </div>
            ))}
        </div>
        <div className="mt-6 flex justify-end space-x-3">
            <button
                onClick={() => setIsConfirming(false)}
                className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-md transition-colors"
                disabled={isApplying}
            >
                Back to Edit
            </button>
            <button
                onClick={handleConfirm}
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition-colors w-40 flex justify-center"
                disabled={isApplying}
            >
                {isApplying ? <LoadingSpinner /> : 'Confirm & Update'}
            </button>
        </div>
    </div>
  );

  const renderForm = () => {
    const priorityOptions: Array<PromotionData['priority']> = ['Urgent', 'High', 'Medium', 'Low'];

    return (
        <div>
            <h3 className="text-xl font-bold text-slate-100 mb-2">Bulk Edit Metadata</h3>
            <p className="text-slate-400 mb-6">
                Apply changes to all <strong>{selectedItemCount} selected items</strong>. Leave fields blank to keep existing values unchanged.
            </p>
            <div className="space-y-4">
                {workflow === 'publishing' && (
                    <>
                        <div>
                            <label htmlFor="bulk-focus-area" className="block text-sm font-medium text-slate-400 mb-1">Focus Area</label>
                            <input
                                id="bulk-focus-area"
                                type="text"
                                value={updates.focusArea || ''}
                                onChange={(e) => setUpdates(prev => ({ ...prev, focusArea: e.target.value }))}
                                className="w-full bg-slate-900 border border-slate-700 rounded-md p-3 text-slate-300 focus:ring-2 focus:ring-cyan-500"
                                placeholder="e.g., Frontend Development"
                            />
                        </div>
                        <div>
                            <label htmlFor="bulk-content-type" className="block text-sm font-medium text-slate-400 mb-1">Content Type</label>
                            <input
                                id="bulk-content-type"
                                type="text"
                                value={updates.contentType || ''}
                                onChange={(e) => setUpdates(prev => ({ ...prev, contentType: e.target.value }))}
                                className="w-full bg-slate-900 border border-slate-700 rounded-md p-3 text-slate-300 focus:ring-2 focus:ring-cyan-500"
                                placeholder="e.g., Blog Post, Tutorial"
                            />
                        </div>
                    </>
                )}
                {(workflow === 'idea_editing' || workflow === 'promotion') && (
                    <div>
                        <label htmlFor="bulk-priority" className="block text-sm font-medium text-slate-400 mb-1">Priority</label>
                        <select
                            id="bulk-priority"
                            value={updates.priority || ''}
                            onChange={(e) => setUpdates(prev => ({ ...prev, priority: e.target.value }))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-md p-3 text-slate-300 focus:ring-2 focus:ring-cyan-500"
                        >
                            <option value="">-- No Change --</option>
                            {priorityOptions.map(p => p && <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>
                )}
            </div>
             <div className="mt-6 flex justify-end">
                <button
                    type="button"
                    onClick={handleApplyClick}
                    disabled={Object.keys(updates).length === 0}
                    className="bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition-colors"
                >
                    Apply Changes
                </button>
            </div>
        </div>
    );
  };

  return (
    <div 
        className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50"
        onClick={handleClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bulk-edit-title"
    >
      <div 
        className="bg-slate-800 rounded-lg shadow-2xl p-8 border border-slate-700 w-full max-w-lg relative"
        onClick={handleModalContentClick}
      >
        <button 
            onClick={handleClose} 
            className="absolute top-4 right-4 text-slate-500 hover:text-slate-300 transition-colors"
            aria-label="Close bulk edit modal"
        >
          <CloseIcon className="w-6 h-6" />
        </button>
        {isConfirming ? renderConfirmation() : renderForm()}
      </div>
    </div>
  );
};

export default BulkEditModal;
