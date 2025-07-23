import { Link, useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { 
  Sword, 
  Crown, 
  Map, 
  Users, 
  Book, 
  StickyNote, 
  Folder, 
  Search,
  Wifi,
  Settings,
  Dice1,
  LogOut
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

export default function Sidebar() {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const { user, logout } = useAuth();
  const [serverStatus] = useState({
    status: "Active",
    playerCount: 3,
    maxPlayers: 6,
    isActive: true
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement global search functionality
    console.log("Searching for:", searchQuery);
  };

  return (
    <nav className="w-64 bg-slate-900 text-white shadow-lg">
      <div className="p-4 border-b border-slate-700">
        <h1 className="text-xl font-bold text-[var(--dnd-blue)] flex items-center">
          <Dice1 className="mr-2" size={24} />
          DM Toolkit 5e
        </h1>
      </div>
      
      <div className="p-4">
        {/* Quick Search */}
        <form onSubmit={handleSearch} className="relative mb-6">
          <Input
            type="text"
            placeholder="Quick search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 bg-slate-800 text-white border-slate-600 focus:border-[var(--dnd-blue)] placeholder:text-slate-400"
          />
          <Search className="absolute left-3 top-3 text-slate-400" size={16} />
        </form>

        {/* Navigation Menu */}
        <ul className="space-y-2">
          {navigationItems.map((item) => {
            const isActive = location === item.path || (location === "/" && item.path === "/initiative");
            const Icon = item.icon;
            
            return (
              <li key={item.path}>
                <Link href={item.path}>
                  <a className={`flex items-center p-3 rounded-lg transition-colors ${
                    isActive 
                      ? "bg-[var(--dnd-blue)] text-white" 
                      : "hover:bg-slate-800"
                  }`}>
                    <Icon className="mr-3" size={20} />
                    {item.label}
                  </a>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Server Status */}
        <div className="mt-8 p-4 bg-slate-800 rounded-lg">
          <h3 className="font-semibold mb-2 flex items-center">
            <Wifi className={`mr-2 ${serverStatus.isActive ? "text-[var(--dnd-green)]" : "text-slate-400"}`} size={16} />
            Server Status
          </h3>
          <div className="text-sm text-slate-300">
            <div className="flex justify-between mb-1">
              <span>Status:</span>
              <span className={serverStatus.isActive ? "text-[var(--dnd-green)]" : "text-slate-400"}>
                {serverStatus.status}
              </span>
            </div>
            <div className="flex justify-between mb-1">
              <span>Players:</span>
              <span>{serverStatus.playerCount}/{serverStatus.maxPlayers}</span>
            </div>
            <Button 
              size="sm" 
              className="w-full mt-2 bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white"
            >
              Manage Server
            </Button>
          </div>
        </div>

        {/* User Info & Logout */}
        {user && (
          <div className="p-4 border-t border-slate-700">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-medium text-white">{user.firstName || user.email || "User"}</p>
                <p className="text-sm text-slate-400">Replit Account</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              onClick={logout}
              className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20"
            >
              <LogOut className="mr-3" size={18} />
              Sign Out
            </Button>
          </div>
        )}
      </div>
    </nav>
  );
}
