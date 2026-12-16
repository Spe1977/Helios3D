import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Preload in parallel. SolarSystemViewport handles import failures and renders the fallback.
void import('./engine/solarSystemScene').catch(() => undefined);

createRoot(document.getElementById('root')!).render(<App />);
