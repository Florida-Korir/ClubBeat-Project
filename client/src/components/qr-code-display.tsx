import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";

export function QRCodeDisplay() {
  const { data: qrData, isLoading } = useQuery({
    queryKey: ["/api/qr-code-url"],
  });

  if (isLoading) {
    return (
      <div className="inline-block bg-white p-6 rounded-2xl shadow-[0_0_20px_rgba(0,212,255,0.3)]">
        <Skeleton className="w-48 h-48" />
      </div>
    );
  }

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=192x192&data=${encodeURIComponent((qrData as any)?.url || '')}`;

  return (
    <div className="inline-block bg-white p-6 rounded-2xl shadow-[0_0_20px_rgba(0,212,255,0.3)]" data-testid="qr-code-container">
      <div className="w-48 h-48 flex items-center justify-center">
        <img 
          src={qrCodeUrl}
          alt="QR Code for ClubBeat song requests"
          className="w-full h-full object-contain"
          data-testid="qr-code-image"
        />
      </div>
    </div>
  );
}
