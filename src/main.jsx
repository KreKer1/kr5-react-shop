import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import '@fontsource-variable/manrope';
import './styles.css';
import { ShopProvider } from './state/ShopContext';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter useTransitions={false}>
      <ShopProvider><App /></ShopProvider>
    </HashRouter>
  </StrictMode>
);
