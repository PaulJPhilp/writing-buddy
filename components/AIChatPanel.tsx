import React, { useRef, useEffect } from 'react';
import LoadingSpinner from './LoadingSpinner';

interface Message {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

interface AIChatPanelProps {
    messages: Message[];
    input: string;
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onSubmit: (e: React.FormEvent) => void;
    isLoading: boolean;
    error?: string | null;
    disabled?: boolean;
}

const AIChatPanel: React.FC<AIChatPanelProps> = ({
    messages,
    input,
    onInputChange,
    onSubmit,
    isLoading,
    error,
    disabled = false,
}) => {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <aside className="bg-slate-800 rounded-lg shadow-lg p-6 flex flex-col h-[75vh]">
            <h3 className="text-xl font-semibold text-slate-200 mb-4">AI Co-pilot</h3>

            {/* Error display */}
            {error && (
                <div className="bg-red-900/50 border border-red-700 text-red-300 p-3 rounded-lg mb-4">
                    <p className="font-bold text-red-200">Error</p>
                    <p className="text-sm mt-1">{error}</p>
                </div>
            )}

            {/* Messages container */}
            <div className="flex-grow overflow-y-auto mb-4 space-y-3">
                {messages.length === 0 ? (
                    <div className="text-slate-400 text-center mt-8">
                        <p className="text-lg mb-2">👋 Hi! I'm your AI writing assistant.</p>
                        <p className="text-sm">Ask me anything about your writing, request suggestions, or get feedback.</p>
                    </div>
                ) : (
                    messages
                        .filter(m => m.role !== 'system') // Don't show system messages
                        .map((message, index) => (
                            <div
                                key={index}
                                className={`p-3 rounded-lg ${
                                    message.role === 'user'
                                        ? 'bg-slate-700 ml-4'
                                        : 'bg-slate-600 mr-4'
                                }`}
                            >
                                <div className="text-xs font-semibold text-slate-400 mb-1">
                                    {message.role === 'user' ? 'You' : 'Assistant'}
                                </div>
                                <div className="text-slate-200 whitespace-pre-wrap">
                                    {message.content}
                                </div>
                            </div>
                        ))
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Loading indicator */}
            {isLoading && (
                <div className="flex items-center justify-center text-slate-400 text-sm mb-2">
                    <LoadingSpinner />
                    <span className="ml-2">AI is thinking...</span>
                </div>
            )}

            {/* Input form */}
            <form onSubmit={onSubmit} className="flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={onInputChange}
                    placeholder="Ask me anything..."
                    disabled={disabled || isLoading}
                    className="flex-grow bg-slate-900 border border-slate-700 rounded-md px-4 py-2 text-slate-300 placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <button
                    type="submit"
                    disabled={disabled || isLoading || !input.trim()}
                    className="bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold px-6 py-2 rounded-md transition duration-300 ease-in-out flex items-center justify-center min-w-[80px]"
                >
                    {isLoading ? <LoadingSpinner /> : 'Send'}
                </button>
            </form>
        </aside>
    );
};

export default AIChatPanel;
