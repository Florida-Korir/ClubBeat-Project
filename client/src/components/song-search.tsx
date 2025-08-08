import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Play, Clock, Check } from "lucide-react";

interface YouTubeSong {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
  duration: string;
  url: string;
}

interface SongSearchProps {
  onSongSelect: (song: { songTitle: string; artist: string; youtubeUrl: string; youtubeThumbnail: string; youtubeDuration: string }) => void;
  selectedSong?: { songTitle: string; artist: string } | null;
}

export function SongSearch({ onSongSelect, selectedSong }: SongSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const { data: searchResults, isLoading, refetch } = useQuery<YouTubeSong[]>({
    queryKey: ["/api/search-songs", searchQuery],
    enabled: false,
  });

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      setHasSearched(true);
      await refetch();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleSongSelect = (song: YouTubeSong) => {
    // Extract artist from channel title or use a generic format
    const artist = song.channelTitle.replace(/VEVO|Records|Music|Official/gi, '').trim() || song.channelTitle;
    
    onSongSelect({
      songTitle: song.title,
      artist: artist,
      youtubeUrl: song.url,
      youtubeThumbnail: song.thumbnail,
      youtubeDuration: song.duration,
    });
  };

  const isSelected = (song: YouTubeSong) => {
    return selectedSong?.songTitle === song.title;
  };

  return (
    <div className="space-y-6">
      {/* Search Input */}
      <div className="flex space-x-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Search for songs (e.g., 'Blinding Lights The Weeknd')"
            className="pl-10 bg-club-dark border-club-light-gray text-white placeholder-gray-400 focus:ring-2 focus:ring-club-cyan focus:border-transparent"
            data-testid="song-search-input"
          />
        </div>
        <Button
          onClick={handleSearch}
          disabled={!searchQuery.trim() || isLoading}
          className="bg-club-cyan text-club-dark hover:bg-club-cyan/90"
          data-testid="search-button"
        >
          {isLoading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-club-dark"></div>
          ) : (
            <Search className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Search Results */}
      {isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      )}

      {hasSearched && !isLoading && (!searchResults || searchResults.length === 0) && (
        <div className="text-center py-8">
          <div className="text-gray-400 text-lg">No songs found</div>
          <p className="text-gray-500 text-sm mt-2">Try different search terms</p>
        </div>
      )}

      {searchResults && searchResults.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-lg font-semibold text-white">Search Results</h4>
          {searchResults.map((song) => (
            <Card
              key={song.id}
              className={`p-4 cursor-pointer transition-all duration-200 border ${
                isSelected(song) 
                  ? 'border-club-cyan bg-club-cyan/10' 
                  : 'border-club-light-gray hover:border-club-cyan/50 bg-club-gray'
              }`}
              onClick={() => handleSongSelect(song)}
              data-testid={`song-result-${song.id}`}
            >
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <img
                    src={song.thumbnail}
                    alt={song.title}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                    {isSelected(song) ? (
                      <Check className="h-6 w-6 text-club-cyan" />
                    ) : (
                      <Play className="h-4 w-4 text-white" />
                    )}
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h5 className="font-medium text-white truncate" title={song.title}>
                    {song.title}
                  </h5>
                  <p className="text-sm text-gray-400 truncate" title={song.channelTitle}>
                    {song.channelTitle}
                  </p>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge variant="secondary" className="bg-club-light-gray text-gray-300 text-xs">
                      <Clock className="h-3 w-3 mr-1" />
                      {song.duration}
                    </Badge>
                  </div>
                </div>

                {isSelected(song) && (
                  <div className="text-club-cyan font-medium text-sm">
                    Selected
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {selectedSong && (
        <div className="p-4 bg-club-cyan/10 border border-club-cyan rounded-lg">
          <div className="flex items-center space-x-2 text-club-cyan">
            <Check className="h-4 w-4" />
            <span className="font-medium">Selected:</span>
          </div>
          <p className="text-white mt-1">
            <strong>{selectedSong.songTitle}</strong> by {selectedSong.artist}
          </p>
        </div>
      )}
    </div>
  );
}