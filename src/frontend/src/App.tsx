import { createRouter, RouterProvider, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import PartyProfile from './pages/PartyProfile';
import AddVisit from './pages/AddVisit';
import MapView from './pages/MapView';

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Dashboard,
});

const partyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/parties/$partyId',
  component: PartyProfile,
});

const addVisitRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/add-visit',
  component: AddVisit,
});

const mapRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/map',
  component: MapView,
});

const routeTree = rootRoute.addChildren([indexRoute, partyRoute, addVisitRoute, mapRoute]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}
