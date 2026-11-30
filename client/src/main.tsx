import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Rotas } from './Rotas';
import { ToastProvider } from './components/Toast';
import { ProjetoProvider } from './store/ProjetoContext';
import { UiProvider } from './store/UiContext';
import './styles/base.css';
import './styles/layout.css';
import './styles/componentes.css';
import './styles/responsivo.css';
import './styles/admin.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProjetoProvider>
      <UiProvider>
        <ToastProvider>
          <Rotas />
        </ToastProvider>
      </UiProvider>
    </ProjetoProvider>
  </StrictMode>,
);
