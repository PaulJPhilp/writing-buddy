import React, { useState } from 'react';
import type { ConnectionConfig } from '../types';

const CloseIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
);

const CheckIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
);

const SaveIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
);

interface ConfigMenuProps {
  isOpen: boolean;
  onClose: () => void;
  config: ConnectionConfig;
  onConfigChange: (field: keyof ConnectionConfig, value: string) => void;
  onSaveConfig: () => boolean;
}

const ConfigMenu: React.FC<ConfigMenuProps> = ({ isOpen, onClose, config, onConfigChange, onSaveConfig }) => {
  const [isSaved, setIsSaved] = useState(false);

  if (!isOpen) {
    return null;
  }

  const handleSaveClick = () => {
    const success = onSaveConfig();
    if (success) {
      setIsSaved(true);
      setTimeout(() => {
        setIsSaved(false);
        onClose(); // Close modal after successful save
      }, 1500);
    }
  };
  
  // Prevent clicks inside the modal from closing it
  const handleModalContentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div 
        className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300 ease-in-out"
        onClick={onClose} // Close on overlay click
        aria-modal="true"
        role="dialog"
    >
      <div
        className="bg-slate-800 rounded-lg shadow-2xl p-4 border border-slate-700 w-full max-w-md relative"
        onClick={handleModalContentClick}
      >
        <button
            onClick={onClose}
            className="absolute top-2 right-2 text-slate-500 hover:text-slate-300 transition-colors"
            aria-label="Close settings menu"
        >
          <CloseIcon className="w-5 h-5" />
        </button>

        <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-bold text-slate-100">
                Settings
            </h2>
            <span className="text-xs font-medium text-slate-400 bg-slate-700 px-1.5 py-0.5 rounded-full">
                Browser
            </span>
        </div>

        <div className="space-y-2.5">
            <div>
              <label htmlFor="proxyUrl" className="block text-xs font-medium text-slate-400 mb-0.5">Proxy URL</label>
              <input
                  id="proxyUrl"
                  type="text"
                  value={config.proxyUrl}
                  onChange={(e) => onConfigChange('proxyUrl', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md p-1.5 text-sm text-slate-300 focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200"
                  placeholder="https://your-proxy.vercel.app"
                  aria-label="Proxy Server URL"
              />
            </div>
            <div>
              <label htmlFor="articlesSourceAlias" className="block text-xs font-medium text-slate-400 mb-0.5">Articles Alias</label>
              <input
                  id="articlesSourceAlias"
                  type="text"
                  value={config.articlesSourceAlias}
                  onChange={(e) => onConfigChange('articlesSourceAlias', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md p-1.5 text-sm text-slate-300 focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200"
                  placeholder="e.g., blog"
                  aria-label="Articles Source Alias"
              />
            </div>
            <div>
              <label htmlFor="ideasSourceAlias" className="block text-xs font-medium text-slate-400 mb-0.5">Ideas Alias</label>
              <input
                  id="ideasSourceAlias"
                  type="text"
                  value={config.ideasSourceAlias}
                  onChange={(e) => onConfigChange('ideasSourceAlias', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md p-1.5 text-sm text-slate-300 focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200"
                  placeholder="e.g., ideas"
                  aria-label="Ideas Source Alias"
              />
            </div>
            <div className="border-t border-slate-700 my-2"></div>
            <div>
              <label htmlFor="geminiApiKey" className="block text-xs font-medium text-slate-400 mb-0.5">Gemini API Key</label>
              <input
                  id="geminiApiKey"
                  type="password"
                  value={config.geminiApiKey}
                  onChange={(e) => onConfigChange('geminiApiKey', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md p-1.5 text-sm text-slate-300 focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200"
                  placeholder="Optional"
                  aria-label="Gemini API Key"
              />
            </div>
            <div>
              <label htmlFor="geminiModel" className="block text-xs font-medium text-slate-400 mb-0.5">Gemini Model</label>
              <input
                  id="geminiModel"
                  type="text"
                  value={config.geminiModel}
                  onChange={(e) => onConfigChange('geminiModel', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md p-1.5 text-sm text-slate-300 focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200"
                  placeholder="gemini-1.5-pro-latest"
                  aria-label="Gemini Model"
              />
            </div>
            <div className="border-t border-slate-700 my-2"></div>
            <div>
              <label htmlFor="openaiApiKey" className="block text-xs font-medium text-slate-400 mb-0.5">OpenAI API Key</label>
              <input
                  id="openaiApiKey"
                  type="password"
                  value={config.openaiApiKey}
                  onChange={(e) => onConfigChange('openaiApiKey', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md p-1.5 text-sm text-slate-300 focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200"
                  placeholder="For AI Co-pilot"
                  aria-label="OpenAI API Key"
              />
            </div>
            <div className="pt-2">
                <button
                    type="button"
                    onClick={handleSaveClick}
                    disabled={isSaved}
                    className={`w-full flex justify-center items-center font-semibold text-sm py-2 px-3 rounded-md transition-all duration-300 ease-in-out ${
                        isSaved
                        ? 'bg-green-600 text-white cursor-default'
                        : 'bg-cyan-600 hover:bg-cyan-700 text-white'
                    }`}
                >
                    {isSaved ? <CheckIcon className="w-4 h-4 mr-1.5" /> : <SaveIcon className="w-4 h-4 mr-1.5" />}
                    <span>{isSaved ? 'Saved!' : 'Save & Close'}</span>
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ConfigMenu;
