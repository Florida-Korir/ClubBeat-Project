interface YouTubeSearchResult {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
  duration: string;
  url: string;
}

export class YouTubeService {
  private apiKey: string;
  
  constructor() {
    this.apiKey = process.env.YOUTUBE_API_KEY || process.env.GOOGLE_API_KEY || '';
    if (!this.apiKey) {
      console.warn('YouTube API key not found. YouTube integration will be limited.');
    }
  }
  
  async searchSongs(query: string, maxResults: number = 10): Promise<YouTubeSearchResult[] | null> {
    if (!this.apiKey) {
      return null;
    }
    
    try {
      // Search for videos
      const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&videoCategoryId=10&maxResults=${maxResults}&key=${this.apiKey}`;
      const searchResponse = await fetch(searchUrl);
      
      if (!searchResponse.ok) {
        throw new Error(`YouTube search failed: ${searchResponse.statusText}`);
      }
      
      const searchData = await searchResponse.json();
      
      if (!searchData.items || searchData.items.length === 0) {
        return [];
      }
      
      // Get video details for durations
      const videoIds = searchData.items.map((item: any) => item.id.videoId).join(',');
      const detailsUrl = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${videoIds}&key=${this.apiKey}`;
      const detailsResponse = await fetch(detailsUrl);
      
      if (!detailsResponse.ok) {
        throw new Error(`YouTube details failed: ${detailsResponse.statusText}`);
      }
      
      const detailsData = await detailsResponse.json();
      
      return searchData.items.map((video: any, index: number) => {
        const duration = this.parseDuration(detailsData.items[index]?.contentDetails?.duration || 'PT0M0S');
        
        return {
          id: video.id.videoId,
          title: video.snippet.title,
          channelTitle: video.snippet.channelTitle,
          thumbnail: video.snippet.thumbnails.medium?.url || video.snippet.thumbnails.default?.url || '',
          duration: duration,
          url: `https://www.youtube.com/watch?v=${video.id.videoId}`,
        };
      });
    } catch (error) {
      console.error('YouTube API error:', error);
      return null;
    }
  }

  async searchSong(query: string): Promise<YouTubeSearchResult | null> {
    if (!this.apiKey) {
      return null;
    }
    
    try {
      // Search for videos
      const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=1&key=${this.apiKey}`;
      const searchResponse = await fetch(searchUrl);
      
      if (!searchResponse.ok) {
        throw new Error(`YouTube search failed: ${searchResponse.statusText}`);
      }
      
      const searchData = await searchResponse.json();
      
      if (!searchData.items || searchData.items.length === 0) {
        return null;
      }
      
      const video = searchData.items[0];
      
      // Get video details for duration
      const detailsUrl = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${video.id.videoId}&key=${this.apiKey}`;
      const detailsResponse = await fetch(detailsUrl);
      
      if (!detailsResponse.ok) {
        throw new Error(`YouTube details failed: ${detailsResponse.statusText}`);
      }
      
      const detailsData = await detailsResponse.json();
      const duration = this.parseDuration(detailsData.items[0]?.contentDetails?.duration || 'PT0M0S');
      
      return {
        id: video.id.videoId,
        title: video.snippet.title,
        channelTitle: video.snippet.channelTitle,
        thumbnail: video.snippet.thumbnails.medium?.url || video.snippet.thumbnails.default?.url || '',
        duration: duration,
        url: `https://www.youtube.com/watch?v=${video.id.videoId}`,
      };
    } catch (error) {
      console.error('YouTube API error:', error);
      return null;
    }
  }
  
  private parseDuration(duration: string): string {
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return '0:00';
    
    const hours = parseInt(match[1] || '0');
    const minutes = parseInt(match[2] || '0');
    const seconds = parseInt(match[3] || '0');
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
  }
}

export const youTubeService = new YouTubeService();
