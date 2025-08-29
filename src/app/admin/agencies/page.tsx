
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
import { allSchedules, allOperators as initialOperators } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import type { Operator } from "@/lib/types";
import { useSearch } from "@/hooks/use-search";

const getAgencyStats = (operators: Operator[]) => {
    return operators.map(op => {
        const schedules = allSchedules.filter(s => s.operator.id === op.id);
        const routeIds = new Set(schedules.map(s => s.routeId));
        return {
            ...op,
            busCount: schedules.length,
            routesCount: routeIds.size,
        };
    });
};

export default function AgenciesPage() {
  const [agencies, setAgencies] = useState(getAgencyStats(initialOperators));
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentAgency, setCurrentAgency] = useState<any | null>(null);
  const { searchQuery } = useSearch();

  const handleAddOrEditAgency = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const phone = formData.get("phone") as string;
    const email = formData.get("email") as string;

    if (currentAgency) {
      setAgencies(agencies.map(a => a.id === currentAgency.id ? { ...a, name, phone, email } : a));
    } else {
       const newAgency = {
           id: `OP-${Date.now()}`,
           name,
           phone,
           email,
           busCount: 0,
           routesCount: 0,
       };
       setAgencies([...agencies, newAgency]);
    }
    
    setIsDialogOpen(false);
  };

  const openDialogForEdit = (agency: any) => {
    setCurrentAgency(agency);
    setIsDialogOpen(true);
  };

  const openDialogForAdd = () => {
    setCurrentAgency(null);
    setIsDialogOpen(true);
  }

  const handleDeleteAgency = (agencyId: string) => {
    setAgencies(agencies.filter(a => a.id !== agencyId));
  };
  
  const filteredAgencies = agencies.filter(agency => 
    agency.name.toLowerCase().includes(searchQuery.toLowerCase())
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
                {filteredAgencies.map((agency) => (
                  <TableRow key={agency.id}>
                    <TableCell className="font-medium">{agency.name}</TableCell>
                    <TableCell>
                        <div className="text-sm">{agency.email}</div>
                        <div className="text-xs text-muted-foreground">{agency.phone}</div>
                    </TableCell>
                    <TableCell>{agency.busCount}</TableCell>
                    <TableCell>{agency.routesCount}</TableCell>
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
             {filteredAgencies.length === 0 && (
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
