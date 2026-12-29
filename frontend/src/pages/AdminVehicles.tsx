import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useSmartPark } from '@/hooks/useSmartPark';

export function AdminVehicles() {
  const { vehicles, users } = useSmartPark();
  const [search, setSearch] = useState('');

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicles.filter(
      (v) =>
        !q ||
        v.registrationNumber.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q)
    );
  }, [vehicles, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Registered Vehicles"
        description="Directory of all vehicles registered across driver accounts."
      />

      <Card className="p-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search registration number, model…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Registration No.</th>
                <th className="px-5 py-3.5 font-semibold">Owner</th>
                <th className="px-5 py-3.5 font-semibold">Type</th>
                <th className="px-5 py-3.5 font-semibold">Model</th>
                <th className="px-5 py-3.5 font-semibold">Colour</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((v) => {
                const owner = users.find((u) => u.id === v.userId);
                return (
                  <tr key={v.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4 font-mono font-bold text-[#142D4E]">{v.registrationNumber}</td>
                    <td className="px-5 py-4 text-slate-700">{owner?.name ?? 'Unknown'}</td>
                    <td className="px-5 py-4"><Badge variant="navy">{v.type}</Badge></td>
                    <td className="px-5 py-4 text-slate-600">{v.model}</td>
                    <td className="px-5 py-4 text-slate-500">{v.color}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
