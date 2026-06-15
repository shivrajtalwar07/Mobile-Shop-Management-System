import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, X, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';

export default function Compare() {
  const [searchParams] = useSearchParams();
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [selected, setSelected] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('products').select('*').then(({ data }) => {
      setAllProducts(data || []);
      const preselect = searchParams.get('phones');
      if (preselect && data) {
        const ids = preselect.split(',');
        setSelected(data.filter(p => ids.includes(p.id)));
      }
      setLoading(false);
    });
  }, []);

  function addPhone(id: string) {
    if (selected.length >= 3) return;
    const phone = allProducts.find(p => p.id === id);
    if (phone && !selected.find(s => s.id === id)) {
      setSelected([...selected, phone]);
    }
  }

  function removePhone(id: string) {
    setSelected(selected.filter(s => s.id !== id));
  }

  const specs = ['brand', 'price', 'ram', 'storage', 'battery', 'os', 'camera', 'display', 'rating'];
  const specLabels: Record<string, string> = { brand: 'Brand', price: 'Price', ram: 'RAM', storage: 'Storage', battery: 'Battery', os: 'OS', camera: 'Camera', display: 'Display', rating: 'Rating' };

  const available = allProducts.filter(p => !selected.find(s => s.id === p.id));

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Compare Phones</h1>
      <p className="text-muted-foreground mb-8">Select up to 3 phones to compare side-by-side</p>

      {/* Selection */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-10">
        {[0, 1, 2].map(i => (
          <div key={i}>
            {selected[i] ? (
              <Card className="relative">
                <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={() => removePhone(selected[i].id)}>
                  <X className="h-4 w-4" />
                </Button>
                <CardContent className="pt-6 text-center">
                  <div className="aspect-square w-32 mx-auto rounded-xl bg-muted/50 overflow-hidden mb-3">
                    {selected[i].image_url ? (
                      <img src={selected[i].image_url} alt={selected[i].name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-muted-foreground text-sm">No Image</div>
                    )}
                  </div>
                  <h3 className="font-semibold text-sm">{selected[i].name}</h3>
                  <p className="text-lg font-bold mt-1">₹{Number(selected[i].price).toLocaleString('en-IN')}</p>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-dashed">
                <CardContent className="pt-6 flex flex-col items-center gap-3">
                  <div className="h-32 flex items-center justify-center">
                    <Plus className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <Select onValueChange={addPhone}>
                    <SelectTrigger><SelectValue placeholder="Select a phone" /></SelectTrigger>
                    <SelectContent>
                      {available.map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>
            )}
          </div>
        ))}
      </div>

      {/* Comparison Table */}
      {selected.length >= 2 && (
        <Card>
          <CardContent className="pt-6 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-32">Spec</TableHead>
                  {selected.map(p => (
                    <TableHead key={p.id} className="text-center font-semibold">{p.name}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {specs.map(spec => (
                  <TableRow key={spec}>
                    <TableCell className="font-medium text-muted-foreground">{specLabels[spec]}</TableCell>
                    {selected.map(p => {
                      let val = p[spec];
                      if (spec === 'price') val = `₹${Number(val).toLocaleString('en-IN')}`;
                      if (spec === 'rating') val = val ? `${Number(val).toFixed(1)} ⭐` : 'N/A';
                      // Highlight best
                      const isBest = spec === 'price'
                        ? Number(p.price) === Math.min(...selected.map(s => Number(s.price)))
                        : spec === 'rating'
                          ? Number(p.rating || 0) === Math.max(...selected.map(s => Number(s.rating || 0)))
                          : false;
                      return (
                        <TableCell key={p.id} className="text-center">
                          {isBest ? <Badge variant="default">{val || 'N/A'}</Badge> : (val || 'N/A')}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {selected.length < 2 && (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg">Select at least 2 phones to compare</p>
        </div>
      )}
    </div>
  );
}
