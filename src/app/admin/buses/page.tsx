

"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { PlusCircle, MoreHorizontal, Pencil, Trash2, Armchair, DoorOpen, CarFront } from "lucide-react";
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
import type { Bus, SeatLayout, SeatLayoutCell } from "@/lib/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useSearch } from "@/hooks/use-search";
import { useToast } from "@/hooks/use-toast";
import { getBuses, addBus, updateBus, deleteBus, uploadImage } from "@/services/buses";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { defaultSeatLayout } from "@/lib/mock-data";
import { Separator } from "@/components/ui/separator";

const cellTypes: SeatLayoutCell[] = ["seat", "aisle", "door", "driver", "empty"];

const SteeringWheelIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-muted-foreground"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2" /><path d="M12 14v7" /><path d="m10 12-6.5 5.5" /><path d="m14 12 6.5 5.5" /></svg>
);

const BusLayoutEditor = ({ seatLayout, setSeatLayout }: { seatLayout: SeatLayout, setSeatLayout: (layout: SeatLayout) => void }) => {
  const handleCellClick = (rowIndex: number, colIndex: number) => {
    const newLayout = { ...seatLayout };
    const currentType = newLayout.layout[rowIndex][colIndex];
    const nextTypeIndex = (cellTypes.indexOf(currentType) + 1) % cellTypes.length;
    newLayout.layout[rowIndex][colIndex] = cellTypes[nextTypeIndex];
    setSeatLayout(newLayout);
  };
  
  const handleDimensionChange = (dim: 'rows' | 'cols', value: number) => {
    const newRows = dim === 'rows' ? value : seatLayout.rows;
    const newCols = dim === 'cols' ? value : seatLayout.cols;
    const newLayoutGrid: SeatLayoutCell[][] = Array.from({ length: newRows }, (_, r) =>
        Array.from({ length: newCols }, (_, c) => {
            return seatLayout.layout[r]?.[c] || 'empty';
        })
    );
    setSeatLayout({ rows: newRows, cols: newCols, layout: newLayoutGrid });
  }

  return (
     <div className="space-y-4 rounded-lg border p-4">
        <div className="grid grid-cols-2 gap-4">
            <div>
                <Label>Rows</Label>
                <Input type="number" value={seatLayout.rows} onChange={e => handleDimensionChange('rows', parseInt(e.target.value))} min={1} max={20}/>
            </div>
             <div>
                <Label>Columns</Label>
                <Input type="number" value={seatLayout.cols} onChange={e => handleDimensionChange('cols', parseInt(e.target.value))} min={2} max={10}/>
            </div>
        </div>
        <p className="text-sm text-muted-foreground">Click on a cell below to change its type (Seat, Aisle, Door, etc.)</p>
        <div className="bg-muted/50 p-2 rounded-md overflow-auto">
             <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${seatLayout.cols}, minmax(0, 1fr))`}}>
                {seatLayout.layout.map((row, rowIndex) => (
                    row.map((cell, colIndex) => (
                        <button 
                            key={`${rowIndex}-${colIndex}`} 
                            type="button" 
                            onClick={() => handleCellClick(rowIndex, colIndex)}
                            className="flex h-10 w-10 items-center justify-center rounded-md border-2 border-dashed"
                        >
                            {cell === 'seat' && <Armchair className="h-5 w-5" />}
                            {cell === 'driver' && <SteeringWheelIcon />}
                            {cell === 'door' && <DoorOpen className="h-5 w-5 text-destructive" />}
                            {cell === 'aisle' && <div className="h-full w-2 bg-gray-300 rounded-full" />}
                        </button>
                    ))
                ))}
            </div>
        </div>
     </div>
  );
};


export default function BusesPage() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentBus, setCurrentBus] = useState<Partial<Bus> | null>(null);

  const [exteriorImageFile, setExteriorImageFile] = useState<File | null>(null);
  const [interiorImageFile, setInteriorImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [seatLayout, setSeatLayout] = useState<SeatLayout>(defaultSeatLayout);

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
      setSeatLayout(bus?.seatLayout || defaultSeatLayout)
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
    
    if (!numberPlate || !driverName) {
      toast({ title: "Validation Error", description: "Number plate and driver name are required.", variant: "destructive" });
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
      const totalSeats = seatLayout.layout.flat().filter(cell => cell === 'seat').length;
      
      const busData: Omit<Bus, 'id'> = {
        numberPlate,
        driverName,
        totalSeats,
        photoUrl: exteriorPhotoUrl,
        interiorPhotoUrl: interiorPhotoUrl,
        seatLayout,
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
        <DialogContent className="sm:max-w-4xl">
            <DialogHeader>
                <DialogTitle>{currentBus?.id ? "Edit Bus" : "Add New Bus"}</DialogTitle>
                <DialogDescription>
                    {currentBus?.id ? "Update bus details and layout." : "Create a new bus for your fleet with a custom layout."}
                </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveBus} className="grid md:grid-cols-2 gap-8 max-h-[80vh] overflow-y-auto p-1">
                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Bus Details</h3>
                    <div>
                        <Label htmlFor="numberPlate">Number Plate</Label>
                        <Input id="numberPlate" name="numberPlate" defaultValue={currentBus?.numberPlate || ''} required />
                    </div>
                    <div>
                        <Label htmlFor="driverName">Driver's Name</Label>
                        <Input id="driverName" name="driverName" defaultValue={currentBus?.driverName || ''} required />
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
                </div>

                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Seat Layout</h3>
                    <BusLayoutEditor seatLayout={seatLayout} setSeatLayout={setSeatLayout} />
                </div>
                
                <DialogFooter className="pt-4 border-t col-span-full">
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
