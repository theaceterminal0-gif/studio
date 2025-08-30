
"use client";

import Link from "next/link";
import { Ticket, LogOut, User, Bus } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/firebase";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "../ui/skeleton";
import { InstallPwaButton } from "../install-pwa-button";

export function MainHeader() {
  const { user, loading } = useAuth();

  const handleLogout = () => {
    auth.signOut();
  };
  
  if (loading) {
      return (
          <header className="flex justify-between items-center">
             <div className="flex items-center gap-2">
                <Skeleton className="h-10 w-10 rounded-full" />
                <Skeleton className="h-6 w-32" />
            </div>
            <div className="flex items-center gap-2">
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-10 w-10 rounded-full" />
            </div>
          </header>
      )
  }

  return (
    <header className="flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2">
            <div className="h-10 w-10 bg-primary-foreground text-primary rounded-full flex items-center justify-center">
                <Bus className="h-6 w-6" />
            </div>
            <span className="font-bold text-lg text-primary-foreground">YATRI-G</span>
        </Link>

        <div className="flex items-center gap-2">
            <InstallPwaButton />
            {user ? (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10">
                    <AvatarImage src={user.photoURL || `https://i.pravatar.cc/150?u=${user.uid}`} alt={user.displayName || "User"} />
                    <AvatarFallback>{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.displayName || "User"}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                    </p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link href="/my-bookings">
                        <Ticket className="mr-2 h-4 w-4" />
                        My Bookings
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            ) : (
            <div className="flex items-center gap-2">
                <Button variant="outline" className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary" asChild>
                <Link href="/login">Login</Link>
                </Button>
                <Button variant="secondary" asChild>
                <Link href="/signup">Sign Up</Link>
                </Button>
            </div>
            )}
        </div>
    </header>
  );
}
