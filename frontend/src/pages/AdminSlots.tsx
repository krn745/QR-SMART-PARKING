import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Edit2, Plus, Search, Wrench } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { SlotStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, Label, Select } from '@/components/ui/input';
import { useSmartPark } from '@/hooks/useSmartPark';
import { getSlotCategory } from '@/lib/utils';
import type { ParkingSlot, SlotStatus, SlotZone } from '@/types';

const PAGE_SIZE = 10;

export function AdminSlots() {
  const { slots, addSlot, updateSlot, setSlotStatus, toast } = useSmartPark();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'Car' | 'Bike'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | SlotStatus>('all');
  const [sortBy, setSortBy] = useState<'slotNumber' | 'zone' | 'status'>('slotNumber');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ParkingSlot | null>(null);
  const [slotNumber, setSlotNumber] = useState('');
  const [zone, setZone] = useState<SlotZone>('A');
  const [location, setLocation] = useState('Zone A — Ground Level (Main Gate)');
  const [floor, setFloor] = useState('Level G');
  const [supportedType, setSupportedType] = useState<'Car' | 'Bike' | 'SUV' | 'Any'>('Any');
  const [status, setStatus] = useState<SlotStatus>('available');
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    return slots
      .filter((s) => (categoryFilter === 'all' ? true : getSlotCategory(s) === categoryFilter))
      .filter((s) => (statusFilter === 'all' ? true : s.status === statusFilter))
      .filter((s) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          s.slotNumber.toLowerCase().includes(q) ||
          s.location.toLowerCase().includes(q) ||
          s.zone.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a[sortBy].localeCompare(b[sortBy]));
  }, [slots, categoryFilter, statusFilter, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openAdd = () => {
    setEditing(null);
    setSlotNumber('');
    setZone('A');
    setLocation('Zone A — Ground Level (Main Gate)');
    setFloor('Level G');
    setSupportedType('Any');
    setStatus('available');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (slot: ParkingSlot) => {
    setEditing(slot);
    setSlotNumber(slot.slotNumber);
    setZone(slot.zone);
    setLocation(slot.location);
    setFloor(slot.floor);
    setSupportedType(slot.supportedType);
    setStatus(slot.status);
    setError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[A-Z]{1,3}\d{2,3}$/.test(slotNumber.trim().toUpperCase())) {
      setError('Use format like A11, B12, or BK01.');
      return;
    }
    if (editing) {
      updateSlot(editing.id, {
        slotNumber: slotNumber.trim().toUpperCase(),
        zone,
        location,
        floor,
        supportedType,
        status,
      });
      toast({ title: 'Slot updated', description: `Saved changes to ${slotNumber.toUpperCase()}.`, variant: 'success' });
    } else {
      const res = addSlot({
        slotNumber: slotNumber.trim().toUpperCase(),
        zone,
        location,
        floor,
        supportedType,
        status,
      });
      if (!res.ok) {
        setError(res.error ?? 'Failed to add slot.');
        return;
      }
      toast({ title: 'Slot created', description: `Added bay ${slotNumber.toUpperCase()}.`, variant: 'success' });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Parking Slot Administration"
        description="Add, edit, filter, sort, and control maintenance status for all parking bays."
        actions={
          <Button variant="secondary" onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add New Slot
          </Button>
        }
      />

      <Card className="p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search slot ID or location…"
            className="pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Select
            className="w-36"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value as 'all' | 'Car' | 'Bike');
              setPage(1);
            }}
          >
            <option value="all">Cars & Bikes</option>
            <option value="Car">Cars Only</option>
            <option value="Bike">Bikes Only</option>
          </Select>
          <Select
            className="w-40"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | SlotStatus);
              setPage(1);
            }}
          >
            <option value="all">All Statuses</option>
            <option value="available">Available</option>
            <option value="reserved">Reserved</option>
            <option value="occupied">Occupied</option>
            <option value="maintenance">Maintenance</option>
          </Select>
          <Select
            className="w-40"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'slotNumber' | 'zone' | 'status')}
          >
            <option value="slotNumber">Sort: Slot ID</option>
            <option value="zone">Sort: Zone</option>
            <option value="status">Sort: Status</option>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Slot ID</th>
                <th className="px-5 py-3.5 font-semibold">Zone / Floor</th>
                <th className="px-5 py-3.5 font-semibold">Location</th>
                <th className="px-5 py-3.5 font-semibold">Type</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pageRows.map((slot) => (
                <tr key={slot.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3.5 font-bold text-[#142D4E]">{slot.slotNumber}</td>
                  <td className="px-5 py-3.5 text-slate-600">Zone {slot.zone} · {slot.floor}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{slot.location}</td>
                  <td className="px-5 py-3.5 text-xs font-medium text-slate-600">{slot.supportedType}</td>
                  <td className="px-5 py-3.5"><SlotStatusBadge status={slot.status} /></td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(slot)}>
                        <Edit2 className="h-3.5 w-3.5" /> Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const next: SlotStatus =
                            slot.status === 'maintenance' ? 'available' : 'maintenance';
                          setSlotStatus(slot.id, next);
                          toast({
                            title: `Slot ${slot.slotNumber} updated`,
                            description: `Marked as ${next}.`,
                          });
                        }}
                      >
                        <Wrench className="h-3.5 w-3.5" />
                        {slot.status === 'maintenance' ? 'Restore' : 'Maintain'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span>
            Showing {(currentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} slots
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="font-medium text-[#142D4E]">
              {currentPage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? `Edit Slot ${editing.slotNumber}` : 'Add New Parking Slot'}</DialogTitle>
            <DialogDescription>Configure slot identifier, zone, vehicle type, and status.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="slot-id">Slot ID</Label>
                <Input
                  id="slot-id"
                  placeholder="A11"
                  value={slotNumber}
                  onChange={(e) => setSlotNumber(e.target.value.toUpperCase())}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="slot-zone">Zone</Label>
                <Select
                  id="slot-zone"
                  value={zone}
                  onChange={(e) => setZone(e.target.value as SlotZone)}
                >
                  <option value="A">Zone A</option>
                  <option value="B">Zone B</option>
                  <option value="C">Zone C</option>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="slot-loc">Location Description</Label>
              <Input
                id="slot-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="slot-floor">Floor</Label>
                <Input id="slot-floor" value={floor} onChange={(e) => setFloor(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="slot-type">Type</Label>
                <Select
                  id="slot-type"
                  value={supportedType}
                  onChange={(e) => setSupportedType(e.target.value as 'Car' | 'Bike' | 'SUV' | 'Any')}
                >
                  <option value="Any">Any</option>
                  <option value="Car">Car</option>
                  <option value="SUV">SUV</option>
                  <option value="Bike">Bike</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="slot-status">Status</Label>
                <Select
                  id="slot-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as SlotStatus)}
                >
                  <option value="available">Available</option>
                  <option value="reserved">Reserved</option>
                  <option value="occupied">Occupied</option>
                  <option value="maintenance">Maintenance</option>
                </Select>
              </div>
            </div>
            {error && <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">{error}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="secondary">{editing ? 'Save Slot' : 'Add Slot'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
