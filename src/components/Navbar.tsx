
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { PlusCircle, LogOut, LogIn, Package, ClipboardList, FileText, Receipt, TrendingUp } from "lucide-react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import AddTaskForm from "./AddTaskForm";

const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Check current auth status
    const checkAuth = async () => {
      const { data } = await supabase.auth.getSession();
      setIsLoggedIn(!!data.session);
    };

    checkAuth();

    // Listen for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setIsLoggedIn(!!session);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight">Lavori Casa</span>
          </Link>
          
          {isLoggedIn && (
            <nav className="hidden md:flex items-center gap-5">
              <Link 
                to="/" 
                className={`flex items-center text-sm font-medium transition-colors ${
                  isActive('/') 
                    ? 'text-foreground' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <ClipboardList className="mr-1 h-4 w-4" />
                Attività
              </Link>
              <Link 
                to="/materials" 
                className={`flex items-center text-sm font-medium transition-colors ${
                  isActive('/materials') 
                    ? 'text-foreground' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Package className="mr-1 h-4 w-4" />
                Materiali
              </Link>
              <Link 
                to="/preventivi" 
                className={`flex items-center text-sm font-medium transition-colors ${
                  isActive('/preventivi') 
                    ? 'text-foreground' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <FileText className="mr-1 h-4 w-4" />
                Preventivi
              </Link>
              <Link 
                to="/gasto" 
                className={`flex items-center text-sm font-medium transition-colors ${
                  isActive('/gasto') 
                    ? 'text-foreground' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Receipt className="mr-1 h-4 w-4" />
                Gasto
              </Link>
              <Link 
                to="/posizione" 
                className={`flex items-center text-sm font-medium transition-colors ${
                  isActive('/posizione') 
                    ? 'text-foreground' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <TrendingUp className="mr-1 h-4 w-4" />
                Posizione
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-4">
          {isLoggedIn ? (
            <>
              {location.pathname === '/' && (
                <Dialog>
                  <DialogTrigger asChild>
                    <Button>
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Nuova Attività
                    </Button>
                  </DialogTrigger>
                  <AddTaskForm />
                </Dialog>
              )}
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Esci
              </Button>
            </>
          ) : (
            <Button onClick={() => navigate('/login')}>
              <LogIn className="mr-2 h-4 w-4" />
              Accedi
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
