import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import Admin from "@/pages/Admin";
import Team from "@/pages/Team";
import Properties from "@/pages/Properties";
import PropertyDetail from "@/pages/PropertyDetail";
import Contact from "@/pages/Contact";
import Mission from "@/pages/misyonumuz";
import Vizyon from "@/pages/vizyonumuz";
import Hizmet from "@/pages/hizmetlerimiz";
import Media from "@/pages/Media";
import AIAnalysis from "@/pages/AIAnalysis";
import About from "@/pages/About";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import PageLoader from "@/components/PageLoader";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  // Gizli admin paneli erişimi: Ctrl+Shift+A
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key === 'A') {
        event.preventDefault();
        if (isAuthenticated) {
          setLocation('/admin');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthenticated, setLocation]);

  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/admin" component={Admin} />
      <Route path="/home" component={Home} />
      <Route path="/ekibimiz" component={Team} />
      <Route path="/properties" component={Properties} />
      <Route path="/property/:id" component={PropertyDetail} />
      <Route path="/analiz" component={AIAnalysis} />
      <Route path="/iletisim" component={Contact} />
      <Route path="/misyonumuz" component={Mission} />
      <Route path="/vizyonumuz" component={Vizyon} />
      <Route path="/hizmetlerimiz" component={Hizmet} />
      <Route path="/medya" component={Media} />
      <Route path="/hakkimizda" component={About} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    // Sayfa ilk yüklendiğinde loader'ı göster
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 1000); // 1.2 saniye loader göster

    return () => clearTimeout(timer);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <PageLoader isLoading={isInitialLoading} />
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
