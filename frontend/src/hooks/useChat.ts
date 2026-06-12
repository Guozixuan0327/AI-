import { useState, useCallback } from 'react';
import { useChatStore } from '../store/chatStore';
import { sendChatMessage } from '../services/api';
import type { ChatMessage } from '../types/chat.types';

interface UseChatReturn {
  sendMessage: (content: string, imageData?: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

export function useChat(): UseChatReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { addMessage, updateMessageStatus, getConversationHistory } = useChatStore();

  const sendMessage = useCallback(
    async (content: string, imageData?: string) => {
      if (!content.trim() && !imageData) {
        return;
      }

      setIsLoading(true);
      setError(null);

      // Create user message
      const userMessage: Omit<ChatMessage, 'id' | 'timestamp'> = {
        type: 'user',
        content: content || '[Image]',
        status: 'sending',
        attachments: imageData
          ? [{ type: 'image' as const, data: imageData }]
          : undefined,
        metadata: {
          frameCaptured: !!imageData,
        },
      };

      // Add user message to store
      addMessage(userMessage);

      try {
        // Get conversation history for context
        const conversationHistory = getConversationHistory();

        // Send to backend API
        const response = await sendChatMessage({
          message: content,
          image: imageData,
          conversationHistory: conversationHistory.slice(-5), // Last 5 messages for context
        });

        // Update user message status
        updateMessageStatus(userMessage.id, 'sent');

        // Add assistant response
        const assistantMessage: Omit<ChatMessage, 'id' | 'timestamp'> = {
          type: 'assistant',
          content: response.message,
          status: 'sent',
          metadata: {
            processingTime: response.processingTime,
          },
        };

        addMessage(assistantMessage);
      } catch (err) {
        console.error('Failed to send message:', err);
        setError(err instanceof Error ? err.message : 'Failed to send message');
        updateMessageStatus(userMessage.id, 'error');

        // Add error message
        addMessage({
          type: 'system',
          content: `Error: ${err instanceof Error ? err.message : 'Unknown error occurred'}`,
          status: 'sent',
        });
      } finally {
        setIsLoading(false);
      }
    },
    [addMessage, updateMessageStatus, getConversationHistory]
  );

  return {
    sendMessage,
    isLoading,
    error,
  };
}
