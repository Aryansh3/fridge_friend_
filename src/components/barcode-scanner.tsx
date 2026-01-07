
'use client';
import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Camera } from 'lucide-react';

type BarcodeScannerProps = {
  onScanSuccess: (item: { name: string; category: string }) => void;
};

export function BarcodeScanner({ onScanSuccess }: BarcodeScannerProps) {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast({
          variant: 'destructive',
          title: 'Camera Not Supported',
          description:
            'Your browser does not support camera access. Please use a different browser.',
        });
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description:
            'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    };

    getCameraPermission();
    
    return () => {
      // Stop camera stream when component unmounts
      if (videoRef.current && videoRef.current.srcObject) {
         const stream = videoRef.current.srcObject as MediaStream;
         stream.getTracks().forEach(track => track.stop());
      }
    }
  }, [toast]);

  const handleSimulateScan = () => {
    // In a real app, this would be triggered by a barcode detection library
    onScanSuccess({ name: 'Scanned Soda', category: 'Cold Drinks' });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Camera />
          Scan Barcode
        </DialogTitle>
        <DialogDescription>
          Position the item's barcode within the frame.
        </DialogDescription>
      </DialogHeader>
      <div className="my-4">
        <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted playsInline/>
        {hasCameraPermission === false && (
          <Alert variant="destructive" className="mt-4">
            <AlertTitle>Camera Access Required</AlertTitle>
            <AlertDescription>
              Please allow camera access in your browser to use the scanner.
            </AlertDescription>
          </Alert>
        )}
      </div>
      <DialogFooter>
        <Button
          onClick={handleSimulateScan}
          disabled={!hasCameraPermission}
        >
          Simulate Scan
        </Button>
      </DialogFooter>
    </>
  );
}
