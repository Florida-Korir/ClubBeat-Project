export interface YouTubePreview {
  title: string;
  thumbnail: string;
  duration: string;
  url: string;
}

export function extractYouTubeData(youtubeUrl?: string, youtubeThumbnail?: string, youtubeDuration?: string): YouTubePreview | null {
  if (!youtubeUrl) return null;
  
  return {
    title: 'YouTube Preview',
    thumbnail: youtubeThumbnail || '',
    duration: youtubeDuration || '',
    url: youtubeUrl,
  };
}
