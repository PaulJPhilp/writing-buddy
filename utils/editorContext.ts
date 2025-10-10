import type { LexicalEditor } from 'lexical';
import { $getRoot, $getSelection } from 'lexical';

export interface EditorContext {
    selection: string;
    document: string;
}

/**
 * Extracts the current selection and full document text from a Lexical editor instance
 * @param editor The Lexical editor instance
 * @returns Object containing selection text and full document text
 */
export const getEditorContext = (editor: LexicalEditor | null): EditorContext => {
    if (!editor) {
        return { selection: '', document: '' };
    }

    return editor.getEditorState().read(() => {
        const root = $getRoot();
        const selection = $getSelection();

        return {
            selection: selection?.getTextContent() || '',
            document: root.getTextContent()
        };
    });
};
