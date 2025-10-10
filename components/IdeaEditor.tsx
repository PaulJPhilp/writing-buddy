import React, { useState, useRef } from 'react';
import type { LexicalEditor as LexicalEditorType } from 'lexical';
import LoadingSpinner from './LoadingSpinner';
import LexicalEditor from './LexicalEditor';
import AIChatPanel from './AIChatPanel';
import { useAIChat } from '../utils/useAIChat';
import { getEditorContext } from '../utils/editorContext';

interface IdeaEditorProps {
    title: string;
    originalText: string;
    onSave: (newContent: string) => void;
    isSaving: boolean;
    error?: string | null;
}

const IdeaEditor: React.FC<IdeaEditorProps> = ({ title, originalText, onSave, isSaving, error }) => {
    const [text, setText] = useState(originalText);
    const editorRef = useRef<LexicalEditorType | null>(null);

    // Get OpenAI API key from localStorage (from config)
    const config = JSON.parse(localStorage.getItem('notionConfig') || '{}');
    const openAIKey = config.openaiApiKey || '';

    // Initialize AI chat with editor context
    const chat = useAIChat({
        apiKey: openAIKey,
        getContext: () => getEditorContext(editorRef.current),
        onFinish: (message) => {
            console.log('AI response:', message.content);
        }
    });

    return (
        <div className="space-y-3">
            {/* Side-by-side layout: Editor | Chat */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-3">
                {/* Left panel: Editor */}
                <div className="bg-slate-800 rounded-lg shadow-lg p-4 flex flex-col">
                    {error && (
                        <div className="bg-red-900/50 border border-red-700 text-red-300 p-3 rounded-lg mb-4">
                            <p className="font-bold text-red-200">Error</p>
                            <p className="text-sm mt-1">{error}</p>
                        </div>
                    )}

                    <LexicalEditor
                        initialContent={text}
                        onChange={setText}
                        placeholder="Flesh out your idea here..."
                        disabled={isSaving}
                        editorRef={editorRef}
                    />
                    <div className="mt-3 flex justify-end">
                        <button
                            onClick={() => onSave(text)}
                            disabled={isSaving}
                            className="px-6 py-2 rounded-md bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold transition duration-200 flex items-center gap-2"
                        >
                            {isSaving ? <LoadingSpinner /> : 'Save changes'}
                        </button>
                    </div>
                </div>

                {/* Right panel: AI Chat */}
                <AIChatPanel
                    messages={chat.messages}
                    input={chat.input}
                    onInputChange={chat.handleInputChange}
                    onSubmit={chat.handleSubmit}
                    isLoading={chat.isLoading}
                    error={chat.error}
                    disabled={isSaving || !openAIKey}
                />
            </div>

            {/* Warning if no OpenAI key */}
            {!openAIKey && (
                <div className="bg-yellow-900/50 border border-yellow-700 text-yellow-300 p-3 rounded-lg">
                    <p className="font-bold text-yellow-200">AI Co-pilot Disabled</p>
                    <p className="text-sm mt-1">
                        Add your OpenAI API key in the settings menu to enable the AI co-pilot.
                    </p>
                </div>
            )}
        </div>
    );
};

export default IdeaEditor;
