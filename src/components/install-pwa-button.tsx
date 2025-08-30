
"use client";

import { useState, useEffect } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: Array<string>;
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export function InstallPwaButton() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  useEffect(() => {
    if (prompt) {
      // Use a timeout to ensure the toast appears after the initial page load animation (if any)
      const timer = setTimeout(() => {
        toast({
          title: "Install Yatra Suraksha App",
          description: "Get a faster, app-like experience on your device.",
          duration: 10000, // Show for 10 seconds
          action: (
            <Button
              onClick={() => handleInstallClick()}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Download className="mr-2 h-4 w-4" />
              Install
            </Button>
          ),
        });
      }, 3000); // 3-second delay
      
      return () => clearTimeout(timer);
    }
  }, [prompt, toast]);


  const handleInstallClick = () => {
    if (!prompt) return;
    prompt.prompt();
    prompt.userChoice.then(() => {
      setPrompt(null);
    });
  };

  // This component no longer renders a visible button itself, it just triggers the toast.
  // Returning null as the toast system handles the UI.
  return null;
}
