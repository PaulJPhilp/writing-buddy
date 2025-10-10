import React from 'react';
import type { Workflow } from '../types';

const GearIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.24-.438.613-.438.995s.145.755.438.995l1.003.827c.481.398.668 1.04.26 1.431l-1.296 2.247a1.125 1.125 0 0 1-1.37.49l-1.217-.456c-.355-.133-.75-.072-1.075.124a6.57 6.57 0 0 1-.22.127c-.332.183-.582.495-.645.87l-.213 1.281c-.09.543-.56.94-1.11.94h-2.593c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.063-.374-.313-.686-.645-.87a6.52 6.52 0 0 1-.22-.127c-.324-.196-.72-.257-1.075-.124l-1.217.456a1.125 1.125 0 0 1-1.37-.49l-1.296-2.247a1.125 1.125 0 0 1 .26-1.431l1.003-.827c.293-.24.438-.613.438.995s-.145-.755-.438-.995l-1.003-.827a1.125 1.125 0 0 1-.26-1.431l1.296-2.247a1.125 1.125 0 0 1 1.37-.49l1.217.456c.355.133.75.072 1.075-.124.073-.044.146-.087.22-.127.332-.183.582-.495.645-.87l.213-1.281Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
);

const BackIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3" />
    </svg>
);


interface HeaderProps {
    onOpenConfigMenu: () => void;
    workflow: Workflow | null;
    serverStatus: 'checking' | 'online' | 'offline';
    onBack?: () => void;
    backButtonText?: string;
    currentItemTitle?: string;
}

const getWorkflowTitle = (workflow: Workflow | null): string => {
    if (!workflow) return 'AI-Powered Assistant';
    switch (workflow) {
        case 'publishing':
            return 'Publishing Workflow';
        case 'idea_editing':
            return 'Idea Editing Workflow';
        case 'promotion':
            return 'Promote Idea Workflow';
        default:
            return 'AP Style Copyeditor';
    }
}

const Header: React.FC<HeaderProps> = ({ 
    onOpenConfigMenu, 
    workflow, 
    serverStatus,
    onBack,
    backButtonText,
    currentItemTitle 
}) => {
  const getStatusIndicator = () => {
    switch (serverStatus) {
      case 'online':
        return {
          color: 'bg-green-500',
          title: 'Proxy server connection is healthy.',
          pulse: false,
        };
      case 'offline':
        return {
          color: 'bg-red-500',
          title: 'Cannot connect to proxy server. Check URL and server status.',
          pulse: false,
        };
      case 'checking':
      default:
        return {
          color: 'bg-yellow-500',
          title: 'Checking proxy server connection...',
          pulse: true,
        };
    }
  };

  const statusIndicator = getStatusIndicator();

  return (
    <header className="bg-slate-800 shadow-md">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-baseline space-x-4">
            <h1 className="text-2xl font-bold text-cyan-400">
              Notion AI Tools
            </h1>
            <span className="text-lg text-slate-400">
              {getWorkflowTitle(workflow)}
            </span>
          </div>
          <div className="flex items-center space-x-4">
               <div
                title={statusIndicator.title}
                className="flex items-center space-x-2 p-2 rounded-md bg-slate-700/50"
              >
                <span
                  className={`w-3 h-3 rounded-full ${statusIndicator.color} ${
                    statusIndicator.pulse ? 'animate-pulse' : ''
                  }`}
                ></span>
                 <span className="text-sm text-slate-400 capitalize hidden sm:inline">{serverStatus}</span>
              </div>
              <button
                  onClick={onOpenConfigMenu}
                  className="p-2 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-colors"
                  aria-label="Open settings menu"
              >
                  <GearIcon className="w-6 h-6" />
              </button>
          </div>
        </div>
        {onBack && (
          <div className="mt-3 flex items-center space-x-4">
            <button
              onClick={onBack}
              className="flex items-center space-x-2 text-slate-300 hover:text-cyan-400 transition-colors"
              aria-label={backButtonText || 'Go back'}
            >
              <BackIcon className="w-5 h-5" />
              <span className="font-semibold">{backButtonText || 'Back'}</span>
            </button>
            {currentItemTitle && (
              <>
                <span className="text-slate-600">|</span>
                <span className="text-slate-400">Editing Idea</span>
                <span className="text-slate-600">|</span>
                <span className="text-cyan-400 font-medium">{currentItemTitle}</span>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;