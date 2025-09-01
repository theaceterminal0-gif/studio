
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

const videoContainerId = "qr-reader";

export default function ScanPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [isScanning, setIsScanning] = useState(false);
    const [scanResult, setScanResult] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [cameraStatus, setCameraStatus] = useState<'idle' | 'requesting' | 'streaming'>('idle');

    const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
    const qrReaderElementRef = useRef<HTMLDivElement | null>(null);

    // Effect for handling successful scan
    useEffect(() => {
        if (scanResult) {
            handleScanSuccess(scanResult);
        }
    }, [scanResult]);

    // Effect for initializing and starting scanner
    useEffect(() => {
        if (!qrReaderElementRef.current || html5QrCodeRef.current) {
            return;
        }

        const qrScanner = new Html5Qrcode(qrReaderElementRef.current);
        html5QrCodeRef.current = qrScanner;

        const startScanner = async () => {
            setCameraStatus('requesting');
            setError(null);
            try {
                await qrScanner.start(
                    { facingMode: 'environment' },
                    {
                        fps: 10,
                        qrbox: qrCodeRegion,
                        aspectRatio: 1.0,
                    },
                    (decodedText: string, result: Html5QrcodeResult) => {
                        if (html5QrCodeRef.current?.isScanning) {
                            html5QrCodeRef.current.pause(true);
                        }
                        setScanResult(decodedText);
                    },
                    (errorMessage: string, error: Html5QrcodeError) => {
                        // Ignore continuous scan errors
                    }
                );
                setIsScanning(true);
                setCameraStatus('streaming');

            } catch (err: any) {
                if (err.name === 'NotAllowedError') {
                    setError('Camera access was denied. Please grant permission in your browser settings.');
                } else if (err.name === 'NotFoundError') {
                     setError("No cameras found. Please check your device settings.");
                } else {
                    setError(`Failed to start QR scanner: ${err?.message || 'Unknown error'}.`);
                }
                setIsScanning(false);
                setCameraStatus('idle');
            }
        };

        Html5Qrcode.getCameras()
            .then(cameras => {
                if (cameras && cameras.length) {
                    startScanner();
                } else {
                    setError("No cameras found. Please check your device settings.");
                    setCameraStatus('idle');
                }
            })
            .catch(err => {
                setError(`Failed to get camera list: ${err.message}`);
                setCameraStatus('idle');
            });


        return () => {
            if (html5QrCodeRef.current?.isScanning) {
                html5QrCodeRef.current.stop().catch(err => {
                    // This can fail if the scanner isn't running, which is fine on cleanup
                }).finally(() => {
                    html5QrCodeRef.current = null;
                    setIsScanning(false);
                    setCameraStatus('idle');
                });
            } else {
                 html5QrCodeRef.current = null;
            }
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
                        className="w-full aspect-square bg-muted rounded-lg border-dashed border-2 flex items-center justify-center overflow-hidden"
                    >
                         <div ref={qrReaderElementRef} style={{ width: '100%', height: '100%' }}>
                            {cameraStatus !== 'streaming' && (
                                <div className="text-center text-muted-foreground p-4 h-full flex flex-col justify-center">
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
