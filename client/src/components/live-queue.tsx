import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type SongRequestWithVotes } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Heart, Play, Youtube, Clock, AlertTriangle } from "lucide-react";
import { extractYouTubeData } from "@/lib/youtube";
import { formatDistanceToNow } from "date-fns";
import { DJFeedbackDialog } from "@/components/dj-feedback-dialog";

interface LiveQueueProps {
  isDashboard?: boolean;
}

export function LiveQueue({ isDashboard = false }: LiveQueueProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedSongForFeedback, setSelectedSongForFeedback] = useState<SongRequestWithVotes | null>(null);

  const { data: requests, isLoading } = useQuery<SongRequestWithVotes[]>({
    queryKey: ["/api/song-requests"],
    refetchInterval: 5000,
  });

  const voteMutation = useMutation({
    mutationFn: async (songRequestId: string) => {
      const response = await apiRequest("POST", "/api/votes", { songRequestId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/song-requests"] });
      toast({
        title: "Vote added!",
        description: "Thanks for voting!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message.includes("already voted") 
          ? "You've already voted for this song" 
          : "Failed to vote. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest("PUT", `/api/song-requests/${id}/status`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/song-requests"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/song-requests/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/song-requests"] });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!requests || requests.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-400 text-lg">No song requests yet</div>
        <p className="text-gray-500 text-sm mt-2">Be the first to request a song!</p>
      </div>
    );
  }

  const currentlyPlaying = requests.find(r => r.status === 'playing');
  const pendingRequests = requests.filter(r => r.status === 'pending');
  const dismissedRequests = requests.filter(r => r.status === 'dismissed' && r.djFeedback);

  const handleVote = (songRequestId: string) => {
    voteMutation.mutate(songRequestId);
  };

  const handleStatusUpdate = (id: string, status: string) => {
    updateStatusMutation.mutate({ id, status });
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleFeedbackDismiss = (request: SongRequestWithVotes) => {
    setSelectedSongForFeedback(request);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-white">Live Queue</h3>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-400">Live Updates</span>
        </div>
      </div>

      {/* Currently Playing */}
      {currentlyPlaying && (
        <Card className="rounded-2xl p-6 border border-club-cyan/30 mb-6 backdrop-blur-[10px] bg-[rgba(45,45,45,0.8)] shadow-[0_0_20px_rgba(0,212,255,0.3)]">
          <div className="flex items-center space-x-2 mb-3">
            <Play className="h-4 w-4 text-club-cyan" />
            <span className="text-sm font-medium text-club-cyan">NOW PLAYING</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h4 className="font-semibold text-lg text-white" data-testid="current-song-title">{currentlyPlaying.songTitle}</h4>
              <p className="text-gray-400" data-testid="current-song-artist">{currentlyPlaying.artist}</p>
              <p className="text-sm text-gray-500">
                Requested by <span data-testid="current-song-requester">{currentlyPlaying.requesterName}</span>
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-1 text-club-cyan">
                <Heart className="h-4 w-4" />
                <span data-testid="current-song-votes">{currentlyPlaying.voteCount}</span>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Queue Items */}
      <div className="space-y-4">
        {pendingRequests.map((request, index) => {
          const youtubeData = extractYouTubeData(request.youtubeUrl || undefined, request.youtubeThumbnail || undefined, request.youtubeDuration || undefined);
          
          return (
            <Card key={request.id} className="rounded-xl p-4 border border-club-light-gray hover:border-club-cyan/30 transition-all duration-200 backdrop-blur-[10px] bg-[rgba(45,45,45,0.8)]">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <Badge variant="secondary" className="bg-club-light-gray text-gray-300">
                      #{index + 1}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <h4 className="font-medium text-white" data-testid={`song-title-${request.id}`}>{request.songTitle}</h4>
                  <p className="text-gray-400 text-sm" data-testid={`song-artist-${request.id}`}>{request.artist}</p>
                  <p className="text-xs text-gray-500">
                    Requested by <span data-testid={`song-requester-${request.id}`}>{request.requesterName}</span>
                  </p>
                </div>

                <div className="flex items-center space-x-4">
                  {/* YouTube Preview */}
                  {youtubeData && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-400 hover:text-red-500"
                      onClick={() => window.open(youtubeData.url, '_blank')}
                      data-testid={`youtube-link-${request.id}`}
                    >
                      <Youtube className="h-4 w-4" />
                    </Button>
                  )}

                  {!isDashboard ? (
                    /* Vote Button for User View */
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleVote(request.id)}
                      disabled={voteMutation.isPending}
                      className="bg-club-light-gray hover:bg-club-cyan/20 transition-all duration-200 hover:scale-105"
                      data-testid={`vote-button-${request.id}`}
                    >
                      <Heart className="h-4 w-4 text-club-cyan mr-2" />
                      <span className="font-medium">{request.voteCount}</span>
                    </Button>
                  ) : (
                    /* DJ Controls */
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center space-x-2 bg-club-light-gray px-3 py-2 rounded-lg">
                        <Heart className="h-4 w-4 text-club-cyan" />
                        <span className="font-medium">{request.voteCount}</span>
                      </div>
                      
                      <Button
                        size="sm"
                        onClick={() => handleStatusUpdate(request.id, 'playing')}
                        disabled={updateStatusMutation.isPending}
                        className="bg-green-600 hover:bg-green-700"
                        data-testid={`play-button-${request.id}`}
                      >
                        <Play className="h-3 w-3 mr-1" />
                        Play
                      </Button>
                      
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleFeedbackDismiss(request)}
                        disabled={deleteMutation.isPending}
                        className="bg-red-600 hover:bg-red-700"
                        data-testid={`dismiss-button-${request.id}`}
                      >
                        <span className="mr-1">×</span>
                        Dismiss
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Dismissed Requests with Feedback (for users) */}
      {!isDashboard && dismissedRequests.length > 0 && (
        <div className="mt-8">
          <h4 className="text-lg font-semibold text-white mb-4">DJ Feedback</h4>
          <div className="space-y-3">
            {dismissedRequests.map((request) => (
              <Alert key={request.id} className="border-red-500/30 bg-red-500/10">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                <AlertDescription className="text-white">
                  <div className="font-medium">
                    "{request.songTitle}" by {request.artist}
                  </div>
                  <div className="text-sm text-gray-400 mt-1">
                    Requested by {request.requesterName}
                  </div>
                  <div className="text-sm text-red-300 mt-2">
                    <strong>DJ Feedback:</strong> {request.djFeedback}
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        </div>
      )}

      {/* DJ Feedback Dialog */}
      {selectedSongForFeedback && (
        <DJFeedbackDialog
          isOpen={!!selectedSongForFeedback}
          onClose={() => setSelectedSongForFeedback(null)}
          songRequest={{
            id: selectedSongForFeedback.id,
            songTitle: selectedSongForFeedback.songTitle,
            artist: selectedSongForFeedback.artist,
            requesterName: selectedSongForFeedback.requesterName,
          }}
        />
      )}
    </div>
  );
}
