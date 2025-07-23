import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { 
  Menu,
  Sword, 
  Crown, 
  Map, 
  Users, 
  Book, 
  StickyNote, 
  Folder, 
  Dice1,
  LogOut,
  Wifi,
  Settings
} from "lucide-react";

const navigationItems = [
  { path: "/initiative", label: "Initiative Tracker", icon: Sword },
  { path: "/bestiary", label: "Bestiary", icon: Crown },
  { path: "/locations", label: "Locations", icon: Map },
  { path: "/npcs-shops", label: "NPCs & Shops", icon: Users },
  { path: "/rules-spells", label: "Rules & Spells", icon: Book },
  { path: "/notes-journal", label: "Notes & Journal", icon: StickyNote },
  { path: "/file-manager", label: "File Manager", icon: Folder },
];

export function MobileSidebar() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();

  const closeSidebar = () => setIsOpen(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon"
          className="md:hidden fixed top-4 left-4 z-50 bg-white shadow-md"
        >
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 p-0 bg-slate-900 text-white">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-slate-700">
            <h1 className="text-xl font-bold text-[var(--dnd-blue)] flex items-center">
              <Dice1 className="mr-2" size={24} />
              DM Toolkit 5e
            </h1>
          </div>

          {/* User Info */}
          {user && (
            <div className="p-4 border-b border-slate-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{user.username}</p>
                  <p className="text-sm text-slate-400 capitalize">{user.role}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="text-xs text-slate-400">Online</span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 p-4">
            <ul className="space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.path;
                
                return (
                  <li key={item.path}>
                    <Link href={item.path} onClick={closeSidebar}>
                      <div
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                          isActive 
                            ? "bg-[var(--dnd-blue)] text-white" 
                            : "text-slate-300 hover:bg-slate-800 hover:text-white"
                        }`}
                      >
                        <Icon size={18} />
                        <span className="font-medium">{item.label}</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-slate-700 space-y-2">
            <Button variant="ghost" className="w-full justify-start text-slate-300 hover:text-white hover:bg-slate-800">
              <Settings className="mr-3" size={18} />
              Settings
            </Button>
            <Button 
              variant="ghost" 
              onClick={logout}
              className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20"
            >
              <LogOut className="mr-3" size={18} />
              Sign Out
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}