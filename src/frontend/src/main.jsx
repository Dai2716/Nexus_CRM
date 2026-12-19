import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { AuthProvider } from './auth/AuthContext.jsx';
import { LanguageProvider } from './i18n.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <LanguageProvider><AuthProvider><App /></AuthProvider></LanguageProvider>,
);
