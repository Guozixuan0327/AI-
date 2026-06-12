export interface ChatRequest {
  message: string;
  image?: string; // base64 encoded image
  conversationHistory?: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
}

export interface ChatResponse {
  message: string;
  processingTime?: number;
  tokenUsage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
}
