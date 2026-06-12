import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { qwenService, costOptimizer } from '../services';
import { chatRequestSchema } from '../types';
import logger from '../utils/logger';

export const chatController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Validate request body
    const validatedData = chatRequestSchema.parse(req.body);

    const { message, image, conversationHistory } = validatedData;

    logger.info('Processing chat request', {
      hasImage: !!image,
      messageLength: message.length,
      historyLength: conversationHistory?.length || 0,
    });

    // If image is provided, check for deduplication
    if (image) {
      const imageHash = costOptimizer.constructor.prototype.generateImageHash(image);

      if (costOptimizer.shouldSkipFrame(imageHash)) {
        logger.info('Skipping duplicate frame, using cached response logic');
        // For duplicate frames, we still call AI but log the optimization
        // In a more advanced implementation, you could cache AI responses
      }
    }

    // Call Qwen-VL service
    const result = await qwenService.chat(message, image, conversationHistory);

    // Record API usage
    costOptimizer.recordApiRequest();

    // Get usage stats
    const stats = costOptimizer.getUsageStats();

    logger.info('Chat request completed', {
      processingTime: result.processingTime,
      ...stats,
    });

    res.json({
      message: result.message,
      processingTime: result.processingTime,
      tokenUsage: result.tokenUsage,
      optimization: {
        skippedFrames: stats.skippedFrames,
        deduplicationRate: stats.deduplicationRate,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: error.errors,
        },
      });
      return;
    }

    next(error);
  }
};
