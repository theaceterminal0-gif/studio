
"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Html5Qrcode, Html5QrcodeError, Html5QrcodeResult } from 'html5-qrcode';
import { QrCode, VideoOff, Camera } from 'lucide-react';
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
    const [scanResult, setScanResult] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [cameraStatus, setCameraStatus] = useState<'idle' | 'requesting' | 'streaming'>('idle');

    const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
    const videoContainerId = "qr-reader";

    // Effect for handling successful scan
    useEffect(() => {
        if (scanResult) {
            handleScanSuccess(scanResult);
        }
    }, [scanResult]);

    // Effect for initializing and starting scanner
    useEffect(() => {
        if (typeof window === 'undefined' || html5QrCodeRef.current) {
            return;
        }

        const qrScanner = new Html5Qrcode(videoContainerId);
        html5QrCodeRef.current = qrScanner;

        const startScanner = async () => {
            setCameraStatus('requesting');
            setError(null);
            try {
                const cameras = await Html5Qrcode.getCameras();
                if (!cameras || cameras.length === 0) {
                    setError("No cameras found. Please check your device settings.");
                    setCameraStatus('idle');
                    return;
                }

                await qrScanner.start(
                    { facingMode: 'environment' },
                    {
                        fps: 10,
                        qrbox: qrCodeRegion,
                        aspectRatio: 1.0,
                    },
                    (decodedText: string, result: Html5QrcodeResult) => {
                        qrScanner.pause(true); // Pause scanning on success
                        setScanResult(decodedText);
                    },
                    (errorMessage: string, error: Html5QrcodeError) => {
                        // Ignore continuous scan errors
                    }
                );
                setIsScanning(true);
                setCameraStatus('streaming');

            } catch (err: any) {
                setError(`Failed to start QR scanner: ${err?.message || 'Unknown error'}. Please ensure camera permissions are granted.`);
                setIsScanning(false);
                setCameraStatus('idle');
            }
        };

        startScanner();

        return () => {
            qrScanner.stop().catch(err => {
                // This can fail if the scanner isn't running, which is fine on cleanup
            }).finally(() => {
                html5QrCodeRef.current = null;
                setIsScanning(false);
                setCameraStatus('idle');
            });
        };
    }, []);
    
    const handleScanSuccess = (decodedText: string) => {
        if (!isScanning) return; // Prevent multiple navigations
        
        setIsScanning(false); // Stop further processing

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
        <div className="flex justify-center items-center h-full p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <QrCode className="h-6 w-6" /> Ticket Validator
                    </CardTitle>
                    <CardDescription>
                        Point your camera at a passenger's ticket QR code to verify it.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div 
                        id={videoContainerId} 
                        className="w-full aspect-square bg-muted rounded-lg border-dashed border-2 flex items-center justify-center overflow-hidden"
                    >
                         {cameraStatus !== 'streaming' && (
                            <div className="text-center text-muted-foreground p-4">
                                {cameraStatus === 'requesting' ? (
                                    <>
                                        <Camera className="mx-auto h-12 w-12 animate-pulse" />
                                        <p className="mt-2">Requesting Camera Access...</p>
                                    </>
                                ) : (
                                    <>
                                        <VideoOff className="mx-auto h-12 w-12" />
                                        <p className="mt-2">Camera is off or unavailable.</p>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {error && (
                        <Alert variant="destructive">
                            <AlertTitle>Camera Error</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
