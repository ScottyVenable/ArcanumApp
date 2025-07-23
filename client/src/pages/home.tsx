import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { Sword, Crown, Map, Users, Book, StickyNote } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
          Welcome back, {user?.firstName || user?.email || "DM"}!
        </h1>
        <p className="text-slate-600">
          Ready to run an amazing D&D session? Choose your tools below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link href="/initiative-tracker">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Sword className="mr-3 text-red-500" size={24} />
                Initiative Tracker
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">
                Manage combat encounters and track turn order
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/bestiary">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Crown className="mr-3 text-purple-500" size={24} />
                Bestiary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">
                Browse monsters and build encounters
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/locations">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Map className="mr-3 text-green-500" size={24} />
                Locations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">
                Manage campaign locations and settings
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/npcs-shops">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="mr-3 text-blue-500" size={24} />
                NPCs & Shops
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">
                Track NPCs, merchants, and shops
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/rules-spells">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Book className="mr-3 text-indigo-500" size={24} />
                Rules & Spells
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">
                Browse spells and reference rules
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/notes-journal">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center">
                <StickyNote className="mr-3 text-yellow-500" size={24} />
                Notes & Journal
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">
                Keep campaign notes and session logs
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="mt-8">
        <Button 
          variant="outline"
          onClick={() => window.location.href = "/api/logout"}
        >
          Sign Out
        </Button>
      </div>
    </div>
  );
}