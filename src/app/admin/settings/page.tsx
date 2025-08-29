
"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function SettingsPage() {
    return (
        <div>
            <h1 className="text-2xl font-bold">Settings</h1>
            <p className="text-muted-foreground">Manage your admin panel settings.</p>
             <div className="mt-6">
                 <Card>
                    <CardHeader>
                        <CardTitle>Coming Soon</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Application settings will be configurable here.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
