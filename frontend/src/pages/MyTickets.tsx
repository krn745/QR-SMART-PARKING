import { Link } from 'react-router-dom';
import { QrCode } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { QrTicketCard } from '@/components/qr/QrTicketCard';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSmartPark } from '@/hooks/useSmartPark';

export function MyTickets() {
  const { currentUser, bookings } = useSmartPark();
  const myBookings = bookings.filter((b) => b.userId === currentUser?.id);

  const active = myBookings.filter((b) => b.status === 'reserved' || b.status === 'active');
  const used = myBookings.filter((b) => b.status === 'completed');
  const expired = myBookings.filter((b) => b.status === 'expired' || b.status === 'cancelled');

  const renderGrid = (items: typeof myBookings, emptyMsg: string) => {
    if (items.length === 0) {
      return (
        <EmptyState
          icon={QrCode}
          title={emptyMsg}
          description="Reserve a parking bay to receive a unique digital QR pass."
          action={
            <Button asChild variant="secondary">
              <Link to="/parking">Book a Slot</Link>
            </Button>
          }
        />
      );
    }
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((b) => (
          <QrTicketCard key={b.id} booking={b} />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My QR Tickets"
        description="Digital parking passes with unique non-personal QR tokens for gate entry and exit."
      />

      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">Active ({active.length})</TabsTrigger>
          <TabsTrigger value="used">Used ({used.length})</TabsTrigger>
          <TabsTrigger value="expired">Expired ({expired.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="active">
          {renderGrid(active, 'No active QR tickets')}
        </TabsContent>
        <TabsContent value="used">
          {renderGrid(used, 'No used tickets yet')}
        </TabsContent>
        <TabsContent value="expired">
          {renderGrid(expired, 'No expired or cancelled tickets')}
        </TabsContent>
      </Tabs>
    </div>
  );
}
