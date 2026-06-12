import React from 'react';
import styles from './AppLayout.module.css';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <h1>AI Visual Chat Assistant</h1>
      </header>
      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
};
