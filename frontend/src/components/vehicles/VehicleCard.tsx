import { Bike, Car, Edit2, Trash2, Truck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Vehicle } from '@/types';

interface VehicleCardProps {
  vehicle: Vehicle;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
}

export function VehicleCard({ vehicle, onEdit, onDelete }: VehicleCardProps) {
  const Icon = vehicle.type === 'Bike' ? Bike : vehicle.type === 'SUV' ? Truck : Car;

  return (
    <Card className="p-5 flex flex-col justify-between hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#142D4E]/10 text-[#142D4E]">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <p className="font-mono text-base font-bold text-[#142D4E] tracking-wide">
              {vehicle.registrationNumber}
            </p>
            <p className="text-sm text-slate-500">{vehicle.model}</p>
          </div>
        </div>
        <Badge variant="navy">{vehicle.type}</Badge>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <div className="text-xs text-slate-500">
          Colour: <span className="font-semibold text-[#142D4E]">{vehicle.color}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="sm" onClick={() => onEdit(vehicle)}>
            <Edit2 className="h-3.5 w-3.5" /> Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={() => onDelete(vehicle)}
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </Button>
        </div>
      </div>
    </Card>
  );
}
