import { registerRootComponent } from 'expo';
import { Platform } from 'react-native';
import App from './App';

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport) {
    viewport = document.createElement('meta');
    viewport.name = 'viewport';
    document.head.appendChild(viewport);
  }
  viewport.content = 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
  if (!document.getElementById('myvibe-viewport-style')) {
    const style = document.createElement('style');
    style.id = 'myvibe-viewport-style';
    style.textContent = `
      html, body, #root {
        margin: 0; padding: 0; width: 100%; min-width: 0;
        max-width: 100%; height: 100%; overflow: hidden;
        overscroll-behavior: none; touch-action: pan-x pan-y;
        -webkit-text-size-adjust: 100%; background-color: #232B60;
      }
      #root { height: 100dvh; }
      input:not([type="range"]):not([type="checkbox"]):not([type="radio"]), textarea {
        font-size: 16px !important;
      }
    `;
    document.head.appendChild(style);
    const stopZoom = event => { if (event.cancelable) event.preventDefault(); };
    const multi = event => { if (event.touches.length > 1) stopZoom(event); };
    const options = { capture: true, passive: false };
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(name => document.addEventListener(name, stopZoom, options));
    ['touchstart', 'touchmove'].forEach(name => document.addEventListener(name, multi, options));
  }
}
registerRootComponent(App);
