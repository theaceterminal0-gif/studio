
"use client";

import { useState } from "react";
import { PlusCircle, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { allRoutes as initialRoutes } from "@/lib/mock-data";
import type { Route } from "@/lib/types";
import { useSearch } from "@/hooks/use-search";

export default function RoutesPage() {
  const [routes, setRoutes] = useState<Route[]>(initialRoutes);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentRoute, setCurrentRoute] = useState<Route | null>(null);
  const { searchQuery } = useSearch();

  const handleAddOrEditRoute = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const from = formData.get("from") as string;
    const to = formData.get("to") as string;
    
    if (currentRoute) {
      // Edit existing route
      setRoutes(routes.map(r => r.id === currentRoute.id ? { ...r, from, to } : r));
    } else {
      // Add new route
      const newRoute: Route = {
        id: `${from.substring(0,3).toUpperCase()}-${to.substring(0,3).toUpperCase()}-${Math.random().toString(36).substr(2, 5)}`,
        from,
        to,
      };
      setRoutes([newRoute, ...routes]);
    }
    
    setCurrentRoute(null);
    setIsDialogOpen(false);
  };

  const openDialogForEdit = (route: Route) => {
    setCurrentRoute(route);
    setIsDialogOpen(true);
  };

  const openDialogForAdd = () => {
    setCurrentRoute(null);
    setIsDialogOpen(true);
  }

  const handleDeleteRoute = (routeId: string) => {
    setRoutes(routes.filter(r => r.id !== routeId));
  };
  
  const filteredRoutes = routes.filter(route => 
    `${route.from} to ${route.to}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Routes</h1>
            <p className="text-muted-foreground">Manage bus routes for your service.</p>
          </div>
          <DialogTrigger asChild>
            <Button onClick={openDialogForAdd}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Route
            </Button>
          </DialogTrigger>
        </div>
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>From</TableHead>
                  <TableHead>To</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRoutes.map((route) => (
                  <TableRow key={route.id}>
                    <TableCell className="font-medium">{route.from}</TableCell>
                    <TableCell>{route.to}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onSelect={() => openDialogForEdit(route)}>
                            <Pencil className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => handleDeleteRoute(route.id)} className="text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {filteredRoutes.length === 0 && (
              <div className="text-center p-4 text-muted-foreground">
                No routes found matching your search.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>{currentRoute ? "Edit Route" : "Add New Route"}</DialogTitle>
          <DialogDescription>
            {currentRoute ? "Update the details for this route." : "Enter the details for the new route."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleAddOrEditRoute}>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="from" className="text-right">
                        From
                    </Label>
                    <Input id="from" name="from" defaultValue={currentRoute?.from || ""} className="col-span-3" required/>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="to" className="text-right">
                        To
                    </Label>
                    <Input id="to" name="to" defaultValue={currentRoute?.to || ""} className="col-span-3" required/>
                </div>
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit">{currentRoute ? "Save Changes" : "Add Route"}</Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
