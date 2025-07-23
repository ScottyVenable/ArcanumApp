import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { loadSampleContent } from "@/lib/content-loader";
import { TestTube, Sparkles } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export function TestModeButton() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const startTestCampaign = async () => {
    setIsLoading(true);
    try {
      // Create a test campaign
      const campaignResponse = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: "Demo Campaign",
          description: "A test campaign with sample content for exploring the DM Toolkit features.",
          dmId: user?.id || 1,
          isActive: true
        })
      });

      if (!campaignResponse.ok) {
        throw new Error('Failed to create test campaign');
      }

      const campaign = await campaignResponse.json();

      // Load sample content into the campaign
      await loadSampleContent(campaign.id);

      // Create sample locations
      const sampleLocations = [
        {
          name: "Goblin Cave",
          type: "dungeon",
          description: "A dark cave system inhabited by goblins and other creatures.",
          campaignId: campaign.id
        },
        {
          name: "Village of Greenwood",
          type: "settlement", 
          description: "A peaceful village surrounded by dense forest.",
          campaignId: campaign.id
        }
      ];

      for (const location of sampleLocations) {
        await fetch('/api/locations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(location)
        });
      }

      // Create sample notes
      const sampleNotes = [
        {
          title: "Session 1 Notes",
          content: "The party arrived in Greenwood village and learned about the goblin raids.",
          type: "session",
          campaignId: campaign.id
        },
        {
          title: "Plot Hook: Missing Merchant",
          content: "A merchant went missing on the road to the next town. His cart was found ransacked.",
          type: "plot",
          campaignId: campaign.id
        }
      ];

      for (const note of sampleNotes) {
        await fetch('/api/notes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(note)
        });
      }

      toast({
        title: "Test Campaign Created!",
        description: "Demo campaign with sample content has been created successfully.",
      });

      // Reload the page to show the new campaign
      window.location.reload();

    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create test campaign",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto mt-6 border-2 border-dashed border-purple-300 bg-gradient-to-br from-purple-50 to-blue-50">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-2">
          <div className="p-2 bg-purple-100 rounded-full">
            <TestTube className="h-6 w-6 text-purple-600" />
          </div>
        </div>
        <CardTitle className="text-lg flex items-center justify-center gap-2">
          Test Mode
          <Badge variant="secondary" className="bg-purple-100 text-purple-700">
            Demo
          </Badge>
        </CardTitle>
        <CardDescription>
          Instantly create a campaign with sample monsters, locations, and notes
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        <Button 
          onClick={startTestCampaign} 
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
        >
          <Sparkles className="h-4 w-4 mr-2" />
          {isLoading ? "Creating Demo..." : "Start Test Campaign"}
        </Button>
        <p className="text-xs text-gray-500 mt-3">
          Perfect for demos and exploring features
        </p>
      </CardContent>
    </Card>
  );
}