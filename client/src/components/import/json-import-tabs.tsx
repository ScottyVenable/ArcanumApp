import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Download, Upload, Link as LinkIcon, FileText } from "lucide-react";
import { validateAndImportJSON, fetchAndImportJSON, downloadTemplate } from "@/lib/content-loader";
import { templates } from "@/lib/templates";

interface JsonImportTabsProps {
  type: 'monster' | 'npc' | 'spell' | 'location' | 'shop' | 'character' | 'note';
  campaignId: number;
  onImportComplete: () => void;
}

export function JsonImportTabs({ type, campaignId, onImportComplete }: JsonImportTabsProps) {
  const { toast } = useToast();
  const [pasteText, setPasteText] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handlePasteImport = async () => {
    if (!pasteText.trim()) {
      toast({
        title: "Error",
        description: "Please paste JSON content first",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const result = await validateAndImportJSON(pasteText, type, campaignId);
      
      toast({
        title: result.success ? "Success" : "Error",
        description: result.message,
        variant: result.success ? "default" : "destructive"
      });

      if (result.success) {
        setPasteText("");
        onImportComplete();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to import JSON",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUrlImport = async () => {
    if (!urlInput.trim()) {
      toast({
        title: "Error", 
        description: "Please enter a URL first",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const result = await fetchAndImportJSON(urlInput, type, campaignId);
      
      toast({
        title: result.success ? "Success" : "Error",
        description: result.message,
        variant: result.success ? "default" : "destructive"
      });

      if (result.success) {
        setUrlInput("");
        onImportComplete();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch and import JSON",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadTemplate = () => {
    const template = templates[type];
    if (template) {
      downloadTemplate(type, template);
      toast({
        title: "Template Downloaded",
        description: `${type} template has been downloaded`
      });
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Import {type.charAt(0).toUpperCase() + type.slice(1)}s
        </CardTitle>
        <CardDescription>
          Import content via JSON paste, URL fetch, or download a template
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="paste" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="paste">Paste JSON</TabsTrigger>
            <TabsTrigger value="url">From URL</TabsTrigger>
            <TabsTrigger value="template">Template</TabsTrigger>
          </TabsList>

          <TabsContent value="paste" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="json-paste">Paste JSON Content</Label>
              <Textarea
                id="json-paste"
                placeholder={`Paste your ${type} JSON here...
                
Example single ${type}:
{
  "name": "Example ${type.charAt(0).toUpperCase() + type.slice(1)}",
  ...
}

Example array:
[
  { "name": "First ${type.charAt(0).toUpperCase() + type.slice(1)}", ... },
  { "name": "Second ${type.charAt(0).toUpperCase() + type.slice(1)}", ... }
]`}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                className="min-h-[200px] font-mono text-sm"
              />
            </div>
            <Button 
              onClick={handlePasteImport} 
              disabled={isLoading || !pasteText.trim()}
              className="w-full"
            >
              {isLoading ? "Importing..." : "Validate & Import"}
            </Button>
          </TabsContent>

          <TabsContent value="url" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="json-url">JSON URL</Label>
              <div className="flex gap-2">
                <Input
                  id="json-url"
                  type="url"
                  placeholder="https://example.com/monsters.json"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                />
                <Button 
                  onClick={handleUrlImport} 
                  disabled={isLoading || !urlInput.trim()}
                  size="sm"
                >
                  <LinkIcon className="h-4 w-4 mr-1" />
                  {isLoading ? "Fetching..." : "Fetch & Import"}
                </Button>
              </div>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              <p>Supported URL formats:</p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>GitHub raw URLs</li>
                <li>Gist raw JSON URLs</li>
                <li>Any direct JSON endpoint</li>
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="template" className="space-y-4">
            <div className="text-center space-y-4">
              <div className="p-6 border-2 border-dashed border-gray-300 rounded-lg">
                <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">Download Template</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Get a JSON template with all required fields for {type}s
                </p>
                <Button onClick={handleDownloadTemplate} variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Download {type.charAt(0).toUpperCase() + type.slice(1)} Template
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}