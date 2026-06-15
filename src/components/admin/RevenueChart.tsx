import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface RevenueChartProps {
  orders: any[];
}

export default function RevenueChart({ orders }: RevenueChartProps) {
  const chartData = useMemo(() => {
    const grouped: Record<string, number> = {};
    for (const o of orders) {
      const date = new Date(o.created_at);
      const key = date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
      grouped[key] = (grouped[key] || 0) + Number(o.total_amount);
    }
    return Object.entries(grouped)
      .slice(-14)
      .map(([date, revenue]) => ({ date, revenue }));
  }, [orders]);

  if (chartData.length === 0) {
    return (
      <Card className="border border-border/50 mb-8">
        <CardHeader><CardTitle className="text-base">Revenue Overview</CardTitle></CardHeader>
        <CardContent className="text-center text-muted-foreground py-8 text-sm">No order data to display yet</CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-border/50 mb-8">
      <CardHeader><CardTitle className="text-base">Revenue Overview</CardTitle></CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
            <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <Tooltip
              formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
              contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }}
            />
            <Bar dataKey="revenue" fill="hsl(var(--foreground))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
