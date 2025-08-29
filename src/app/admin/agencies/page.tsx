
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
import { Badge } from "@/components/ui/badge";
import type { Operator } from "@/lib/types";
import { useSearch } from "@/hooks/use-search";
import { useToast } from "@/hooks/use-toast";
import { getAgencies, addAgency, updateAgency, deleteAgency } from "@/services/agencies";

export default function AgenciesPage() {
  const [agencies, setAgencies] = useState<Operator[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentAgency, setCurrentAgency] = useState<Operator | null>(null);
  const { searchQuery } = useSearch();
  const { toast } = useToast();

  useEffect(() => {
    fetchAgencies();
  }, []);

  const fetchAgencies = async () => {
    setIsLoading(true);
    try {
      const fetchedAgencies = await getAgencies();
      setAgencies(fetchedAgencies);
    } catch (error) {
      console.error("Failed to fetch agencies:", error);
      toast({
        title: "Error fetching agencies",
        description: "Could not load agencies from the database.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddOrEditAgency = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const phone = formData.get("phone") as string;
    const email = formData.get("email") as string;
    
    if (!name || !phone || !email) {
        toast({ title: "Validation Error", description: "All fields are required.", variant: "destructive" });
        return;
    }
    
    setIsDialogOpen(false);

    try {
        if (currentAgency) {
            await updateAgency(currentAgency.id, { name, phone, email });
            toast({ title: "Success", description: "Agency updated successfully." });
        } else {
            await addAgency({ name, phone, email });
            toast({ title: "Success", description: "Agency added successfully." });
        }
        fetchAgencies();
    } catch (error) {
        console.error("Failed to save agency:", error);
        toast({ title: "Error", description: "Could not save the agency.", variant: "destructive" });
    }
    
    setCurrentAgency(null);
  };

  const openDialogForEdit = (agency: Operator) => {
    setCurrentAgency(agency);
    setIsDialogOpen(true);
  };

  const openDialogForAdd = () => {
    setCurrentAgency(null);
    setIsDialogOpen(true);
  }

  const handleDeleteAgency = async (agencyId: string) => {
      if (!confirm("Are you sure you want to delete this agency? This may affect existing schedules.")) return;
      try {
          await deleteAgency(agencyId);
          toast({ title: "Success", description: "Agency deleted successfully."});
          fetchAgencies();
      } catch (error) {
          console.error("Failed to delete agency:", error);
          toast({ title: "Error", description: "Could not delete the agency.", variant: "destructive" });
      }
  };
  
  const filteredAgencies = agencies.filter(agency => 
    agency.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    agency.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    agency.phone.includes(searchQuery)
  );

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Agencies</h1>
            <p className="text-muted-foreground">Manage bus operators and their fleets.</p>
          </div>
          <DialogTrigger asChild>
            <Button onClick={openDialogForAdd}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Agency
            </Button>
          </DialogTrigger>
        </div>
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Agency Name</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Total Buses</TableHead>
                  <TableHead>Total Routes</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={6} className="text-center">Loading agencies...</TableCell></TableRow>
                ) : filteredAgencies.map((agency) => (
                  <TableRow key={agency.id}>
                    <TableCell className="font-medium">{agency.name}</TableCell>
                    <TableCell>
                        <div className="text-sm">{agency.email}</div>
                        <div className="text-xs text-muted-foreground">{agency.phone}</div>
                    </TableCell>
                    <TableCell>--</TableCell>
                    <TableCell>--</TableCell>
                    <TableCell><Badge>Active</Badge></TableCell>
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
                          <DropdownMenuItem onSelect={() => openDialogForEdit(agency)}>
                            <Pencil className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => handleDeleteAgency(agency.id)} className="text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
             {filteredAgencies.length === 0 && !isLoading && (
              <div className="text-center p-4 text-muted-foreground">
                No agencies found matching your search.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>{currentAgency ? "Edit Agency" : "Add New Agency"}</DialogTitle>
          <DialogDescription>
            {currentAgency ? "Update the details for this agency." : "Enter the details for the new agency."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleAddOrEditAgency}>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                        Name
                    </Label>
                    <Input id="name" name="name" defaultValue={currentAgency?.name || ""} className="col-span-3" required/>
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="phone" className="text-right">
                        Phone
                    </Label>
                    <Input id="phone" name="phone" defaultValue={currentAgency?.phone || ""} className="col-span-3" required/>
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="email" className="text-right">
                        Email
                    </Label>
                    <Input id="email" name="email" type="email" defaultValue={currentAgency?.email || ""} className="col-span-3" required/>
                </div>
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit">{currentAgency ? "Save Changes" : "Add Agency"}</Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
