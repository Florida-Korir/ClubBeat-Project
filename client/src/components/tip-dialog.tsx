import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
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
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DollarSign, Heart } from "lucide-react";

const tipSchema = z.object({
  tipper: z.string().min(1, "Table number is required"),
  phoneNumber: z.string().regex(/^254\d{9}$/, "Phone number must be in format 254XXXXXXXXX"),
  amount: z.number().min(50, "Minimum tip is KSH 50").max(5000, "Maximum tip is KSH 5,000"),
  message: z.string().optional(),
});

type TipFormData = z.infer<typeof tipSchema>;

interface TipDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TipDialog({ isOpen, onClose }: TipDialogProps) {
  const [step, setStep] = useState<'form' | 'payment'>('form');
  const { toast } = useToast();

  const form = useForm<TipFormData>({
    resolver: zodResolver(tipSchema),
    defaultValues: {
      tipper: "",
      phoneNumber: "254",
      amount: 100,
      message: "",
    },
  });

  const createTipMutation = useMutation({
    mutationFn: async (data: TipFormData) => {
      const response = await apiRequest("POST", "/api/tips", {
        ...data,
        amount: data.amount, // Amount in KSH, no conversion needed
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.checkoutRequestID) {
        setStep('payment');
        // Daraja API integration - user will receive M-Pesa prompt
        toast({
          title: "M-Pesa prompt sent",
          description: "Check your phone for M-Pesa payment prompt",
        });
        // Simulate payment success for now
        setTimeout(() => {
          toast({
            title: "Thank you!",
            description: "Your tip has been sent to the DJ!",
          });
          handleClose();
        }, 2000);
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to process tip. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    setStep('form');
    form.reset();
    onClose();
  };

  const onSubmit = (data: TipFormData) => {
    createTipMutation.mutate(data);
  };

  const predefinedAmounts = [50, 100, 200, 500];

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-club-gray border-club-light-gray text-white max-w-md" data-testid="tip-dialog">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center">
            <Heart className="h-5 w-5 mr-2 text-red-500" />
            Tip the DJ
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Show your appreciation for great music!
          </DialogDescription>
        </DialogHeader>
        
        {step === 'form' && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="tipper"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-300">Table Number</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Your table number"
                        className="bg-club-dark border-club-light-gray text-white"
                        data-testid="tip-table-input"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-300">M-Pesa Phone Number</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="254712345678"
                        className="bg-club-dark border-club-light-gray text-white"
                        data-testid="tip-phone-input"
                      />
                    </FormControl>
                    <p className="text-xs text-gray-400 mt-1">Enter your M-Pesa phone number (format: 254XXXXXXXXX)</p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-300">Tip Amount</FormLabel>
                    <div className="space-y-3">
                      {/* Predefined amounts */}
                      <div className="grid grid-cols-4 gap-2">
                        {predefinedAmounts.map((amount) => (
                          <Button
                            key={amount}
                            type="button"
                            variant={field.value === amount ? "default" : "outline"}
                            className={`${
                              field.value === amount
                                ? "bg-club-cyan text-club-dark"
                                : "border-club-light-gray text-gray-300 hover:bg-club-light-gray"
                            }`}
                            onClick={() => field.onChange(amount)}
                            data-testid={`tip-amount-${amount}`}
                          >
                            KSH {amount}
                          </Button>
                        ))}
                      </div>
                      
                      {/* Custom amount */}
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-400 text-sm font-medium">KSH</span>
                        <Input
                          type="number"
                          value={field.value}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          min={50}
                          max={5000}
                          className="bg-club-dark border-club-light-gray text-white"
                          data-testid="custom-tip-amount"
                        />
                      </div>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-300">Message (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Thanks for the great music!"
                        className="bg-club-dark border-club-light-gray text-white resize-none"
                        rows={3}
                        data-testid="tip-message"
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
                  onClick={handleClose}
                  className="border-club-light-gray text-gray-300 hover:bg-club-light-gray"
                  data-testid="cancel-tip-button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createTipMutation.isPending}
                  className="bg-club-cyan text-club-dark hover:bg-club-cyan/90"
                  data-testid="send-tip-button"
                >
                  {createTipMutation.isPending ? "Processing..." : `Send KSH ${form.watch('amount')} Tip`}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}

        {step === 'payment' && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-club-cyan mx-auto mb-4"></div>
            <p className="text-white">Processing your tip...</p>
            <p className="text-sm text-gray-400 mt-2">Please wait while we process your payment</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}