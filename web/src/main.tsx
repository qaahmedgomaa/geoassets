import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/dga/index.css';
import './styles/base.css';
import { App } from './app/App';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
