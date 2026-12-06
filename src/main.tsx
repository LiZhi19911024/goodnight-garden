import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { initApp } from './db';
import './styles.css';

const root = createRoot(document.getElementById('root')!);

initApp()
  .catch((err) => console.error('init failed', err))
  .finally(() => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  });
