
"use client";

import { Home, Settings, Package, Users, Bus, Route as RouteIcon, BarChart, Ticket, Building } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
                    <span className="text-xs text-sidebar-foreground/80">Yatra Suraksha</span>
                </div>
            </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <Link href="/admin" legacyBehavior passHref>
                <SidebarMenuButton as="a" isActive={isActive("/admin")}>
                  <Home /> Dashboard
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <Link href="/admin/routes" legacyBehavior passHref>
                <SidebarMenuButton as="a" isActive={isActive("/admin/routes")}>
                  <RouteIcon /> Routes
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
             <SidebarMenuItem>
               <Link href="/admin/buses" legacyBehavior passHref>
                <SidebarMenuButton as="a" isActive={isActive("/admin/buses")}>
                  <Bus /> Buses
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <Link href="/admin/agencies" legacyBehavior passHref>
                <SidebarMenuButton as="a" isActive={isActive("/admin/agencies")}>
                  <Building /> Agencies
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <Link href="/admin/bookings" legacyBehavior passHref>
                <SidebarMenuButton as="a" isActive={isActive("/admin/bookings")}>
                  <Ticket /> Bookings
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <Link href="/admin/reports" legacyBehavior passHref>
                <SidebarMenuButton as="a" isActive={isActive("/admin/reports")}>
                  <BarChart /> Reports
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
           <SidebarMenu>
             <SidebarMenuItem>
              <Link href="/admin/settings" legacyBehavior passHref>
                <SidebarMenuButton as="a" isActive={isActive("/admin/settings")}>
                  <Settings /> Settings
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
           </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b">
            <SidebarTrigger/>
            <h1 className="text-lg font-semibold capitalize">{pathname.split('/').pop()?.replace('-', ' ') || 'Dashboard'}</h1>
        </header>
        <main className="p-4">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
