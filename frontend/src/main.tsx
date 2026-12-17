import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

async function start() {
  const demo = import.meta.env.MODE === 'demo';
  const { default: App } = import.meta.env.MODE === 'demo'
    ? await import('./pages/Demo') : await import('./App');
  if (demo) document.documentElement.lang = 'ru';
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode><App /></React.StrictMode>
  );
}
void start();
