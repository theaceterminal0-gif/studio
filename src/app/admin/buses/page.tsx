
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { PlusCircle, MoreHorizontal, Pencil, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  DialogClose,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Bus } from "@/lib/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useSearch } from "@/hooks/use-search";
import { useToast } from "@/hooks/use-toast";
import { getBuses, addBus, updateBus, deleteBus, uploadImage } from "@/services/buses";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export default function BusesPage() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentBus, setCurrentBus] = useState<Partial<Bus> | null>(null);

  const [exteriorImageFile, setExteriorImageFile] = useState<File | null>(null);
  const [interiorImageFile, setInteriorImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const { searchQuery } = useSearch();
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const busesData = await getBuses();
      setBuses(busesData);
    } catch (error) {
      console.error("Failed to fetch buses:", error);
      toast({ title: "Error", description: "Could not load buses.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };
  
  const openFormDialog = (bus: Bus | null) => {
      setCurrentBus(bus);
      setExteriorImageFile(null);
      setInteriorImageFile(null);
      setIsFormOpen(true);
  }

  const handleDeleteBus = async (busId: string) => {
      if (!confirm("Are you sure you want to delete this bus? This might affect existing schedules.")) return;
      try {
          await deleteBus(busId);
          toast({ title: "Success", description: "Bus deleted successfully." });
          fetchData();
      } catch (error) {
          console.error("Failed to delete bus:", error);
          toast({ title: "Error", description: "Could not delete bus.", variant: "destructive" });
      }
  }

  const handleSaveBus = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsUploading(true);
    const formData = new FormData(e.currentTarget);
    const numberPlate = formData.get('numberPlate') as string;
    const driverName = formData.get('driverName') as string;
    const totalSeats = formData.get('totalSeats') as string;

    if (!numberPlate || !driverName || !totalSeats) {
      toast({ title: "Validation Error", description: "All fields are required.", variant: "destructive" });
      setIsUploading(false);
      return;
    }
    
    let exteriorPhotoUrl = currentBus?.photoUrl || '';
    let interiorPhotoUrl = currentBus?.interiorPhotoUrl || '';

    try {
      if (exteriorImageFile) {
        exteriorPhotoUrl = await uploadImage(exteriorImageFile, `buses/${numberPlate}-exterior`);
      }
      if (interiorImageFile) {
        interiorPhotoUrl = await uploadImage(interiorImageFile, `buses/${numberPlate}-interior`);
      }
    } catch (error) {
       console.error("Image upload failed:", error);
       toast({ title: "Image Upload Failed", description: "Could not upload bus images.", variant: "destructive"});
       setIsUploading(false);
       return;
    }

    try {
      const busData: Omit<Bus, 'id'> = {
        numberPlate,
        driverName,
        totalSeats: Number(totalSeats),
        photoUrl: exteriorPhotoUrl,
        interiorPhotoUrl: interiorPhotoUrl,
      };

      if (currentBus && currentBus.id) {
          await updateBus(currentBus.id, busData);
          toast({ title: "Success", description: "Bus updated successfully." });
      } else {
          await addBus(busData);
          toast({ title: "Success", description: "Bus added successfully." });
      }
      fetchData();
      setIsFormOpen(false);
    } catch (error) {
      console.error("Failed to save bus:", error);
      toast({ title: "Error", description: "Could not save bus.", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  }

  const filteredBuses = buses.filter(bus => {
      const lowerCaseQuery = searchQuery.toLowerCase();
      return (
        bus.numberPlate.toLowerCase().includes(lowerCaseQuery) ||
        bus.driverName.toLowerCase().includes(lowerCaseQuery)
      );
  })

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Manage Buses</h1>
            <p className="text-muted-foreground">Add, edit, or remove buses from your fleet.</p>
          </div>
          <Button onClick={() => openFormDialog(null)}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Bus
          </Button>
        </div>
        <Card>
            <CardContent className="p-6">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {isLoading ? (
                    Array.from({ length: 4 }).map((_, i) => <Card key={i} className="h-64 animate-pulse bg-muted"></Card>)
                ) : filteredBuses.map((bus) => (
                    <Card key={bus.id} className="overflow-hidden group">
                        <CardHeader className="p-0 relative">
                            <div className="relative h-40 w-full">
                                <Image src={bus.photoUrl} alt={`Bus ${bus.numberPlate}`} fill style={{ objectFit: 'cover' }} data-ai-hint="bus side" />
                                <div className="absolute top-2 right-2">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                        <Button size="icon" variant="secondary" className="h-8 w-8">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                        <DropdownMenuItem onSelect={() => openFormDialog(bus)}>
                                            <Pencil className="mr-2 h-4 w-4" /> Edit
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onSelect={() => handleDeleteBus(bus.id)} className="text-destructive">
                                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                                        </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-4">
                            <Badge variant="secondary" className="mb-2">{bus.numberPlate}</Badge>
                            <h3 className="font-bold text-base">{bus.driverName}</h3>
                            <p className="text-sm text-muted-foreground">{bus.totalSeats} Seats</p>
                        </CardContent>
                    </Card>
                    )
                )}
                </div>
                {filteredBuses.length === 0 && !isLoading && (
                    <div className="text-center py-16 text-muted-foreground col-span-full">
                        <p>No buses found matching your search.</p>
                    </div>
                )}
            </CardContent>
        </Card>
      </div>
       
       <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-lg">
            <DialogHeader>
                <DialogTitle>{currentBus?.id ? "Edit Bus" : "Add New Bus"}</DialogTitle>
                <DialogDescription>
                    {currentBus?.id ? "Update bus details." : "Create a new bus for your fleet."}
                </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveBus} className="space-y-4">
                <div>
                    <Label htmlFor="numberPlate">Number Plate</Label>
                    <Input id="numberPlate" name="numberPlate" defaultValue={currentBus?.numberPlate || ''} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="driverName">Driver's Name</Label>
                        <Input id="driverName" name="driverName" defaultValue={currentBus?.driverName || ''} required />
                    </div>
                    <div>
                        <Label htmlFor="totalSeats">Total Seats</Label>
                        <Input id="totalSeats" name="totalSeats" type="number" defaultValue={currentBus?.totalSeats || ''} required />
                    </div>
                </div>
                <div className="space-y-2">
                  <Label>Exterior Photo</Label>
                  <Input type="file" onChange={(e) => setExteriorImageFile(e.target.files ? e.target.files[0] : null)} accept="image/*" />
                  {currentBus?.photoUrl && !exteriorImageFile && <Image src={currentBus.photoUrl} alt="Exterior preview" width={100} height={75} className="rounded-md object-cover mt-2"/>}
                </div>
                 <div className="space-y-2">
                  <Label>Interior Photo</Label>
                  <Input type="file" onChange={(e) => setInteriorImageFile(e.target.files ? e.target.files[0] : null)} accept="image/*" />
                  {currentBus?.interiorPhotoUrl && !interiorImageFile && <Image src={currentBus.interiorPhotoUrl} alt="Interior preview" width={100} height={75} className="rounded-md object-cover mt-2"/>}
                </div>
                
                <DialogFooter className="pt-4 border-t">
                    <DialogClose asChild>
                        <Button type="button" variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button type="submit" disabled={isUploading}>
                        {isUploading ? "Saving..." : (currentBus?.id ? "Save Changes" : "Add Bus")}
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
       </Dialog>
    </>
  );
}

    