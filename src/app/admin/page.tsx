
"use client"

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DollarSign, Users, Bus, Route as RouteIcon } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart as BarChartComponent,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
} from "recharts";
import { getRoutes } from '@/services/routes';
import { getSchedules } from '@/services/schedules';
import { getBookings } from '@/services/bookings';

const salesData = [
  { month: 'Jan', revenue: 40000 },
  { month: 'Feb', revenue: 30000 },
  { month: 'Mar', revenue: 50000 },
  { month: 'Apr', revenue: 45000 },
  { month: 'May', revenue: 60000 },
  { month: 'Jun', revenue: 55000 },
];
const totalRevenue = salesData.reduce((acc, curr) => acc + curr.revenue, 0);

export default function AdminDashboardPage() {
    const [routeCount, setRouteCount] = useState(0);
    const [scheduleCount, setScheduleCount] = useState(0);
    const [bookingCount, setBookingCount] = useState(0);

    useEffect(() => {
        async function fetchData() {
            const [routes, schedules, bookings] = await Promise.all([
                getRoutes(),
                getSchedules(),
                getBookings()
            ]);
            setRouteCount(routes.length);
            setScheduleCount(schedules.length);
            setBookingCount(bookings.length);
        }
        fetchData();
    }, []);

    return (
        <div className="space-y-6">
             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">Rs. {totalRevenue.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">+20.1% from last month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Bookings</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+{bookingCount}</div>
                        <p className="text-xs text-muted-foreground">total bookings</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Routes</CardTitle>
                        <RouteIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{routeCount}</div>
                        <p className="text-xs text-muted-foreground">managed in the system</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Schedules</CardTitle>
                        <Bus className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{scheduleCount}</div>
                        <p className="text-xs text-muted-foreground">schedules running</p>
                    </CardContent>
                </Card>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Revenue Overview</CardTitle>
                    <CardDescription>Monthly revenue generated from bus ticket sales.</CardDescription>
                </CardHeader>
                <CardContent className="pl-2">
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChartComponent data={salesData}>
                            <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false}/>
                            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `Rs. ${value}`}/>
                            <Tooltip formatter={(value: any) => [`Rs. ${value.toLocaleString()}`, "Revenue"]}/>
                            <Legend/>
                            <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]}/>
                        </BarChartComponent>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    )
}
