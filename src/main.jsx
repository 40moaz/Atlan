import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { LOGO_DATA_URI } from './logo.js';
import './styles.css';

// أيقونة المتصفح من نفس اللوجو المضمّن كنص، من غير ملف صورة منفصل.
const favicon = document.createElement('link');
favicon.rel = 'icon';
favicon.type = 'image/webp';
favicon.href = LOGO_DATA_URI;
document.head.appendChild(favicon);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
