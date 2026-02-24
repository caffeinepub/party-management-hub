import { lazy, Suspense } from 'react';
import { createRouter, RouterProvider, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import Layout from './components/layout/Layout';
import RouteLoadingFallback from './components/common/RouteLoadingFallback';

// Lazy load all route components for code splitting
const Dashboard = lazy(() => import('./pages/Dashboard'));
const PartyProfile = lazy(() => import('./pages/PartyProfile'));
const AddVisit = lazy(() => import('./pages/AddVisit'));
const MapView = lazy(() => import('./pages/MapView'));
const Settings = lazy(() => import('./pages/Settings'));
const PartiesList = lazy(() => import('./pages/PartiesList'));

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Suspense fallback={<RouteLoadingFallback />}>
        <Outlet />
      </Suspense>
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

const partiesListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/parties',
  component: PartiesList,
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

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: Settings,
});

const routeTree = rootRoute.addChildren([indexRoute, partyRoute, partiesListRoute, addVisitRoute, mapRoute, settingsRoute]);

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
