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
