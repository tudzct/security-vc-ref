import { connectSessionAccessAdapter } from './api/sessionAccess';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

const root = document.getElementById('root');

if (!root) {
  throw new Error('Application root element was not found');
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

const disconnectSessionAccess = connectSessionAccessAdapter();
if (import.meta.hot) import.meta.hot.dispose(disconnectSessionAccess);
