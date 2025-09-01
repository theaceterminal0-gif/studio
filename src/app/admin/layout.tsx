

"use client";

import { Home, Settings, Package, Users, Bus, Route as RouteIcon, BarChart, Ticket, Building, Search, CalendarClock, QrCode } from "lucide-react";
import {
  Sidebar,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { Input } from "@/components/ui/input";
import { SearchProvider, useSearch } from "@/hooks/use-search";
import { Separator } from "@/components/ui/separator";

const SearchInput = () => {
    const { searchQuery, setSearchQuery } = useSearch();
    return (
         <div className="relative w-full max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
                type="search" 
                placeholder="Search anything..." 
                className="pl-8 w-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
        </div>
    )
}

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const isActive = (path: string) => {
        return pathname === path;
    }

    return (
        <SidebarProvider>
        <Sidebar>
            <SidebarHeader>
                <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                        <AvatarImage src="https://i.pravatar.cc/150?u=admin" alt="Admin"/>
                        <AvatarFallback>A</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold text-sidebar-foreground">Admin Panel</span>
                        <span className="text-xs text-sidebar-foreground/80">YATRI-G</span>
                    </div>
                </div>
            </SidebarHeader>
            <SidebarContent>
            <SidebarMenu>
                <SidebarMenuItem>
                <Link href="/admin">
                    <SidebarMenuButton isActive={isActive("/admin")}>
                    <Home /> Dashboard
                    </SidebarMenuButton>
                </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                <Link href="/admin/routes">
                    <SidebarMenuButton isActive={isActive("/admin/routes")}>
                    <RouteIcon /> Routes
                    </SidebarMenuButton>
                </Link>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                <Link href="/admin/schedules">
                    <SidebarMenuButton isActive={isActive("/admin/schedules")}>
                    <CalendarClock /> Schedules
                    </SidebarMenuButton>
                </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                <Link href="/admin/buses">
                    <SidebarMenuButton isActive={isActive("/admin/buses")}>
                    <Bus /> Buses
                    </SidebarMenuButton>
                </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                <Link href="/admin/agencies">
                    <SidebarMenuButton isActive={isActive("/admin/agencies")}>
                    <Building /> Agencies
                    </SidebarMenuButton>
                </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                <Link href="/admin/bookings">
                    <SidebarMenuButton isActive={isActive("/admin/bookings")}>
                    <Ticket /> Bookings
                    </SidebarMenuButton>
                </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                <Link href="/admin/reports">
                    <SidebarMenuButton isActive={isActive("/admin/reports")}>
                    <BarChart /> Reports
                    </SidebarMenuButton>
                </Link>
                </SidebarMenuItem>
                <Separator className="my-2" />
                <SidebarMenuItem>
                  <Link href="/admin/scan">
                    <SidebarMenuButton isActive={isActive("/admin/scan")}>
                      <QrCode /> Ticket Validator
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
            </SidebarMenu>
            </SidebarContent>
            <SidebarFooter>
            <SidebarMenu>
                <SidebarMenuItem>
                <Link href="/admin/settings">
                    <SidebarMenuButton isActive={isActive("/admin/settings")}>
                    <Settings /> Settings
                    </SidebarMenuButton>
                </Link>
                </SidebarMenuItem>
            </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
        <SidebarInset>
            <header className="flex items-center justify-between p-4 border-b">
                <div className="flex items-center gap-2">
                    <SidebarTrigger/>
                    <h1 className="text-lg font-semibold capitalize">{pathname.split('/').pop()?.replace('-', ' ') || 'Dashboard'}</h1>
                </div>
                <SearchInput />
            </header>
            <main className="p-4">{children}</main>
        </SidebarInset>
        </SidebarProvider>
    )
}


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
    return <SearchProvider><AdminLayoutContent>{children}</AdminLayoutContent></SearchProvider>;
}
