import { useEffect } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { LinkPlugin } from '@lexical/react/LexicalLinkPlugin';
import { MarkdownShortcutPlugin } from '@lexical/react/LexicalMarkdownShortcutPlugin';
import { TRANSFORMERS } from '@lexical/markdown';
import {
    INSERT_ORDERED_LIST_COMMAND,
    INSERT_UNORDERED_LIST_COMMAND,
    REMOVE_LIST_COMMAND,
} from '@lexical/list';
import {
    $createParagraphNode,
    $getRoot,
    $getSelection,
    $isRangeSelection,
    FORMAT_TEXT_COMMAND,
    REDO_COMMAND,
    UNDO_COMMAND,
} from 'lexical';

// Toolbar component for formatting controls
export const ToolbarPlugin = () => {
    const [editor] = useLexicalComposerContext();

    const formatBold = () => {
        editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold');
    };

    const formatItalic = () => {
        editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic');
    };

    const formatCode = () => {
        editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'code');
    };

    const insertBulletList = () => {
        editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
    };

    const insertNumberedList = () => {
        editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
    };

    const undo = () => {
        editor.dispatchCommand(UNDO_COMMAND, undefined);
    };

    const redo = () => {
        editor.dispatchCommand(REDO_COMMAND, undefined);
    };

    return (
        <div className="flex items-center gap-1 p-2 border-b border-slate-700 bg-slate-800 rounded-t-md flex-wrap">
            <button
                onClick={undo}
                className="px-3 py-1.5 text-sm bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition"
                title="Undo (Ctrl+Z)"
                type="button"
            >
                ↶ Undo
            </button>
            <button
                onClick={redo}
                className="px-3 py-1.5 text-sm bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition"
                title="Redo (Ctrl+Y)"
                type="button"
            >
                ↷ Redo
            </button>
            <div className="w-px h-6 bg-slate-600 mx-1" />
            <button
                onClick={formatBold}
                className="px-3 py-1.5 text-sm font-bold bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition"
                title="Bold (Ctrl+B)"
                type="button"
            >
                B
            </button>
            <button
                onClick={formatItalic}
                className="px-3 py-1.5 text-sm italic bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition"
                title="Italic (Ctrl+I)"
                type="button"
            >
                I
            </button>
            <button
                onClick={formatCode}
                className="px-3 py-1.5 text-sm font-mono bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition"
                title="Code (Ctrl+E)"
                type="button"
            >
                &lt;/&gt;
            </button>
            <div className="w-px h-6 bg-slate-600 mx-1" />
            <button
                onClick={insertBulletList}
                className="px-3 py-1.5 text-sm bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition"
                title="Bullet List"
                type="button"
            >
                • List
            </button>
            <button
                onClick={insertNumberedList}
                className="px-3 py-1.5 text-sm bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition"
                title="Numbered List"
                type="button"
            >
                1. List
            </button>
        </div>
    );
};

// Export all plugins as a single component for easy inclusion
export const LexicalPluginsBundle = () => {
    return (
        <>
            <ListPlugin />
            <LinkPlugin />
            <MarkdownShortcutPlugin transformers={TRANSFORMERS} />
        </>
    );
};

// Plugin to set initial content from markdown
export const InitialContentPlugin = ({ markdown }: { markdown: string }) => {
    const [editor] = useLexicalComposerContext();

    useEffect(() => {
        if (!markdown) return;

        // Only set initial content once on mount
        const removeUpdateListener = editor.registerUpdateListener(({ editorState }) => {
            const isEmpty = editorState.read(() => {
                const root = $getRoot();
                return root.getChildrenSize() === 0;
            });

            if (isEmpty) {
                editor.update(() => {
                    // Import markdown content into the editor
                    import('@lexical/markdown').then(({ $convertFromMarkdownString, TRANSFORMERS }) => {
                        editor.update(() => {
                            $convertFromMarkdownString(markdown, TRANSFORMERS);
                        });
                    });
                });
            }
        });

        // Initial import
        editor.update(() => {
            import('@lexical/markdown').then(({ $convertFromMarkdownString, TRANSFORMERS }) => {
                editor.update(() => {
                    $convertFromMarkdownString(markdown, TRANSFORMERS);
                });
            });
        });

        return () => {
            removeUpdateListener();
        };
    }, []); // Empty deps - only run on mount

    return null;
};
