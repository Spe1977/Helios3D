import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Start fetching the 3D engine chunk immediately in parallel without blocking React's first paint
void import('./engine/solarSystemScene');

// Load display/mono webfonts asynchronously after first paint so slow mobile networks never block rendering
const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap';

if (typeof document !== 'undefined' && !document.querySelector(`link[href="${GOOGLE_FONTS_URL}"]`)) {
  const fontLink = document.createElement('link');
  fontLink.rel = 'stylesheet';
  fontLink.href = GOOGLE_FONTS_URL;
  document.head.appendChild(fontLink);
}

createRoot(document.getElementById('root')!).render(<App />);
