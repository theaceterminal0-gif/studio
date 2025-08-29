
"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function ReportsPage() {
    return (
        <div>
            <h1 className="text-2xl font-bold">Reports</h1>
            <p className="text-muted-foreground">Detailed reports and analytics.</p>
            <div className="mt-6">
                 <Card>
                    <CardHeader>
                        <CardTitle>Coming Soon</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>More detailed reports will be available here in the future.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
