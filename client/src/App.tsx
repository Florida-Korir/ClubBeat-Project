import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";
import { Music } from "lucide-react";
import Home from "@/pages/home";
import DJDashboard from "@/pages/dj-dashboard";
import NotFound from "@/pages/not-found";

function Navigation() {
  const [activeView, setActiveView] = useState<'user' | 'dj'>('user');

  return (
    <header className="bg-club-gray border-b border-club-light-gray sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-club-cyan to-club-purple rounded-lg flex items-center justify-center">
              <Music className="text-white h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-club-cyan to-club-purple bg-clip-text text-transparent">
              ClubBeat
            </h1>
          </div>
          
          {/* View Toggle */}
          <div className="flex space-x-2 bg-club-light-gray rounded-lg p-1">
            <button
              onClick={() => {
                setActiveView('user');
                window.location.href = '/';
              }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                activeView === 'user'
                  ? 'bg-club-cyan text-club-dark'
                  : 'text-gray-400 hover:text-white'
              }`}
              data-testid="user-view-button"
            >
              User View
            </button>
            <button
              onClick={() => {
                setActiveView('dj');
                window.location.href = '/dj';
              }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                activeView === 'dj'
                  ? 'bg-club-cyan text-club-dark'
                  : 'text-gray-400 hover:text-white'
              }`}
              data-testid="dj-view-button"
            >
              DJ Dashboard
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

function Router() {
  return (
    <>
      <Navigation />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/dj" component={DJDashboard} />
        <Route component={NotFound} />
      </Switch>
    </>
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
