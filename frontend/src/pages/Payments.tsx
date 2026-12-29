import { useMemo, useState } from 'react';
import { CreditCard, Download, Info, Search } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { PaymentStatusBadge } from '@/components/common/StatusBadge';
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
import { exportToCsv } from '@/lib/csvExport';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import type { Payment, PaymentMethod } from '@/types';

export function Payments({ scope = 'user' }: { scope?: 'user' | 'admin' }) {
  const { currentUser, payments, markPaymentPaid, toast } = useSmartPark();
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethod>('all');
  const [payingItem, setPayingItem] = useState<Payment | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('UPI');

  const rows = useMemo(() => {
    const base =
      scope === 'admin'
        ? payments
        : payments.filter((p) => p.userId === currentUser?.id);
    return base
      .filter((p) => (methodFilter === 'all' ? true : p.method === methodFilter))
      .filter((p) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          p.transactionId.toLowerCase().includes(q) ||
          p.bookingReference.toLowerCase().includes(q) ||
          p.userName.toLowerCase().includes(q)
        );
      });
  }, [payments, scope, currentUser, methodFilter, search]);

  const totalCollected = rows
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const handleExport = () => {
    exportToCsv(
      `smartpark-payments-${scope}.csv`,
      rows.map((p) => ({
        TransactionID: p.transactionId,
        BookingID: p.bookingReference,
        User: p.userName,
        AmountINR: p.amount,
        Method: p.method,
        Status: p.status,
        Date: p.paymentDate,
      }))
    );
    toast({ title: 'CSV downloaded', description: 'Exported payment history report.', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={scope === 'admin' ? 'Payments Management' : 'Payment History'}
        description="Track parking transactions across UPI, Card, and Cash."
        actions={
          <Button variant="outline" onClick={handleExport} disabled={rows.length === 0}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        }
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-slate-700">
        <Info className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold text-[#142D4E]">Simulated Payment UI:</span>{' '}
          No real payment gateway or bank charges occur in this frontend prototype.
          Collected total in current view: <span className="font-bold text-[#142D4E]">{formatCurrency(totalCollected)}</span>.
        </p>
      </div>

      <Card className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search transaction ID, booking ref…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-44">
          <Select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value as 'all' | PaymentMethod)}
          >
            <option value="all">All Methods</option>
            <option value="UPI">UPI</option>
            <option value="Card">Card</option>
            <option value="Cash">Cash</option>
          </Select>
        </div>
      </Card>

      {rows.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payment records found"
          description="Completed or reserved bookings will appear here."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Transaction ID</th>
                  <th className="px-5 py-3.5 font-semibold">Booking ID</th>
                  {scope === 'admin' && <th className="px-5 py-3.5 font-semibold">User</th>}
                  <th className="px-5 py-3.5 font-semibold">Amount</th>
                  <th className="px-5 py-3.5 font-semibold">Method</th>
                  <th className="px-5 py-3.5 font-semibold">Payment Date</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-[#142D4E]">
                      {p.transactionId}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-[#2563EB]">
                      {p.bookingReference}
                    </td>
                    {scope === 'admin' && (
                      <td className="px-5 py-4 text-slate-700">{p.userName}</td>
                    )}
                    <td className="px-5 py-4 font-bold text-[#142D4E]">
                      {formatCurrency(p.amount)}
                    </td>
                    <td className="px-5 py-4 text-slate-600">{p.method}</td>
                    <td className="px-5 py-4 text-xs text-slate-500">{formatDateTime(p.paymentDate)}</td>
                    <td className="px-5 py-4"><PaymentStatusBadge status={p.status} /></td>
                    <td className="px-5 py-4 text-right">
                      {p.status === 'pending' ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setSelectedMethod(p.method);
                            setPayingItem(p);
                          }}
                        >
                          {scope === 'admin' ? 'Mark Paid' : 'Simulate Pay'}
                        </Button>
                      ) : (
                        <span className="text-xs text-slate-400">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Dialog open={Boolean(payingItem)} onOpenChange={(open) => !open && setPayingItem(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Simulated Payment Checkout</DialogTitle>
            <DialogDescription>
              This records a mock payment locally. No real transaction is performed.
            </DialogDescription>
          </DialogHeader>
          {payingItem && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
                <div>
                  <p className="text-xs text-slate-500">Booking Reference</p>
                  <p className="font-mono text-sm font-bold text-[#142D4E]">
                    {payingItem.bookingReference}
                  </p>
                </div>
                <p className="text-2xl font-bold text-[#2563EB]">
                  {formatCurrency(payingItem.amount)}
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sim-method">Payment Method</Label>
                <Select
                  id="sim-method"
                  value={selectedMethod}
                  onChange={(e) => setSelectedMethod(e.target.value as PaymentMethod)}
                >
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Cash">Cash</option>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayingItem(null)}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                if (payingItem) {
                  markPaymentPaid(payingItem.id, selectedMethod);
                  toast({
                    title: 'Payment recorded (simulated)',
                    description: `${formatCurrency(payingItem.amount)} marked paid via ${selectedMethod}.`,
                    variant: 'success',
                  });
                  setPayingItem(null);
                }
              }}
            >
              Confirm Simulated Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
