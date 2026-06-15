import { Package, ShoppingBag, Users, BarChart3, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface AdminStatsProps {
  stats: { products: number; orders: number; users: number; revenue: number };
}

export default function AdminStats({ stats }: AdminStatsProps) {
  const items = [
    { label: 'Products', value: stats.products, icon: Package, accent: 'bg-foreground/5' },
    { label: 'Orders', value: stats.orders, icon: ShoppingBag, accent: 'bg-foreground/5' },
    { label: 'Revenue', value: `₹${stats.revenue.toLocaleString('en-IN')}`, icon: TrendingUp, accent: 'bg-foreground/5' },
    { label: 'Users', value: stats.users || '—', icon: Users, accent: 'bg-foreground/5' },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 mb-8 lg:grid-cols-4">
      {items.map(s => (
        <Card key={s.label} className="border border-border/50 hover:border-foreground/20 transition-colors">
          <CardContent className="flex items-center gap-4 py-6">
            <div className={`${s.accent} rounded-xl p-3`}>
              <s.icon className="h-5 w-5 text-foreground" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">{s.label}</p>
              <p className="text-2xl font-bold tracking-tight">{s.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
