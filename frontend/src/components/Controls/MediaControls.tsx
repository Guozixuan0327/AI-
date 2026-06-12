import React from 'react';
import { useSettingsStore } from '../../store/settingsStore';
import styles from './Controls.module.css';

interface MediaControlsProps {
  onClearHistory?: () => void;
}

export const MediaControls: React.FC<MediaControlsProps> = ({ onClearHistory }) => {
  const {
    frameCaptureInterval,
    imageQuality,
    enableMotionDetection,
    motionSensitivity,
    autoCaptureEnabled,
    updateSettings,
  } = useSettingsStore();

  return (
    <div className={styles.controlsContainer}>
      <h3>Settings</h3>

      <div className={styles.controlGroup}>
        <label>Capture Interval</label>
        <select
          value={frameCaptureInterval}
          onChange={(e) => updateSettings({ frameCaptureInterval: Number(e.target.value) })}
          className={styles.select}
        >
          <option value={0}>Manual Only</option>
          <option value={1000}>1 second</option>
          <option value={3000}>3 seconds</option>
          <option value={5000}>5 seconds</option>
          <option value={10000}>10 seconds</option>
          <option value={30000}>30 seconds</option>
        </select>
      </div>

      <div className={styles.controlGroup}>
        <label>Image Quality</label>
        <select
          value={imageQuality}
          onChange={(e) => updateSettings({ imageQuality: e.target.value as any })}
          className={styles.select}
        >
          <option value="low">Low (Faster)</option>
          <option value="medium">Medium (Balanced)</option>
          <option value="high">High (Better Quality)</option>
        </select>
      </div>

      <div className={styles.controlGroup}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={enableMotionDetection}
            onChange={(e) => updateSettings({ enableMotionDetection: e.target.checked })}
          />
          <span>Enable Motion Detection</span>
        </label>
        <p className={styles.hint}>Only capture when scene changes</p>
      </div>

      {enableMotionDetection && (
        <div className={styles.controlGroup}>
          <label>Motion Sensitivity</label>
          <input
            type="range"
            min="0.05"
            max="0.5"
            step="0.05"
            value={motionSensitivity}
            onChange={(e) => updateSettings({ motionSensitivity: Number(e.target.value) })}
            className={styles.slider}
          />
          <div className={styles.sliderLabels}>
            <span>Low</span>
            <span>High</span>
          </div>
        </div>
      )}

      <div className={styles.controlGroup}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={autoCaptureEnabled}
            onChange={(e) => updateSettings({ autoCaptureEnabled: e.target.checked })}
          />
          <span>Auto Capture</span>
        </label>
      </div>

      {onClearHistory && (
        <button onClick={onClearHistory} className={styles.dangerButton}>
          Clear Conversation History
        </button>
      )}
    </div>
  );
};
