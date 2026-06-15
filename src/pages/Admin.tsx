import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/use-auth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import AdminStats from '@/components/admin/AdminStats';
import AdminProducts from '@/components/admin/AdminProducts';
import AdminOrders from '@/components/admin/AdminOrders';
import AdminCategories from '@/components/admin/AdminCategories';
import RevenueChart from '@/components/admin/RevenueChart';

export default function Admin() {
  const { isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [stats, setStats] = useState({ products: 0, orders: 0, users: 0, revenue: 0 });

  useEffect(() => {
    if (!authLoading && !isAdmin) { navigate('/'); toast.error('Admin access required'); return; }
    if (isAdmin) loadData();
  }, [isAdmin, authLoading]);

  async function loadData() {
    const [prods, cats, ords] = await Promise.all([
      supabase.from('products').select('*, categories(name)').order('created_at', { ascending: false }),
      supabase.from('categories').select('*'),
      supabase.from('orders').select('*, profiles(full_name)').order('created_at', { ascending: false }),
    ]);
    setProducts(prods.data || []);
    setCategories(cats.data || []);
    setOrders(ords.data || []);
    setStats({
      products: prods.data?.length || 0,
      orders: ords.data?.length || 0,
      users: 0,
      revenue: (ords.data || []).reduce((s: number, o: any) => s + Number(o.total_amount), 0),
    });
  }

  if (authLoading) return <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Seller Dashboard</h1>
        <p className="text-muted-foreground mt-1">Manage your products, orders, and categories.</p>
      </div>

      <AdminStats stats={stats} />
      <RevenueChart orders={orders} />

      <Tabs defaultValue="products">
        <TabsList className="mb-6">
          <TabsTrigger value="products">Products ({products.length})</TabsTrigger>
          <TabsTrigger value="orders">Orders ({orders.length})</TabsTrigger>
          <TabsTrigger value="categories">Categories ({categories.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <AdminProducts products={products} categories={categories} onRefresh={loadData} />
        </TabsContent>

        <TabsContent value="orders">
          <AdminOrders orders={orders} onRefresh={loadData} />
        </TabsContent>

        <TabsContent value="categories">
          <AdminCategories categories={categories} onRefresh={loadData} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
