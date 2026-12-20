import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminProvider } from './admin/AdminProvider';
import { paths } from './config/routes';
import { Layout } from './components/Layout/Layout';
import { About } from './pages/About/About';
import { Contact } from './pages/Contact/Contact';
import { Home } from './pages/Home/Home';
import { NotFound } from './pages/NotFound/NotFound';
import { Projects } from './pages/Projects/Projects';
import { Services } from './pages/Services/Services';

/** Endereços do site antigo (WordPress) redirecionados para as novas páginas. */
const legacyRedirects: [string, string][] = [
  ['/drywall', `${paths.services}#drywall`],
  ['/construcao-em-steel-frame', `${paths.services}#steel-frame`],
  ['/estrutura-steel-frame-telhado', `${paths.services}#steel-frame`],
  ['/forro-removivel', `${paths.services}#forro-removivel`],
];

export default function App() {
  return (
    <BrowserRouter>
      <AdminProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path={paths.about} element={<About />} />
          <Route path={paths.services} element={<Services />} />
          <Route path={paths.projects} element={<Projects />} />
          <Route path={paths.contact} element={<Contact />} />
          {legacyRedirects.map(([from, to]) => (
            <Route key={from} path={from} element={<Navigate to={to} replace />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      </AdminProvider>
    </BrowserRouter>
  );
}
