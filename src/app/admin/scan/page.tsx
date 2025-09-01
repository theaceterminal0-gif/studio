
"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Html5Qrcode } from 'html5-qrcode';
import { QrCode, VideoOff } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

const qrCodeRegion = {
    width: 250,
    height: 250
};

export default function ScanPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [isScanning, setIsScanning] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
    const videoRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!videoRef.current) return;

        if (!html5QrCodeRef.current) {
            html5QrCodeRef.current = new Html5Qrcode(videoRef.current.id);
        }

        const startScanner = async () => {
            try {
                await html5QrCodeRef.current?.start(
                    { facingMode: 'environment' },
                    {
                        fps: 10,
                        qrbox: qrCodeRegion,
                        aspectRatio: 1.0,
                    },
                    (decodedText) => {
                        handleScanSuccess(decodedText);
                    },
                    (errorMessage) => {
                        // handle scan failure, usually better to ignore
                    }
                );
                setIsScanning(true);
                setError(null);
            } catch (err) {
                 if (err instanceof Error) {
                    setError(`Failed to start QR scanner: ${err.message}. Please ensure camera permissions are granted.`);
                } else {
                    setError("An unknown error occurred while starting the scanner.");
                }
                setIsScanning(false);
            }
        };

        const stopScanner = () => {
            if (html5QrCodeRef.current && isScanning) {
                html5QrCodeRef.current.stop().catch(err => {
                    console.error("Failed to stop scanner:", err);
                });
                setIsScanning(false);
            }
        };

        if (isScanning) {
            startScanner();
        }

        return () => {
           stopScanner();
        };

    }, [isScanning]);
    
    const handleScanSuccess = (decodedText: string) => {
        if (html5QrCodeRef.current && isScanning) {
            html5QrCodeRef.current.stop().catch(err => console.error("Error stopping scanner on success", err));
        }
        setIsScanning(false);

        try {
            const url = new URL(decodedText);
            const pathSegments = url.pathname.split('/');
            
            if (pathSegments.length > 0 && pathSegments[1] === 'confirmation') {
                const bookingId = pathSegments[2];
                if (bookingId) {
                    toast({ title: "QR Code Scanned!", description: `Verifying booking ID: ${bookingId}` });
                    router.push(`/verify/${bookingId}`);
                    return;
                }
            }
            throw new Error("QR code does not contain a valid booking URL.");

        } catch (e) {
            if (e instanceof Error) {
                setError(`Invalid QR Code: ${e.message}`);
            } else {
                setError("An unknown error occurred while decoding the QR code.");
            }
        }
    };


    return (
        <div className="flex justify-center items-center h-full">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <QrCode className="h-6 w-6" /> Ticket Validator
                    </CardTitle>
                    <CardDescription>
                        Point the camera at a passenger's ticket QR code to verify its status.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div 
                        id="qr-reader" 
                        ref={videoRef}
                        className="w-full aspect-square bg-muted rounded-lg border-dashed border-2 flex items-center justify-center overflow-hidden"
                    >
                        {!isScanning && (
                            <div className="text-center text-muted-foreground p-4">
                                <VideoOff className="mx-auto h-12 w-12" />
                                <p className="mt-2">Camera is off. Click below to start scanning.</p>
                            </div>
                        )}
                    </div>

                    {error && (
                        <Alert variant="destructive">
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    
                    <Button 
                        onClick={() => setIsScanning(prev => !prev)} 
                        className="w-full h-12 text-lg"
                        variant={isScanning ? "destructive" : "default"}
                    >
                        {isScanning ? 'Stop Scanning' : 'Start Scanning'}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
