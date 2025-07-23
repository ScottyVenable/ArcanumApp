import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { CloudUpload, Download, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FileUploadModal({ isOpen, onClose }: FileUploadModalProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (files: File[]) => {
      const formData = new FormData();
      files.forEach(file => formData.append('files', file));
      
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Upload Complete",
        description: `Processed ${data.results.length} files successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/monsters"] });
      queryClient.invalidateQueries({ queryKey: ["/api/spells"] });
      queryClient.invalidateQueries({ queryKey: ["/api/locations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/npcs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/shops"] });
      setSelectedFiles([]);
      onClose();
    },
    onError: () => {
      toast({
        title: "Upload Failed",
        description: "There was an error processing your files.",
        variant: "destructive",
      });
    },
  });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files).filter(file => 
      file.type === 'application/json'
    );
    setSelectedFiles(files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setSelectedFiles(files);
    }
  };

  const downloadTemplate = (type: string) => {
    const link = document.createElement('a');
    link.href = `/api/templates/${type}`;
    link.download = `${type}-template.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const templateTypes = ['monster', 'spell', 'location', 'npc', 'shop'];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Upload JSON Content
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X size={16} />
            </Button>
          </DialogTitle>
        </DialogHeader>
        
        <div 
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragOver 
              ? "border-[var(--dnd-blue)] bg-blue-50" 
              : "border-slate-300"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <CloudUpload className="mx-auto mb-4 text-slate-400" size={48} />
          <p className="text-slate-600 mb-2">Drag and drop your JSON files here</p>
          <p className="text-sm text-slate-400">or click to browse</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            multiple
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>

        {selectedFiles.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Selected Files:</h4>
            {selectedFiles.map((file, index) => (
              <div key={index} className="text-sm text-slate-600">
                {file.name}
              </div>
            ))}
          </div>
        )}

        <div className="space-y-3">
          <div>
            <h4 className="text-sm font-medium mb-2">Download Templates:</h4>
            <div className="grid grid-cols-2 gap-2">
              {templateTypes.map(type => (
                <Button
                  key={type}
                  variant="outline"
                  size="sm"
                  onClick={() => downloadTemplate(type)}
                  className="capitalize"
                >
                  {type}
                </Button>
              ))}
            </div>
          </div>
          
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => {
                const link = document.createElement('a');
                link.href = '/api/templates/monster';
                link.download = 'all-templates.zip';
                // In a real implementation, you'd create a zip file
                console.log('Download all templates');
              }}
              className="flex-1"
            >
              <Download className="mr-2" size={16} />
              All Templates
            </Button>
            <Button
              onClick={() => selectedFiles.length > 0 && uploadMutation.mutate(selectedFiles)}
              disabled={selectedFiles.length === 0 || uploadMutation.isPending}
              className="flex-1 bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white"
            >
              <CloudUpload className="mr-2" size={16} />
              Upload Files
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
