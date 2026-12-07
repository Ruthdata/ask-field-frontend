import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
// The three typefaces, self-hosted (no request to Google): headlines/logo, body, labels.
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './index.css';
import './styles/marketing.css';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import { FormProvider } from '@context/FormContext';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { captureFirstTouch } from './lib/attribution';
import { initAnalytics } from './lib/analytics';

// Where this visitor first came from (sent with their signup), and product analytics (off without a key).
captureFirstTouch();
initAnalytics();

// Error tracking (sentry.io), only when VITE_SENTRY_DSN is set, and loaded after the page so it never slows it down.
// No personal details, form inputs or addresses with tokens are sent.
const sentryDsn = import.meta.env.VITE_SENTRY_DSN as string | undefined;
if (sentryDsn) {
  void import('@sentry/react').then((Sentry) =>
    Sentry.init({
      dsn: sentryDsn,
      environment: import.meta.env.MODE,
      sendDefaultPii: false,
      tracesSampleRate: 0,
      beforeSend(event) {
        if (event.request?.url) event.request.url = event.request.url.split('?')[0];
        delete event.user;
        return event;
      },
    })
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
<React.StrictMode>
    <BrowserRouter>
      <Provider store={store}>
       <FormProvider>
       <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
        <App />
        </GoogleOAuthProvider>
       </FormProvider>
      </Provider>
    </BrowserRouter>
  </React.StrictMode>
);
