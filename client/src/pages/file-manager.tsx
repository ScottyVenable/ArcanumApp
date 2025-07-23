import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import FileUploadModal from "@/components/file-upload-modal";
import { 
  Upload, 
  Download, 
  Search, 
  File, 
  FileText, 
  Folder,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react";

interface UploadResult {
  type: string;
  data?: any;
  message?: string;
  filename?: string;
}

export default function FileManager() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadResults, setUploadResults] = useState<UploadResult[]>([]);
  const [uploadHistory, setUploadHistory] = useState<any[]>([]);

  const templateTypes = [
    { 
      type: "monster", 
      label: "Monster Template", 
      description: "Template for creating custom monsters",
      icon: <File size={16} />
    },
    { 
      type: "spell", 
      label: "Spell Template", 
      description: "Template for custom spells",
      icon: <FileText size={16} />
    },
    { 
      type: "location", 
      label: "Location Template", 
      description: "Template for campaign locations",
      icon: <Folder size={16} />
    },
    { 
      type: "npc", 
      label: "NPC Template", 
      description: "Template for non-player characters",
      icon: <File size={16} />
    },
    { 
      type: "shop", 
      label: "Shop Template", 
      description: "Template for shops and vendors",
      icon: <FileText size={16} />
    },
  ];

  const filteredTemplates = templateTypes.filter(template =>
    template.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const downloadTemplate = (type: string) => {
    const link = document.createElement('a');
    link.href = `/api/templates/${type}`;
    link.download = `${type}-template.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAllTemplates = () => {
    templateTypes.forEach(template => {
      setTimeout(() => downloadTemplate(template.type), 100);
    });
  };

  const getResultIcon = (result: UploadResult) => {
    if (result.type === "error") {
      return <XCircle className="text-red-500" size={16} />;
    }
    return <CheckCircle className="text-green-500" size={16} />;
  };

  const getResultColor = (result: UploadResult) => {
    if (result.type === "error") {
      return "bg-red-50 border-red-200";
    }
    return "bg-green-50 border-green-200";
  };

  // Mock upload history for demonstration
  const mockUploadHistory = [
    {
      id: 1,
      filename: "custom-monsters.json",
      type: "monster",
      status: "success",
      itemsProcessed: 5,
      uploadedAt: new Date(Date.now() - 3600000),
    },
    {
      id: 2,
      filename: "homebrew-spells.json",
      type: "spell",
      status: "success",
      itemsProcessed: 12,
      uploadedAt: new Date(Date.now() - 7200000),
    },
    {
      id: 3,
      filename: "campaign-locations.json",
      type: "location",
      status: "partial",
      itemsProcessed: 3,
      uploadedAt: new Date(Date.now() - 86400000),
    },
  ];

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="p-6">
      <header className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">File Manager</h2>
            <p className="text-slate-600">Upload JSON content and download templates</p>
          </div>
          <div className="flex space-x-2">
            <Button
              onClick={() => setIsUploadModalOpen(true)}
              className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white"
            >
              <Upload className="mr-2" size={16} />
              Upload Files
            </Button>
            <Button
              onClick={downloadAllTemplates}
              variant="outline"
            >
              <Download className="mr-2" size={16} />
              Download All Templates
            </Button>
          </div>
        </div>

        <div className="relative">
          <Input
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
          <Search className="absolute left-3 top-3 text-slate-400" size={16} />
        </div>
      </header>

      <Tabs defaultValue="templates" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="templates">JSON Templates</TabsTrigger>
          <TabsTrigger value="upload">Upload Center</TabsTrigger>
          <TabsTrigger value="history">Upload History</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((template) => (
              <Card key={template.type} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    {template.icon}
                    <span>{template.label}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-slate-600 text-sm">
                    {template.description}
                  </p>
                  
                  <div className="space-y-2">
                    <div className="text-xs text-slate-500 uppercase tracking-wide font-medium">
                      Template Contents
                    </div>
                    <div className="text-sm text-slate-600">
                      {template.type === "monster" && "Name, CR, AC, HP, stats, actions, traits"}
                      {template.type === "spell" && "Name, level, school, casting time, range, components"}
                      {template.type === "location" && "Name, type, description, NPCs, shops, encounters"}
                      {template.type === "npc" && "Name, race, occupation, personality, stats"}
                      {template.type === "shop" && "Name, type, keeper, inventory items"}
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      onClick={() => downloadTemplate(template.type)}
                      size="sm"
                      className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white flex-1"
                    >
                      <Download className="mr-2" size={14} />
                      Download
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                    >
                      <Eye className="mr-2" size={14} />
                      Preview
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="upload" className="mt-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Upload</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 border-2 border-dashed border-slate-300 rounded-lg">
                  <Upload className="mx-auto mb-4 text-slate-400" size={48} />
                  <h3 className="text-lg font-semibold mb-2">Upload JSON Files</h3>
                  <p className="text-slate-600 mb-4">
                    Drag and drop your JSON files or click to browse
                  </p>
                  <Button
                    onClick={() => setIsUploadModalOpen(true)}
                    className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white"
                  >
                    Choose Files
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Upload Guidelines</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="text-yellow-500 mt-1" size={16} />
                    <div>
                      <h4 className="font-medium">File Format</h4>
                      <p className="text-sm text-slate-600">
                        Only JSON files (.json) are accepted. Files must follow the template structure.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="text-yellow-500 mt-1" size={16} />
                    <div>
                      <h4 className="font-medium">Content Type</h4>
                      <p className="text-sm text-slate-600">
                        Each JSON file must include a "type" field (monster, spell, location, npc, or shop).
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="text-yellow-500 mt-1" size={16} />
                    <div>
                      <h4 className="font-medium">File Size</h4>
                      <p className="text-sm text-slate-600">
                        Maximum file size is 10MB per file. Larger files will be rejected.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {uploadResults.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Upload Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {uploadResults.map((result, index) => (
                      <div 
                        key={index} 
                        className={`p-3 rounded-lg border ${getResultColor(result)}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            {getResultIcon(result)}
                            <span className="font-medium">
                              {result.filename || `${result.type} content`}
                            </span>
                          </div>
                          <Badge variant="outline">
                            {result.type === "error" ? "Failed" : "Success"}
                          </Badge>
                        </div>
                        {result.message && (
                          <p className="text-sm mt-2 text-slate-600">
                            {result.message}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Uploads</CardTitle>
            </CardHeader>
            <CardContent>
              {mockUploadHistory.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  No upload history yet. Upload some files to see them here.
                </div>
              ) : (
                <div className="space-y-4">
                  {mockUploadHistory.map((upload) => (
                    <div key={upload.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`p-2 rounded-lg ${
                          upload.status === "success" 
                            ? "bg-green-100" 
                            : upload.status === "partial" 
                              ? "bg-yellow-100" 
                              : "bg-red-100"
                        }`}>
                          <FileText size={16} className={
                            upload.status === "success" 
                              ? "text-green-600" 
                              : upload.status === "partial" 
                                ? "text-yellow-600" 
                                : "text-red-600"
                          } />
                        </div>
                        <div>
                          <h4 className="font-medium">{upload.filename}</h4>
                          <div className="flex items-center space-x-4 text-sm text-slate-600">
                            <span>Type: {upload.type}</span>
                            <span>Items: {upload.itemsProcessed}</span>
                            <span>{formatDate(upload.uploadedAt)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge 
                          variant="outline"
                          className={
                            upload.status === "success" 
                              ? "border-green-200 text-green-800" 
                              : upload.status === "partial" 
                                ? "border-yellow-200 text-yellow-800" 
                                : "border-red-200 text-red-800"
                          }
                        >
                          {upload.status}
                        </Badge>
                        <Button size="sm" variant="ghost">
                          <Eye size={14} />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-800">
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <FileUploadModal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)} 
      />
    </div>
  );
}
