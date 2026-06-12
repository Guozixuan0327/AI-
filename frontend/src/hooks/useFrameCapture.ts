import { useState, useCallback, useRef, useEffect } from 'react';
import type { FrameCaptureOptions, CapturedFrame } from '../types/media.types';
import { DEFAULT_FRAME_CAPTURE_OPTIONS } from '../constants/config';
import { compressImageFromCanvas, calculatePixelDifference, generateImageHash, isLowQualityImage } from '../utils';

interface UseFrameCaptureReturn {
  capturedFrame: CapturedFrame | null;
  isCapturing: boolean;
  captureFrame: () => Promise<void>;
  setOptions: (options: Partial<FrameCaptureOptions>) => void;
  lastCaptureTime: number | null;
}

export function useFrameCapture(
  videoRef: React.RefObject<HTMLVideoElement>,
  initialOptions?: Partial<FrameCaptureOptions>
): UseFrameCaptureReturn {
  const [capturedFrame, setCapturedFrame] = useState<CapturedFrame | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [lastCaptureTime, setLastCaptureTime] = useState<number | null>(null);

  const optionsRef = useRef<FrameCaptureOptions>({
    ...DEFAULT_FRAME_CAPTURE_OPTIONS,
    ...initialOptions,
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastImageDataRef = useRef<ImageData | null>(null);
  const lastHashRef = useRef<string | null>(null);

  const setOptions = useCallback((newOptions: Partial<FrameCaptureOptions>) => {
    optionsRef.current = {
      ...optionsRef.current,
      ...newOptions,
    };

    // Restart interval if auto-capture is enabled
    if (intervalRef.current) {
      stopAutoCapture();
      startAutoCapture();
    }
  }, []);

  const captureFrame = useCallback(async (): Promise<void> => {
    const video = videoRef.current;
    if (!video || !video.srcObject) {
      console.warn('No video stream available');
      return;
    }

    setIsCapturing(true);

    try {
      const { maxWidth, maxHeight, jpegQuality, enableMotionDetection, motionThreshold } =
        optionsRef.current;

      // Create canvas for frame extraction
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('Failed to get canvas context');
      }

      // Set canvas dimensions to video dimensions
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw current video frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Motion detection (if enabled)
      if (enableMotionDetection && lastImageDataRef.current) {
        const currentImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const changePercent = calculatePixelDifference(lastImageDataRef.current, currentImageData);

        // Skip capture if change is below threshold
        if (changePercent < motionThreshold) {
          console.log(`Skipping capture: motion ${changePercent.toFixed(2)} < threshold ${motionThreshold}`);
          setIsCapturing(false);
          return;
        }

        lastImageDataRef.current = currentImageData;
      } else {
        // Store first frame for future comparison
        lastImageDataRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
      }

      // Check image quality
      if (isLowQualityImage(canvas)) {
        console.log('Skipping capture: low quality image (too dark)');
        setIsCapturing(false);
        return;
      }

      // Compress and resize image
      const imageData = await compressImageFromCanvas(canvas, maxWidth, maxHeight, jpegQuality);

      // Generate hash for deduplication
      const currentHash = generateImageHash(imageData);

      // Skip if identical to last frame
      if (currentHash === lastHashRef.current) {
        console.log('Skipping capture: duplicate frame');
        setIsCapturing(false);
        return;
      }

      lastHashRef.current = currentHash;

      // Update captured frame state
      setCapturedFrame({
        imageData,
        timestamp: Date.now(),
        width: canvas.width,
        height: canvas.height,
      });

      setLastCaptureTime(Date.now());
    } catch (error) {
      console.error('Failed to capture frame:', error);
    } finally {
      setIsCapturing(false);
    }
  }, [videoRef]);

  const startAutoCapture = useCallback(() => {
    const interval = optionsRef.current.sampleInterval;

    if (interval > 0) {
      intervalRef.current = setInterval(captureFrame, interval);
      console.log(`Auto-capture started: every ${interval}ms`);
    }
  }, [captureFrame]);

  const stopAutoCapture = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      console.log('Auto-capture stopped');
    }
  }, []);

  // Start/stop auto-capture based on options
  useEffect(() => {
    if (optionsRef.current.sampleInterval > 0 && videoRef.current?.srcObject) {
      startAutoCapture();
    }

    return () => {
      stopAutoCapture();
    };
  }, [videoRef, startAutoCapture, stopAutoCapture]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAutoCapture();
    };
  }, [stopAutoCapture]);

  return {
    capturedFrame,
    isCapturing,
    captureFrame,
    setOptions,
    lastCaptureTime,
  };
}
