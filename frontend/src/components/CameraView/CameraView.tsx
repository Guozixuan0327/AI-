import React, { useRef, useEffect } from 'react';
import { useCamera } from '../../hooks/useCamera';
import styles from './CameraView.module.css';

interface CameraViewProps {
  onStreamReady?: (stream: MediaStream) => void;
}

export const CameraView: React.FC<CameraViewProps> = ({ onStreamReady }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { stream, error, isPermissionGranted, devices, startCamera, stopCamera } = useCamera();

  // Attach stream to video element
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      onStreamReady?.(stream);
    }
  }, [stream, onStreamReady]);

  // Auto-start camera on mount
  useEffect(() => {
    startCamera().catch((err) => {
      console.error('Failed to auto-start camera:', err);
    });

    return () => {
      stopCamera();
    };
  }, []);

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorIcon}>📷</div>
        <h3>Camera Access Error</h3>
        <p>{error}</p>
        <button onClick={() => startCamera()} className={styles.retryButton}>
          Retry
        </button>
      </div>
    );
  }

  if (!isPermissionGranted) {
    return (
      <div className={styles.permissionContainer}>
        <div className={styles.permissionIcon}>📹</div>
        <h3>Camera Permission Required</h3>
        <p>Please allow camera access to enable visual conversation</p>
        <button onClick={() => startCamera()} className={styles.requestButton}>
          Enable Camera
        </button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={styles.video}
      />
      <div className={styles.overlay}>
        <div className={styles.statusIndicator}>
          <span className={styles.statusDot}></span>
          <span>Live</span>
        </div>
      </div>
    </div>
  );
};
