import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertNoteSchema } from "@shared/schema";
import { z } from "zod";
import { Search, Plus, StickyNote, BookOpen, Calendar, Tag, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Note } from "@shared/schema";

const NOTE_TYPES = [
  { value: "session", label: "Session Notes" },
  { value: "general", label: "General Notes" },
  { value: "plot", label: "Plot Notes" },
  { value: "npc", label: "NPC Notes" },
  { value: "location", label: "Location Notes" },
];

const noteFormSchema = insertNoteSchema.extend({
  tags: z.string().optional(),
});

type NoteFormData = z.infer<typeof noteFormSchema>;

export default function NotesJournal() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [currentCampaignId] = useState(1);
  const { toast } = useToast();

  const { data: notes = [], isLoading } = useQuery<Note[]>({
    queryKey: ["/api/notes", { campaignId: currentCampaignId, type: selectedType }],
  });

  const form = useForm<NoteFormData>({
    resolver: zodResolver(noteFormSchema),
    defaultValues: {
      title: "",
      content: "",
      type: "general",
      tags: "",
      campaignId: currentCampaignId,
    },
  });

  const createNoteMutation = useMutation({
    mutationFn: async (data: NoteFormData) => {
      const noteData = {
        ...data,
        tags: data.tags ? data.tags.split(",").map(tag => tag.trim()) : [],
      };
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(noteData),
      });
      if (!response.ok) throw new Error("Failed to create note");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      setIsCreateModalOpen(false);
      form.reset();
      toast({ title: "Note created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create note", variant: "destructive" });
    },
  });

  const updateNoteMutation = useMutation({
    mutationFn: async (data: { id: number; updates: Partial<Note> }) => {
      const response = await fetch(`/api/notes/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data.updates),
      });
      if (!response.ok) throw new Error("Failed to update note");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      setEditingNote(null);
      toast({ title: "Note updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update note", variant: "destructive" });
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/notes/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete note");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      toast({ title: "Note deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete note", variant: "destructive" });
    },
  });

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateNote = (data: NoteFormData) => {
    createNoteMutation.mutate(data);
  };

  const handleEditNote = (note: Note) => {
    setEditingNote(note);
    form.reset({
      title: note.title,
      content: note.content,
      type: note.type,
      tags: Array.isArray(note.tags) ? note.tags.join(", ") : "",
      campaignId: note.campaignId,
    });
    setIsCreateModalOpen(true);
  };

  const handleUpdateNote = (data: NoteFormData) => {
    if (!editingNote) return;
    
    const updates = {
      ...data,
      tags: data.tags ? data.tags.split(",").map(tag => tag.trim()) : [],
    };
    
    updateNoteMutation.mutate({ id: editingNote.id, updates });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "session": return <Calendar size={16} />;
      case "plot": return <BookOpen size={16} />;
      case "npc": return <StickyNote size={16} />;
      case "location": return <StickyNote size={16} />;
      default: return <StickyNote size={16} />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "session": return "bg-blue-100 text-blue-800";
      case "plot": return "bg-purple-100 text-purple-800";
      case "npc": return "bg-green-100 text-green-800";
      case "location": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-slate-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <header className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Notes & Journal</h2>
            <p className="text-slate-600">Organize your campaign notes and session records</p>
          </div>
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white">
                <Plus className="mr-2" size={16} />
                New Note
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingNote ? "Edit Note" : "Create New Note"}</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(editingNote ? handleUpdateNote : handleCreateNote)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input placeholder="Note title..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select note type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {NOTE_TYPES.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="tags"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tags (comma-separated)</FormLabel>
                          <FormControl>
                            <Input placeholder="important, combat, mystery..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Content</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Write your note content here..." 
                            className="min-h-[200px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end space-x-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        setIsCreateModalOpen(false);
                        setEditingNote(null);
                        form.reset();
                      }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createNoteMutation.isPending || updateNoteMutation.isPending}
                      className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white"
                    >
                      {editingNote ? "Update Note" : "Create Note"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex space-x-4">
          <div className="relative flex-1">
            <Input
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
            <Search className="absolute left-3 top-3 text-slate-400" size={16} />
          </div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
          >
            <option value="">All Types</option>
            {NOTE_TYPES.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
        </div>
      </header>

      <Tabs defaultValue="grid" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="grid">Grid View</TabsTrigger>
          <TabsTrigger value="list">List View</TabsTrigger>
        </TabsList>

        <TabsContent value="grid" className="mt-6">
          {filteredNotes.length === 0 ? (
            <Card className="text-center p-12">
              <CardContent>
                <StickyNote className="mx-auto mb-4 text-slate-400" size={48} />
                <h3 className="text-xl font-semibold mb-4">No Notes Found</h3>
                <p className="text-slate-600 mb-6">
                  {searchQuery || selectedType 
                    ? "No notes match your current filters." 
                    : "Start by creating your first note or session record."}
                </p>
                <Button 
                  onClick={() => setIsCreateModalOpen(true)}
                  className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white"
                >
                  <Plus className="mr-2" size={16} />
                  Create Your First Note
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNotes.map((note) => (
                <Card key={note.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-start justify-between">
                      <div className="flex items-center space-x-2 flex-1">
                        {getTypeIcon(note.type)}
                        <span className="truncate">{note.title}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEditNote(note)}
                        >
                          <Edit size={14} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteNoteMutation.mutate(note.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Badge className={getTypeColor(note.type)} variant="secondary">
                        {NOTE_TYPES.find(t => t.value === note.type)?.label || note.type}
                      </Badge>
                    </div>

                    <p className="text-slate-600 text-sm line-clamp-4">
                      {note.content}
                    </p>

                    {Array.isArray(note.tags) && note.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {note.tags.slice(0, 3).map((tag: string) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            <Tag size={10} className="mr-1" />
                            {tag}
                          </Badge>
                        ))}
                        {note.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{note.tags.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}

                    <div className="text-xs text-slate-500 border-t pt-2">
                      Created: {formatDate(note.createdAt || new Date())}
                      {note.updatedAt && note.updatedAt !== note.createdAt && (
                        <div>Updated: {formatDate(note.updatedAt)}</div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="list" className="mt-6">
          {filteredNotes.length === 0 ? (
            <Card className="text-center p-12">
              <CardContent>
                <StickyNote className="mx-auto mb-4 text-slate-400" size={48} />
                <h3 className="text-xl font-semibold mb-4">No Notes Found</h3>
                <p className="text-slate-600 mb-6">
                  {searchQuery || selectedType 
                    ? "No notes match your current filters." 
                    : "Start by creating your first note or session record."}
                </p>
                <Button 
                  onClick={() => setIsCreateModalOpen(true)}
                  className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white"
                >
                  <Plus className="mr-2" size={16} />
                  Create Your First Note
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredNotes.map((note) => (
                <Card key={note.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          {getTypeIcon(note.type)}
                          <h3 className="font-semibold">{note.title}</h3>
                          <Badge className={getTypeColor(note.type)} variant="secondary">
                            {NOTE_TYPES.find(t => t.value === note.type)?.label || note.type}
                          </Badge>
                        </div>
                        <p className="text-slate-600 text-sm line-clamp-2 mb-2">
                          {note.content}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="text-xs text-slate-500">
                            {formatDate(note.createdAt || new Date())}
                          </div>
                          {Array.isArray(note.tags) && note.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {note.tags.slice(0, 2).map((tag: string) => (
                                <Badge key={tag} variant="outline" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-1 ml-4">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEditNote(note)}
                        >
                          <Edit size={14} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteNoteMutation.mutate(note.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
