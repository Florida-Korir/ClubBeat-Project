import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, Users, Music, Play, Trash2, SortDesc } from "lucide-react";

interface DJStats {
  totalRequests: number;
  totalVotes: number;
  activeUsers: number;
}

export function DJControls() {
  const { data: stats, isLoading } = useQuery<DJStats>({
    queryKey: ["/api/stats"],
    refetchInterval: 10000,
  });

  return (
    <>
      {/* Dashboard Header */}
      <section className="py-6 px-4 bg-club-gray border-b border-club-light-gray">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
            <div>
              <h2 className="text-3xl font-bold text-white">DJ Dashboard</h2>
              <p className="text-gray-400">Manage song requests and control the queue</p>
            </div>
            
            {/* Stats */}
            {!isLoading && stats && (
              <div className="flex space-x-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-club-cyan" data-testid="stats-total-requests">{stats.totalRequests}</div>
                  <div className="text-xs text-gray-400">Total Requests</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-club-purple" data-testid="stats-total-votes">{stats.totalVotes}</div>
                  <div className="text-xs text-gray-400">Total Votes</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-500" data-testid="stats-active-users">{stats.activeUsers}</div>
                  <div className="text-xs text-gray-400">Active Users</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Controls & Filters */}
      <section className="py-4 px-4 bg-club-light-gray border-b border-club-light-gray">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Filter Options */}
            <div className="flex items-center space-x-4">
              <Select defaultValue="all">
                <SelectTrigger className="w-40 bg-club-dark border-club-light-gray text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-club-dark border-club-light-gray text-white">
                  <SelectItem value="all">All Requests</SelectItem>
                  <SelectItem value="top-voted">Top Voted</SelectItem>
                  <SelectItem value="recent">Recent</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
              
              <Button
                variant="secondary"
                className="bg-club-cyan text-club-dark hover:bg-club-cyan/90"
                data-testid="sort-by-votes-button"
              >
                <SortDesc className="h-4 w-4 mr-2" />
                Sort by Votes
              </Button>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center space-x-2">
              <Button
                className="bg-green-600 hover:bg-green-700"
                data-testid="play-next-button"
              >
                <Play className="h-4 w-4 mr-2" />
                Play Next
              </Button>
              <Button
                variant="destructive"
                className="bg-red-600 hover:bg-red-700"
                data-testid="clear-queue-button"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear Queue
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
