import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface DJFeedbackDialogProps {
  isOpen: boolean;
  onClose: () => void;
  songRequest: {
    id: string;
    songTitle: string;
    artist: string;
    requesterName: string;
  };
}

export function DJFeedbackDialog({ isOpen, onClose, songRequest }: DJFeedbackDialogProps) {
  const [feedback, setFeedback] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const dismissWithFeedbackMutation = useMutation({
    mutationFn: async ({ id, djFeedback }: { id: string; djFeedback: string }) => {
      const response = await apiRequest("PUT", `/api/song-requests/${id}/status`, { 
        status: 'dismissed', 
        djFeedback 
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/song-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Song dismissed with feedback",
        description: "The requester will see your feedback.",
      });
      onClose();
      setFeedback("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to dismiss song with feedback.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (feedback.trim()) {
      dismissWithFeedbackMutation.mutate({ id: songRequest.id, djFeedback: feedback.trim() });
    }
  };

  const handleDismissWithoutFeedback = () => {
    dismissWithFeedbackMutation.mutate({ id: songRequest.id, djFeedback: "" });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-club-gray border-club-light-gray text-white max-w-md" data-testid="dj-feedback-dialog">
        <DialogHeader>
          <DialogTitle className="text-xl">Dismiss Song Request</DialogTitle>
          <DialogDescription className="text-gray-400">
            Provide feedback to <strong>{songRequest.requesterName}</strong> about why "{songRequest.songTitle}" by {songRequest.artist} can't be played.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="feedback" className="text-sm font-medium text-gray-300">
              Feedback (optional)
            </Label>
            <Textarea
              id="feedback"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="e.g., Song not available, explicit content, or technical issues..."
              className="mt-2 bg-club-dark border-club-light-gray text-white placeholder-gray-400 resize-none"
              rows={4}
              data-testid="feedback-textarea"
            />
          </div>
        </div>

        <DialogFooter className="flex space-x-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-club-light-gray text-gray-300 hover:bg-club-light-gray"
            data-testid="cancel-button"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDismissWithoutFeedback}
            disabled={dismissWithFeedbackMutation.isPending}
            className="bg-red-600 hover:bg-red-700"
            data-testid="dismiss-without-feedback-button"
          >
            Dismiss Without Feedback
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={dismissWithFeedbackMutation.isPending || !feedback.trim()}
            className="bg-club-cyan text-club-dark hover:bg-club-cyan/90"
            data-testid="dismiss-with-feedback-button"
          >
            {dismissWithFeedbackMutation.isPending ? "Dismissing..." : "Dismiss with Feedback"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}