import { createRoot } from 'react-dom/client';
import { lazy, Suspense } from 'react';
import { DeviceGate } from '../app/device-data';
import { isPractice, setPagesUser } from '../lib/device-storage';
import '../app/globals.css';
import './sign-in.css';
const CollectorApp = lazy(() => import('../app/collector-app'));
const SignInGate = lazy(() => import('./sign-in').then(module => ({ default: module.SignInGate })));
const loading = <p aria-busy="true">E-CHAKRA…</p>;
const workspace = <DeviceGate><CollectorApp /></DeviceGate>;

if (isPractice) setPagesUser('practice');
createRoot(document.getElementById('root')!).render(
  <Suspense fallback={loading}>{isPractice ? workspace : <SignInGate>{workspace}</SignInGate>}</Suspense>,
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(error => {
    console.warn('E-CHAKRA could not install the offline application shell.', error);
  });
}
