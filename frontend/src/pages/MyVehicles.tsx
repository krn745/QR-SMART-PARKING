import { useState } from 'react';
import { Car, Plus } from 'lucide-react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, Label, Select } from '@/components/ui/input';
import { VehicleCard } from '@/components/vehicles/VehicleCard';
import { useSmartPark } from '@/hooks/useSmartPark';
import type { Vehicle, VehicleType } from '@/types';

export function MyVehicles() {
  const { currentUser, vehicles, addVehicle, updateVehicle, deleteVehicle, toast } = useSmartPark();
  const myVehicles = vehicles.filter((v) => v.userId === currentUser?.id);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [toDelete, setToDelete] = useState<Vehicle | null>(null);

  const [regNumber, setRegNumber] = useState('');
  const [type, setType] = useState<VehicleType>('Car');
  const [model, setModel] = useState('');
  const [color, setColor] = useState('');
  const [error, setError] = useState('');

  const openAdd = () => {
    setEditing(null);
    setRegNumber('');
    setType('Car');
    setModel('');
    setColor('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (vehicle: Vehicle) => {
    setEditing(vehicle);
    setRegNumber(vehicle.registrationNumber);
    setType(vehicle.type);
    setModel(vehicle.model);
    setColor(vehicle.color);
    setError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleaned = regNumber.trim().toUpperCase();
    if (cleaned.length < 5) {
      setError('Enter a valid vehicle registration number (e.g., TS09AB1234).');
      return;
    }
    if (!model.trim() || !color.trim()) {
      setError('Please enter vehicle model and colour.');
      return;
    }

    if (editing) {
      updateVehicle(editing.id, { registrationNumber: cleaned, type, model, color });
      toast({ title: 'Vehicle updated', description: `${cleaned} saved successfully.`, variant: 'success' });
    } else {
      addVehicle({ registrationNumber: cleaned, type, model, color });
      toast({ title: 'Vehicle added', description: `${cleaned} is ready for parking reservations.`, variant: 'success' });
    }
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="My Vehicles"
        description="Manage the vehicles linked to your SmartPark account."
        actions={
          <Button variant="secondary" onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add Vehicle
          </Button>
        }
      />

      {myVehicles.length === 0 ? (
        <EmptyState
          icon={Car}
          title="No vehicles registered"
          description="Add your car, bike, or SUV to quickly book parking slots and generate QR passes."
          action={
            <Button variant="secondary" onClick={openAdd}>
              <Plus className="h-4 w-4" /> Add Your First Vehicle
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {myVehicles.map((v) => (
            <VehicleCard key={v.id} vehicle={v} onEdit={openEdit} onDelete={setToDelete} />
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Vehicle' : 'Add New Vehicle'}</DialogTitle>
            <DialogDescription>
              Enter your vehicle details exactly as shown on your registration card.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="veh-reg">Vehicle Registration Number</Label>
              <Input
                id="veh-reg"
                placeholder="TS09AB1234"
                value={regNumber}
                onChange={(e) => setRegNumber(e.target.value.toUpperCase())}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="veh-type">Vehicle Type</Label>
              <Select
                id="veh-type"
                value={type}
                onChange={(e) => setType(e.target.value as VehicleType)}
              >
                <option value="Car">Car</option>
                <option value="Bike">Bike</option>
                <option value="SUV">SUV</option>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="veh-model">Vehicle Model</Label>
                <Input
                  id="veh-model"
                  placeholder="Hyundai Creta"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="veh-color">Vehicle Colour</Label>
                <Input
                  id="veh-color"
                  placeholder="Pearl White"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="secondary">
                {editing ? 'Save Changes' : 'Add Vehicle'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Delete Vehicle?"
        description={`Remove ${toDelete?.registrationNumber ?? ''} from your account? Existing booking records will remain intact.`}
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (toDelete) {
            deleteVehicle(toDelete.id);
            toast({ title: 'Vehicle deleted', description: `${toDelete.registrationNumber} removed.` });
          }
        }}
      />
    </div>
  );
}
