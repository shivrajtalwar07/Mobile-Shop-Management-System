import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Package, MapPin, Phone, CreditCard } from 'lucide-react';

interface AdminOrdersProps {
  orders: any[];
  onRefresh: () => void;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
  shipped: 'bg-purple-100 text-purple-800 border-purple-200',
  delivered: 'bg-green-100 text-green-800 border-green-200',
  cancelled: 'bg-red-100 text-red-800 border-red-200',
};

export default function AdminOrders({ orders, onRefresh }: AdminOrdersProps) {
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);

  async function updateOrderStatus(orderId: string, status: string) {
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (error) { toast.error(error.message); return; }
    toast.success('Order status updated');
    onRefresh();
  }

  async function openOrderDetail(order: any) {
    setSelectedOrder(order);
    setLoadingItems(true);
    const { data } = await supabase
      .from('order_items')
      .select('*, products(name, image_url, brand)')
      .eq('order_id', order.id);
    setOrderItems(data || []);
    setLoadingItems(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-3 flex-wrap">
        {['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(s => {
          const count = s === 'all' ? orders.length : orders.filter(o => o.status === s).length;
          return (
            <Badge key={s} variant="outline" className="capitalize cursor-default">
              {s} ({count})
            </Badge>
          );
        })}
      </div>
      <Card className="border border-border/50">
        <CardContent className="pt-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No orders yet</TableCell></TableRow>
              ) : orders.map(o => (
                <TableRow key={o.id} className="hover:bg-muted/50 cursor-pointer" onClick={() => openOrderDetail(o)}>
                  <TableCell className="font-mono text-xs">{o.id.slice(0, 8)}…</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{o.profiles?.full_name || o.shipping_name || '—'}</p>
                      {o.shipping_city && <p className="text-xs text-muted-foreground">{o.shipping_city}, {o.shipping_state}</p>}
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold font-mono">₹{Number(o.total_amount).toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{new Date(o.created_at).toLocaleDateString('en-IN')}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs uppercase">{o.payment_method}</Badge></TableCell>
                  <TableCell onClick={e => e.stopPropagation()}>
                    <Select value={o.status} onValueChange={v => updateOrderStatus(o.id, v)}>
                      <SelectTrigger className={`w-32 text-xs border ${statusColors[o.status] || ''}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(s => (
                          <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Order Detail Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={open => { if (!open) setSelectedOrder(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" /> Order Details
            </DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Order ID</p>
                  <p className="font-mono text-xs">{selectedOrder.id.slice(0, 12)}…</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Date</p>
                  <p>{new Date(selectedOrder.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <Badge className={`capitalize ${statusColors[selectedOrder.status] || ''}`}>{selectedOrder.status}</Badge>
                </div>
                <div>
                  <p className="text-muted-foreground">Payment</p>
                  <p className="uppercase text-xs font-medium flex items-center gap-1"><CreditCard className="h-3 w-3" />{selectedOrder.payment_method}</p>
                </div>
              </div>

              <Separator />

              {/* Shipping */}
              <div className="text-sm space-y-1">
                <p className="font-semibold flex items-center gap-1"><MapPin className="h-4 w-4" /> Shipping</p>
                <p>{selectedOrder.shipping_name}</p>
                {selectedOrder.shipping_phone && <p className="flex items-center gap-1 text-muted-foreground"><Phone className="h-3 w-3" />{selectedOrder.shipping_phone}</p>}
                <p className="text-muted-foreground">{[selectedOrder.shipping_address, selectedOrder.shipping_city, selectedOrder.shipping_state, selectedOrder.shipping_pincode].filter(Boolean).join(', ')}</p>
              </div>

              <Separator />

              {/* Items */}
              <div>
                <p className="font-semibold text-sm mb-2">Items</p>
                {loadingItems ? (
                  <p className="text-muted-foreground text-sm">Loading…</p>
                ) : orderItems.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No items found</p>
                ) : (
                  <div className="space-y-3">
                    {orderItems.map(item => (
                      <div key={item.id} className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                          {item.products?.image_url ? (
                            <img src={item.products.image_url} alt={item.products.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-xs text-muted-foreground">N/A</div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.products?.name || 'Unknown Product'}</p>
                          <p className="text-xs text-muted-foreground">{item.products?.brand || ''} · Qty: {item.quantity}</p>
                        </div>
                        <p className="font-mono text-sm font-semibold">₹{Number(item.price * item.quantity).toLocaleString('en-IN')}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span className="font-mono">₹{Number(selectedOrder.total_amount).toLocaleString('en-IN')}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
