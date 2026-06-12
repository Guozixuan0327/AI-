import React, { useState, useRef } from 'react';
import { useChat } from '../../hooks/useChat';
import { useFrameCapture } from '../../hooks/useFrameCapture';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { useSettingsStore } from '../../store/settingsStore';
import styles from './ChatInterface.module.css';

export const ChatInput: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);

  const { sendMessage, isLoading } = useChat();
  const { capturedFrame, captureFrame, isCapturing } = useFrameCapture(videoRef);
  const {
    isListening,
    isSupported: speechSupported,
    transcript,
    interimTranscript,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  const { getFrameCaptureOptions } = useSettingsStore();

  // Update input when speech transcript changes
  React.useEffect(() => {
    if (transcript) {
      setInputText(transcript);
    }
  }, [transcript]);

  const handleSend = async () => {
    if (!inputText.trim() && !capturedFrame) return;

    await sendMessage(inputText, capturedFrame?.imageData);
    setInputText('');
    resetTranscript();
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleManualCapture = async () => {
    await captureFrame();
  };

  return (
    <div className={styles.inputContainer}>
      {capturedFrame && (
        <div className={styles.capturedPreview}>
          <img src={capturedFrame.imageData} alt="Captured" />
          <button
            onClick={() => {/* Clear captured frame */}}
            className={styles.clearCapture}
          >
            ×
          </button>
        </div>
      )}

      <div className={styles.inputWrapper}>
        <input
          type="text"
          value={inputText + interimTranscript}
          onChange={(e) => setInputText(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message or use voice..."
          disabled={isLoading}
          className={styles.textInput}
        />

        <div className={styles.actionButtons}>
          {speechSupported && (
            <button
              onClick={handleVoiceToggle}
              className={`${styles.iconButton} ${isListening ? styles.listening : ''}`}
              title={isListening ? 'Stop listening' : 'Start listening'}
            >
              🎤
            </button>
          )}

          <button
            onClick={handleManualCapture}
            className={styles.iconButton}
            disabled={isCapturing}
            title="Capture frame"
          >
            📸
          </button>

          <button
            onClick={handleSend}
            disabled={isLoading || (!inputText.trim() && !capturedFrame)}
            className={styles.sendButton}
          >
            {isLoading ? '...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
};
