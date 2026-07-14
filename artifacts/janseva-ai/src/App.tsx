import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter, useLocation } from 'wouter';
import { useEffect } from 'react';

import { LanguageProvider } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { Layout } from '@/components/layout';

import Onboarding from '@/pages/onboarding';
import Dashboard from '@/pages/dashboard';
import Applications from '@/pages/applications';
import Schemes from '@/pages/schemes';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function RouteGuard() {
  const { profileId } = useStore();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    // If we have a profile ID and are on the root, redirect to dashboard
    if (profileId && location === '/') {
      setLocation(`/dashboard/${profileId}`);
    }
  }, [profileId, location, setLocation]);

  return (
    <Switch>
      <Route path="/" component={Onboarding} />
      <Route path="/dashboard/:profileId" component={Dashboard} />
      <Route path="/applications/:profileId" component={Applications} />
      <Route path="/schemes" component={Schemes} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Layout>
              <RouteGuard />
            </Layout>
          </WouterRouter>
        </LanguageProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
