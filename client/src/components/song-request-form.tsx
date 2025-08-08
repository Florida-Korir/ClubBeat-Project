import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insertSongRequestSchema, type InsertSongRequest } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Music, Plus, Check, Search, Edit } from "lucide-react";
import { SongSearch } from "@/components/song-search";

const formSchema = insertSongRequestSchema.extend({
  requesterName: insertSongRequestSchema.shape.requesterName.min(1, "Name is required"),
  songTitle: insertSongRequestSchema.shape.songTitle.min(1, "Song title is required"),
  artist: insertSongRequestSchema.shape.artist.min(1, "Artist is required"),
});

export function SongRequestForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [submitted, setSubmitted] = useState(false);
  const [selectedSong, setSelectedSong] = useState<{ songTitle: string; artist: string; youtubeUrl?: string; youtubeThumbnail?: string; youtubeDuration?: string } | null>(null);
  const [requestMode, setRequestMode] = useState<'search' | 'manual'>('search');

  const form = useForm<InsertSongRequest>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      requesterName: "",
      songTitle: "",
      artist: "",
    },
  });

  const createRequestMutation = useMutation({
    mutationFn: async (data: InsertSongRequest & { youtubeUrl?: string; youtubeThumbnail?: string; youtubeDuration?: string }) => {
      const response = await apiRequest("POST", "/api/song-requests", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/song-requests"] });
      toast({
        title: "Request submitted!",
        description: "Your song has been added to the queue.",
      });
      form.reset();
      setSelectedSong(null);
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 2000);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to submit request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertSongRequest) => {
    if (requestMode === 'search' && selectedSong) {
      // Use selected song data
      createRequestMutation.mutate({
        requesterName: data.requesterName,
        songTitle: selectedSong.songTitle,
        artist: selectedSong.artist,
        youtubeUrl: selectedSong.youtubeUrl,
        youtubeThumbnail: selectedSong.youtubeThumbnail,
        youtubeDuration: selectedSong.youtubeDuration,
      });
    } else {
      // Manual entry
      createRequestMutation.mutate(data);
    }
  };

  const handleSongSelect = (song: { songTitle: string; artist: string; youtubeUrl: string; youtubeThumbnail: string; youtubeDuration: string }) => {
    setSelectedSong(song);
    // Auto-fill the form
    form.setValue('songTitle', song.songTitle);
    form.setValue('artist', song.artist);
  };

  const isFormValid = () => {
    const formData = form.getValues();
    if (!formData.requesterName?.trim()) return false;
    
    if (requestMode === 'search') {
      return !!selectedSong;
    } else {
      return !!(formData.songTitle?.trim() && formData.artist?.trim());
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="rounded-2xl border-club-light-gray backdrop-blur-[10px] bg-[rgba(45,45,45,0.8)]">
        <CardContent className="p-8">
          <h3 className="text-2xl font-bold mb-6 text-center text-white">Request a Song</h3>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="song-request-form">
              {/* Table Number Field */}
              <FormField
                control={form.control}
                name="requesterName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-300">Your table number</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Enter your table number"
                        className="bg-club-dark border-club-light-gray text-white placeholder-gray-400 focus:ring-2 focus:ring-club-cyan focus:border-transparent"
                        data-testid="input-requester-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Song Selection Mode */}
              <Tabs value={requestMode} onValueChange={(value) => setRequestMode(value as 'search' | 'manual')} className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-club-light-gray">
                  <TabsTrigger value="search" className="data-[state=active]:bg-club-cyan data-[state=active]:text-club-dark" data-testid="search-tab">
                    <Search className="h-4 w-4 mr-2" />
                    Search Songs
                  </TabsTrigger>
                  <TabsTrigger value="manual" className="data-[state=active]:bg-club-cyan data-[state=active]:text-club-dark" data-testid="manual-tab">
                    <Edit className="h-4 w-4 mr-2" />
                    Manual Entry
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="search" className="mt-6">
                  <SongSearch onSongSelect={handleSongSelect} selectedSong={selectedSong} />
                </TabsContent>
                
                <TabsContent value="manual" className="mt-6 space-y-4">
                  <FormField
                    control={form.control}
                    name="songTitle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-300">Song Title</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Song title"
                            className="bg-club-dark border-club-light-gray text-white placeholder-gray-400 focus:ring-2 focus:ring-club-cyan focus:border-transparent"
                            data-testid="input-song-title"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="artist"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-300">Artist</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Artist name"
                            className="bg-club-dark border-club-light-gray text-white placeholder-gray-400 focus:ring-2 focus:ring-club-cyan focus:border-transparent"
                            data-testid="input-artist"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </TabsContent>
              </Tabs>

              <Button
                type="submit"
                disabled={createRequestMutation.isPending || !isFormValid()}
                className={`w-full font-semibold py-4 rounded-lg transition-all duration-200 transform hover:scale-105 ${
                  submitted
                    ? "bg-green-500 text-white"
                    : "bg-gradient-to-r from-club-cyan to-club-purple text-club-dark hover:shadow-lg hover:shadow-club-cyan/25"
                }`}
                data-testid="button-submit-request"
              >
                {createRequestMutation.isPending ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </div>
                ) : submitted ? (
                  <div className="flex items-center">
                    <Check className="mr-2 h-4 w-4" />
                    Added!
                  </div>
                ) : (
                  <div className="flex items-center">
                    <Plus className="mr-2 h-4 w-4" />
                    Add to Queue
                  </div>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
