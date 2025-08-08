import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insertFeedbackSchema, type InsertFeedback } from "@shared/schema";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquare } from "lucide-react";

const feedbackSchema = insertFeedbackSchema.extend({
  submitter: insertFeedbackSchema.shape.submitter.min(1, "Table number is required"),
  title: insertFeedbackSchema.shape.title.min(1, "Title is required"),
  description: insertFeedbackSchema.shape.description.min(10, "Please provide more details (at least 10 characters)"),
});

interface FeedbackDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FeedbackDialog({ isOpen, onClose }: FeedbackDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertFeedback>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      submitter: "",
      type: "suggestion",
      title: "",
      description: "",
    },
  });

  const submitFeedbackMutation = useMutation({
    mutationFn: async (data: InsertFeedback) => {
      const response = await apiRequest("POST", "/api/feedback", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/feedback"] });
      toast({
        title: "Feedback submitted!",
        description: "Thank you for helping us improve ClubBeat!",
      });
      form.reset();
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertFeedback) => {
    submitFeedbackMutation.mutate(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-club-gray border-club-light-gray text-white max-w-md" data-testid="feedback-dialog">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center">
            <MessageSquare className="h-5 w-5 mr-2 text-club-cyan" />
            Send Feedback
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Help us improve your ClubBeat experience
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="submitter"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-300">Table Number</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Your table number"
                      className="bg-club-dark border-club-light-gray text-white"
                      data-testid="feedback-table-input"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-300">Feedback Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-club-dark border-club-light-gray text-white" data-testid="feedback-type-select">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-club-dark border-club-light-gray text-white">
                      <SelectItem value="suggestion">💡 Suggestion</SelectItem>
                      <SelectItem value="complaint">⚠️ Issue/Complaint</SelectItem>
                      <SelectItem value="compliment">❤️ Compliment</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-300">Title</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Brief summary of your feedback"
                      className="bg-club-dark border-club-light-gray text-white"
                      data-testid="feedback-title-input"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-300">Details</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Please provide details about your feedback..."
                      className="bg-club-dark border-club-light-gray text-white resize-none"
                      rows={4}
                      data-testid="feedback-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="flex space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="border-club-light-gray text-gray-300 hover:bg-club-light-gray"
                data-testid="cancel-feedback-button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitFeedbackMutation.isPending}
                className="bg-club-cyan text-club-dark hover:bg-club-cyan/90"
                data-testid="submit-feedback-button"
              >
                {submitFeedbackMutation.isPending ? "Submitting..." : "Submit Feedback"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}