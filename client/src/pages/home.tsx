import { QRCodeDisplay } from "@/components/qr-code-display";
import { SongRequestForm } from "@/components/song-request-form";
import { LiveQueue } from "@/components/live-queue";
import { useWebSocket } from "@/hooks/use-websocket";
import { useQueryClient } from "@tanstack/react-query";
import { Music } from "lucide-react";

export default function Home() {
  const queryClient = useQueryClient();

  // WebSocket for real-time updates
  useWebSocket((message) => {
    if (message.type === 'song-request-added' || 
        message.type === 'song-request-updated' || 
        message.type === 'song-request-deleted' ||
        message.type === 'votes-updated') {
      queryClient.invalidateQueries({ queryKey: ["/api/song-requests"] });
    }
  });

  return (
    <div className="min-h-screen bg-club-dark">
      {/* Hero Section with QR Code */}
      <section className="relative py-12 px-4">
        {/* Club atmosphere background */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080" 
            alt="Club atmosphere with DJ and crowd" 
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-club-dark/80 to-club-dark/90"></div>
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-club-cyan to-club-purple bg-clip-text text-transparent">
            Request Your Beat
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Scan the QR code or use the form below to request your favorite tracks. Vote for songs and watch the live queue!
          </p>
          
          {/* QR Code Display */}
          <QRCodeDisplay />
          
          <p className="text-sm text-gray-400 mt-4">
            <Music className="inline h-4 w-4 mr-2" />
            Scan with your phone camera
          </p>
        </div>
      </section>

      {/* Song Request Form */}
      <section className="py-8 px-4">
        <SongRequestForm />
      </section>

      {/* Live Queue */}
      <section className="py-8 px-4">
        <LiveQueue />
      </section>
    </div>
  );
}
