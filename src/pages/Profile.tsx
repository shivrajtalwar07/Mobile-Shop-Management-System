import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Package, MapPin, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/use-auth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    loadProfile();
    loadOrders();
  }, [user]);

  async function loadProfile() {
    const { data } = await supabase.from('profiles').select('*').eq('user_id', user!.id).single();
    setProfile(data);
  }

  async function loadOrders() {
    const { data } = await supabase.from('orders').select('*, order_items(*, products(name, image_url))').eq('user_id', user!.id).order('created_at', { ascending: false });
    setOrders(data || []);
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.from('profiles').update({
      full_name: profile.full_name,
      phone: profile.phone,
      address: profile.address,
      city: profile.city,
      state: profile.state,
      pincode: profile.pincode,
    }).eq('user_id', user!.id);
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Profile updated!');
  }

  const statusColors: Record<string, string> = {
    pending: 'bg-accent text-accent-foreground',
    confirmed: 'bg-primary/10 text-primary',
    shipped: 'bg-primary/20 text-primary',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-destructive/10 text-destructive',
  };

  if (!profile) return <div className="container mx-auto px-4 py-20 text-center">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">My Account</h1>
      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile"><User className="mr-2 h-4 w-4" /> Profile</TabsTrigger>
          <TabsTrigger value="orders"><Package className="mr-2 h-4 w-4" /> Orders ({orders.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5" /> Personal Info & Address</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={saveProfile} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input placeholder="Full Name" value={profile.full_name || ''} onChange={e => setProfile({ ...profile, full_name: e.target.value })} />
                  <Input placeholder="Phone" value={profile.phone || ''} onChange={e => setProfile({ ...profile, phone: e.target.value })} />
                </div>
                <Input placeholder="Address" value={profile.address || ''} onChange={e => setProfile({ ...profile, address: e.target.value })} />
                <div className="grid grid-cols-3 gap-4">
                  <Input placeholder="City" value={profile.city || ''} onChange={e => setProfile({ ...profile, city: e.target.value })} />
                  <Input placeholder="State" value={profile.state || ''} onChange={e => setProfile({ ...profile, state: e.target.value })} />
                  <Input placeholder="PIN Code" value={profile.pincode || ''} onChange={e => setProfile({ ...profile, pincode: e.target.value })} />
                </div>
                <Button type="submit" disabled={loading}><Save className="mr-2 h-4 w-4" /> {loading ? 'Saving...' : 'Save Changes'}</Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="mt-6 space-y-4">
          {orders.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">No orders yet</div>
          ) : orders.map(order => (
            <Card key={order.id}>
              <CardContent className="pt-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Order #{order.id.slice(0, 8)}</p>
                    <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={statusColors[order.status] || ''}>{order.status}</Badge>
                    <span className="font-bold">₹{Number(order.total_amount).toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  {order.order_items?.map((item: any) => (
                    <div key={item.id} className="flex items-center gap-3 text-sm">
                      <div className="h-10 w-10 rounded bg-muted/50 overflow-hidden shrink-0">
                        {item.products?.image_url ? (
                          <img src={item.products.image_url} alt="" className="h-full w-full object-cover" />
                        ) : <div className="h-full w-full bg-muted" />}
                      </div>
                      <span className="flex-1">{item.products?.name}</span>
                      <span className="text-muted-foreground">×{item.quantity}</span>
                      <span className="font-medium">₹{Number(item.price).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
