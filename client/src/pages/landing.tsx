import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Dice1, Users, Sword } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-white/10 rounded-full backdrop-blur">
              <Shield className="h-16 w-16 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">
            DM Toolkit 5e
          </h1>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            The complete D&D 5th Edition toolkit for Dungeon Masters. 
            Manage campaigns, track combat, organize content, and run amazing sessions.
          </p>
          <Button
            onClick={() => window.location.href = "/api/login"}
            size="lg"
            className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 text-lg"
          >
            Sign In with Replit
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-6 text-center">
              <Sword className="h-12 w-12 text-purple-400 mx-auto mb-4" />
              <h3 className="text-white font-semibold mb-2">Initiative Tracker</h3>
              <p className="text-slate-300 text-sm">
                Manage combat encounters with turn tracking and participant management
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-6 text-center">
              <Dice1 className="h-12 w-12 text-green-400 mx-auto mb-4" />
              <h3 className="text-white font-semibold mb-2">Bestiary</h3>
              <p className="text-slate-300 text-sm">
                Browse monsters, import custom content, and build encounters
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-6 text-center">
              <Users className="h-12 w-12 text-blue-400 mx-auto mb-4" />
              <h3 className="text-white font-semibold mb-2">Campaign Management</h3>
              <p className="text-slate-300 text-sm">
                Organize NPCs, locations, shops, and campaign notes
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-6 text-center">
              <Shield className="h-12 w-12 text-red-400 mx-auto mb-4" />
              <h3 className="text-white font-semibold mb-2">Content Import</h3>
              <p className="text-slate-300 text-sm">
                Import JSON content, download templates, and customize your game
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-16">
          <p className="text-slate-400 text-sm">
            Built for D&D 5e • Mobile Responsive • Multiplayer Ready
          </p>
        </div>
      </div>
    </div>
  );
}