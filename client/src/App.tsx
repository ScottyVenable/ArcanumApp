import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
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
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1">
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
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
