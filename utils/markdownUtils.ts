import { $getRoot, $insertNodes } from 'lexical';
import { $convertFromMarkdownString, $convertToMarkdownString, TRANSFORMERS } from '@lexical/markdown';

/**
 * Converts markdown text to Lexical editor state
 */
export const importMarkdown = (editor: any, markdown: string) => {
    editor.update(() => {
        $convertFromMarkdownString(markdown, TRANSFORMERS);
    });
};

/**
 * Exports Lexical editor state to markdown text
 */
export const exportMarkdown = (editor: any): Promise<string> => {
    return new Promise((resolve) => {
        editor.getEditorState().read(() => {
            const markdown = $convertToMarkdownString(TRANSFORMERS);
            resolve(markdown);
        });
    });
};
