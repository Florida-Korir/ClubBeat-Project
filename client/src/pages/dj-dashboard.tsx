import { DJControls } from "@/components/dj-controls";
import { LiveQueue } from "@/components/live-queue";
import { useWebSocket } from "@/hooks/use-websocket";
import { useQueryClient } from "@tanstack/react-query";

export default function DJDashboard() {
  const queryClient = useQueryClient();

  // WebSocket for real-time updates
  useWebSocket((message) => {
    if (message.type === 'song-request-added' || 
        message.type === 'song-request-updated' || 
        message.type === 'song-request-deleted' ||
        message.type === 'votes-updated') {
      queryClient.invalidateQueries({ queryKey: ["/api/song-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    }
  });

  return (
    <div className="min-h-screen bg-club-dark">
      <DJControls />
      
      {/* DJ Queue Management */}
      <section className="py-6 px-4">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-xl font-bold mb-4 text-white">Pending Requests</h3>
          <LiveQueue isDashboard={true} />
        </div>
      </section>
    </div>
  );
}
