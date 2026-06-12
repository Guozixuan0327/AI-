import React from 'react';
import { AppLayout } from './components/Layout/AppLayout';
import { CameraView } from './components/CameraView/CameraView';
import { ChatInterface } from './components/ChatInterface/ChatInterface';
import { MediaControls } from './components/Controls/MediaControls';
import { useChatStore } from './store/chatStore';
import styles from './App.module.css';

function App() {
  const { clearHistory } = useChatStore();

  return (
    <AppLayout>
      <div className={styles.content}>
        <div className={styles.leftPanel}>
          <div className={styles.cameraSection}>
            <CameraView />
          </div>
          <div className={styles.controlsSection}>
            <MediaControls onClearHistory={clearHistory} />
          </div>
        </div>
        <div className={styles.rightPanel}>
          <ChatInterface />
        </div>
      </div>
    </AppLayout>
  );
}

export default App;
