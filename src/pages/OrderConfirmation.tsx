import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    if (id) {
      supabase.from('orders').select('*').eq('id', id).single().then(({ data }) => setOrder(data));
    }
  }, [id]);

  return (
    <div className="container mx-auto px-4 py-20 text-center max-w-lg">
      <div className="animate-fade-in-up">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
          <CheckCircle className="h-10 w-10 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
        <p className="text-muted-foreground mb-8">Thank you for your order. Your items will be delivered soon.</p>

        {order && (
          <Card className="text-left mb-8">
            <CardContent className="pt-6 space-y-3">
              <div className="flex justify-between"><span className="text-muted-foreground">Order ID</span><span className="font-mono text-sm">{order.id.slice(0, 8)}...</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Total</span><span className="font-bold">₹{Number(order.total_amount).toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Payment</span><span>Cash on Delivery</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Status</span><span className="capitalize font-medium">{order.status}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Ship to</span><span>{order.shipping_name}, {order.shipping_city}</span></div>
            </CardContent>
          </Card>
        )}

        <div className="flex flex-col gap-3">
          <Button asChild><Link to="/profile"><Package className="mr-2 h-4 w-4" /> View My Orders</Link></Button>
          <Button variant="outline" asChild><Link to="/products">Continue Shopping</Link></Button>
        </div>
      </div>
    </div>
  );
}
