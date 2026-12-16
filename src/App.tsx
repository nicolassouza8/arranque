import { createHashRouter, Link, RouterProvider } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ListingPage } from './pages/ListingPage';
import { NewListingPage } from './pages/NewListingPage';

// HashRouter (/#/anuncio/123): funciona no GitHub Pages sem regra de rewrite no servidor.
const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/anuncio/:id', element: <ListingPage /> },
      { path: '/anunciar', element: <NewListingPage /> },
      {
        path: '*',
        element: (
          <div className="container page">
            <h1>Página não encontrada</h1>
            <Link to="/">Voltar para o início</Link>
          </div>
        ),
      },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
