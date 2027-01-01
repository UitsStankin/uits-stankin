import { RouterProvider } from 'react-router/dom';
import { BackgroundLoading } from './providers/BackgroundLoading';
import { QueryProvider } from './providers/QueryProvider';
import { router } from './routes';
import CookieBanner from '@widgets/CookieBanner';
import ToastViewport from '@shared/ui/Toast';

function App() {
  return (
    <QueryProvider>
      <RouterProvider router={router} useTransitions={false} />
      <BackgroundLoading />
      {/*
        Рядом с роутером, а не внутри лейаута: сообщение поднимается
        из мутации и переживает переход между страницами — форма могла
        закрыться раньше, чем пришёл ответ. Внутри лейаута такой тост
        исчезал бы вместе со страницей, которая его подняла.
      */}
      <ToastViewport />
      <CookieBanner />
    </QueryProvider>
  );
}

export default App
