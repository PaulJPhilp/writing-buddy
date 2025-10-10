import React, { useEffect } from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import LexicalErrorBoundary from '@lexical/react/LexicalErrorBoundary';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { HeadingNode, QuoteNode } from '@lexical/rich-text';
import { ListNode, ListItemNode } from '@lexical/list';
import { CodeNode, CodeHighlightNode } from '@lexical/code';
import { LinkNode, AutoLinkNode } from '@lexical/link';
import { EditorState, LexicalEditor as LexicalEditorType } from 'lexical';
import { $convertToMarkdownString, TRANSFORMERS } from '@lexical/markdown';
import { ToolbarPlugin, LexicalPluginsBundle, InitialContentPlugin } from './LexicalPlugins';

interface LexicalEditorProps {
    initialContent?: string;
    onChange: (content: string) => void;
    disabled?: boolean;
    placeholder?: string;
    editorRef?: React.MutableRefObject<LexicalEditorType | null>;
}

// Plugin to expose editor instance via ref
const EditorRefPlugin = ({ editorRef }: { editorRef?: React.MutableRefObject<LexicalEditorType | null> }) => {
    const [editor] = useLexicalComposerContext();

    useEffect(() => {
        if (editorRef) {
            editorRef.current = editor;
        }
        return () => {
            if (editorRef) {
                editorRef.current = null;
            }
        };
    }, [editor, editorRef]);

    return null;
};

const theme = {
    paragraph: 'mb-2 text-slate-300',
    heading: {
        h1: 'text-3xl font-bold mb-4 text-slate-100',
        h2: 'text-2xl font-bold mb-3 text-slate-100',
        h3: 'text-xl font-bold mb-2 text-slate-200',
    },
    list: {
        ul: 'list-disc ml-6 mb-2 text-slate-300',
        ol: 'list-decimal ml-6 mb-2 text-slate-300',
        listitem: 'mb-1',
    },
    link: 'text-cyan-400 hover:text-cyan-300 underline cursor-pointer',
    code: 'bg-slate-900 border border-slate-700 rounded px-1 py-0.5 font-mono text-sm text-cyan-300',
    codeHighlight: {
        atrule: 'text-purple-400',
        attr: 'text-cyan-400',
        boolean: 'text-orange-400',
        builtin: 'text-purple-400',
        cdata: 'text-slate-500',
        char: 'text-green-400',
        class: 'text-yellow-400',
        'class-name': 'text-yellow-400',
        comment: 'text-slate-500 italic',
        constant: 'text-orange-400',
        deleted: 'text-red-400',
        doctype: 'text-slate-500',
        entity: 'text-orange-400',
        function: 'text-blue-400',
        important: 'text-red-400',
        inserted: 'text-green-400',
        keyword: 'text-purple-400',
        namespace: 'text-yellow-400',
        number: 'text-orange-400',
        operator: 'text-slate-300',
        prolog: 'text-slate-500',
        property: 'text-cyan-400',
        punctuation: 'text-slate-400',
        regex: 'text-orange-400',
        selector: 'text-green-400',
        string: 'text-green-400',
        symbol: 'text-orange-400',
        tag: 'text-red-400',
        url: 'text-cyan-400',
        variable: 'text-cyan-400',
    },
    quote: 'border-l-4 border-cyan-500 pl-4 italic text-slate-400 my-4',
};

const LexicalEditor: React.FC<LexicalEditorProps> = ({
    initialContent = '',
    onChange,
    disabled = false,
    placeholder = 'Start writing...',
    editorRef,
}) => {
    const initialConfig = {
        namespace: 'WritingBuddyEditor',
        theme,
        onError: (error: Error) => {
            console.error('Lexical error:', error);
        },
        nodes: [
            HeadingNode,
            QuoteNode,
            ListNode,
            ListItemNode,
            CodeNode,
            CodeHighlightNode,
            LinkNode,
            AutoLinkNode,
        ],
        editable: !disabled,
    };

    const handleChange = (editorState: EditorState) => {
        editorState.read(() => {
            // Convert editor state to markdown for Notion compatibility
            const markdown = $convertToMarkdownString(TRANSFORMERS);
            onChange(markdown);
        });
    };

    return (
        <LexicalComposer initialConfig={initialConfig}>
            <div className="relative flex-grow w-full flex flex-col bg-slate-900 rounded-md shadow-inner focus-within:ring-2 focus-within:ring-cyan-500 transition duration-200">
                <ToolbarPlugin />
                <div className="relative flex-grow overflow-auto">
                    <RichTextPlugin
                        contentEditable={
                            <ContentEditable
                                className="min-h-full w-full p-4 text-slate-300 focus:outline-none leading-relaxed"
                                aria-placeholder={placeholder}
                            />
                        }
                        placeholder={
                            <div className="absolute top-4 left-4 text-slate-500 pointer-events-none select-none">
                                {placeholder}
                            </div>
                        }
                        ErrorBoundary={LexicalErrorBoundary}
                    />
                </div>
                <HistoryPlugin />
                <OnChangePlugin onChange={handleChange} />
                <LexicalPluginsBundle />
                <InitialContentPlugin markdown={initialContent} />
                <EditorRefPlugin editorRef={editorRef} />
            </div>
        </LexicalComposer>
    );
};

export default LexicalEditor;
