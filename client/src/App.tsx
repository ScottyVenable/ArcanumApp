import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { LoginForm } from "@/components/auth/login-form";
import { MobileSidebar } from "@/components/mobile/mobile-sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import NotFound from "@/pages/not-found";
import InitiativeTracker from "@/pages/initiative-tracker";
import Bestiary from "@/pages/bestiary";
import Locations from "@/pages/locations";
import NpcsShops from "@/pages/npcs-shops";
import RulesSpells from "@/pages/rules-spells";
import NotesJournal from "@/pages/notes-journal";
import FileManager from "@/pages/file-manager";
import Sidebar from "@/components/sidebar";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const isMobile = useIsMobile();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginForm />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile Sidebar */}
      {isMobile && <MobileSidebar />}
      
      {/* Desktop Sidebar */}
      {!isMobile && <Sidebar />}
      
      <main className={`flex-1 ${isMobile ? 'pt-16' : ''}`}>
        <Switch>
          <Route path="/" component={InitiativeTracker} />
          <Route path="/initiative" component={InitiativeTracker} />
          <Route path="/bestiary" component={Bestiary} />
          <Route path="/locations" component={Locations} />
          <Route path="/npcs-shops" component={NpcsShops} />
          <Route path="/rules-spells" component={RulesSpells} />
          <Route path="/notes-journal" component={NotesJournal} />
          <Route path="/file-manager" component={FileManager} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
