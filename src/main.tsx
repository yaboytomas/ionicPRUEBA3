import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './firebase/config'; // Initialize Firebase
import { DebugService } from './services/DebugService';

// Initialize debugging in development
if (import.meta.env.DEV) {
  DebugService.initialize();
  console.log('🔥 Firebase and Debug services initialized');
}

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);