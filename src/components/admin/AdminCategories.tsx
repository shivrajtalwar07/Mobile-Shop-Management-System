import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AdminCategoriesProps {
  categories: any[];
  onRefresh: () => void;
}

export default function AdminCategories({ categories, onRefresh }: AdminCategoriesProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const { error } = await supabase.from('categories').insert({ name, description: description || null });
    if (error) { toast.error(error.message); return; }
    toast.success('Category added!');
    setName('');
    setDescription('');
    onRefresh();
  }

  async function deleteCategory(id: string) {
    if (!confirm('Delete this category?')) return;
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    toast.success('Category deleted');
    onRefresh();
  }

  return (
    <div className="space-y-6">
      <Card className="border border-border/50">
        <CardContent className="pt-6">
          <form onSubmit={addCategory} className="flex gap-4">
            <Input placeholder="Category name" value={name} onChange={e => setName(e.target.value)} required />
            <Input placeholder="Description (optional)" value={description} onChange={e => setDescription(e.target.value)} />
            <Button type="submit" className="shrink-0"><Plus className="mr-2 h-4 w-4" /> Add</Button>
          </form>
        </CardContent>
      </Card>
      <Card className="border border-border/50">
        <CardContent className="pt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell className="text-muted-foreground">{c.description || '—'}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => deleteCategory(c.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
