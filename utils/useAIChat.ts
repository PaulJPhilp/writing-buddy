import { useState, useCallback } from 'react';
import OpenAI from 'openai';

interface Message {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

interface UseChatOptions {
    apiKey?: string;
    onFinish?: (message: Message) => void;
    getContext?: () => { selection: string; document: string };
}

export const useAIChat = (options: UseChatOptions = {}) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        setInput(e.target.value);
    }, []);

    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();

        if (!input.trim() || isLoading) return;
        if (!options.apiKey) {
            setError('OpenAI API key not configured');
            return;
        }

        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);
        setError(null);

        try {
            const openai = new OpenAI({
                apiKey: options.apiKey,
                dangerouslyAllowBrowser: true // Only for development/demo purposes
            });

            // Get editor context if available
            const context = options.getContext?.() || { selection: '', document: '' };

            // Build messages with context
            const systemMessage: Message = {
                role: 'system',
                content: 'You are a helpful writing assistant. You help users improve their writing by providing suggestions, feedback, and answering questions. Be concise and constructive.'
            };

            const contextMessages: Message[] = [];
            if (context.selection) {
                contextMessages.push({
                    role: 'system',
                    content: `Current selection for context:\n\n${context.selection}`
                });
            } else if (context.document) {
                // Truncate document to avoid token limits
                const truncatedDoc = context.document.substring(0, 2000);
                contextMessages.push({
                    role: 'system',
                    content: `Full document for context (truncated if long):\n\n${truncatedDoc}`
                });
            }

            const allMessages = [
                systemMessage,
                ...messages,
                ...contextMessages,
                userMessage
            ];

            const response = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: allMessages.map(m => ({ role: m.role, content: m.content })),
                max_tokens: 800,
                temperature: 0.7,
                stream: false
            });

            const assistantMessage: Message = {
                role: 'assistant',
                content: response.choices[0]?.message?.content || 'No response'
            };

            setMessages(prev => [...prev, assistantMessage]);
            options.onFinish?.(assistantMessage);
        } catch (err) {
            console.error('Chat error:', err);
            setError(err instanceof Error ? err.message : 'Failed to get AI response');
        } finally {
            setIsLoading(false);
        }
    }, [input, isLoading, messages, options]);

    return {
        messages,
        input,
        handleInputChange,
        handleSubmit,
        isLoading,
        error,
        setMessages
    };
};
