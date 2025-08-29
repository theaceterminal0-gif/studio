
"use client";

import { useState, useEffect } from "react";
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
import { getRoutes, addRoute, updateRoute, deleteRoute as deleteRouteFromDb } from "@/services/routes";
import type { Route } from "@/lib/types";
import { useSearch } from "@/hooks/use-search";
import { useToast } from "@/hooks/use-toast";

export default function RoutesPage() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentRoute, setCurrentRoute] = useState<Route | null>(null);
  const { searchQuery } = useSearch();
  const { toast } = useToast();

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    setIsLoading(true);
    try {
      const fetchedRoutes = await getRoutes();
      setRoutes(fetchedRoutes);
    } catch (error) {
      console.error("Failed to fetch routes:", error);
      toast({
        title: "Error fetching routes",
        description: "Could not load routes from the database.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddOrEditRoute = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new new FormData(e.currentTarget);
    const from = formData.get("from") as string;
    const to = formData.get("to") as string;
    
    if (!from || !to) {
        toast({ title: "Validation Error", description: "All fields are required.", variant: "destructive" });
        return;
    }
    
    setIsDialogOpen(false);

    try {
        if (currentRoute) {
            await updateRoute(currentRoute.id, { from, to });
            toast({ title: "Success", description: "Route updated successfully." });
        } else {
            await addRoute({ from, to });
            toast({ title: "Success", description: "Route added successfully." });
        }
        fetchRoutes(); // Re-fetch routes to show the latest data
    } catch (error) {
        console.error("Failed to save route:", error);
        toast({ title: "Error", description: "Could not save the route.", variant: "destructive" });
    }
    
    setCurrentRoute(null);
  };

  const openDialogForEdit = (route: Route) => {
    setCurrentRoute(route);
    setIsDialogOpen(true);
  };

  const openDialogForAdd = () => {
    setCurrentRoute(null);
    setIsDialogOpen(true);
  }

  const handleDeleteRoute = async (routeId: string) => {
      if (!confirm("Are you sure you want to delete this route? This action cannot be undone.")) return;
      try {
          await deleteRouteFromDb(routeId);
          toast({ title: "Success", description: "Route deleted successfully."});
          fetchRoutes();
      } catch (error) {
          console.error("Failed to delete route:", error);
          toast({ title: "Error", description: "Could not delete the route.", variant: "destructive" });
      }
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
                {isLoading ? (
                    <TableRow>
                        <TableCell colSpan={3} className="text-center">Loading routes...</TableCell>
                    </TableRow>
                ) : filteredRoutes.length > 0 ? (
                  filteredRoutes.map((route) => (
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
                  ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={3} className="text-center p-4 text-muted-foreground">
                            No routes found. {searchQuery && "Try a different search."}
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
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
