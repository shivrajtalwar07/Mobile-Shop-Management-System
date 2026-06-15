import { useState, useRef } from 'react';
import { Plus, Pencil, Trash2, Search, Upload, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AdminProductsProps {
  products: any[];
  categories: any[];
  onRefresh: () => void;
}

const emptyProduct = {
  name: '', description: '', price: '', original_price: '', brand: '', ram: '', storage: '',
  battery: '', os: '', camera: '', display: '', image_url: '', category_id: '', featured: false, in_stock: true,
};

export default function AdminProducts({ products, categories, onRefresh }: AdminProductsProps) {
  const [editProduct, setEditProduct] = useState<any>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.brand || '').toLowerCase().includes(search.toLowerCase())
  );

  async function uploadImage(file: File) {
    setUploading(true);
    const ext = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('product-images').upload(fileName, file);
    if (error) { toast.error('Upload failed: ' + error.message); setUploading(false); return; }
    const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(fileName);
    setEditProduct((prev: any) => ({ ...prev, image_url: urlData.publicUrl }));
    toast.success('Image uploaded!');
    setUploading(false);
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    const data = {
      ...editProduct,
      price: Number(editProduct.price),
      original_price: editProduct.original_price ? Number(editProduct.original_price) : null,
      category_id: editProduct.category_id || null,
    };
    delete data.categories;

    if (editProduct.id) {
      const { error } = await supabase.from('products').update(data).eq('id', editProduct.id);
      if (error) { toast.error(error.message); return; }
      toast.success('Product updated!');
    } else {
      delete data.id;
      const { error } = await supabase.from('products').insert(data);
      if (error) { toast.error(error.message); return; }
      toast.success('Product added!');
    }
    setShowDialog(false);
    setEditProduct(null);
    onRefresh();
  }

  async function deleteProduct(id: string) {
    if (!confirm('Delete this product?')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    toast.success('Product deleted');
    onRefresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditProduct(emptyProduct)} className="shrink-0">
              <Plus className="mr-2 h-4 w-4" /> Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editProduct?.id ? 'Edit Product' : 'Add Product'}</DialogTitle>
            </DialogHeader>
            {editProduct && (
              <form onSubmit={saveProduct} className="space-y-4">
                <Input placeholder="Product Name *" value={editProduct.name} onChange={e => setEditProduct({ ...editProduct, name: e.target.value })} required />
                <Textarea placeholder="Description" value={editProduct.description || ''} onChange={e => setEditProduct({ ...editProduct, description: e.target.value })} />
                <div className="grid grid-cols-2 gap-4">
                  <Input type="number" placeholder="Price (₹) *" value={editProduct.price} onChange={e => setEditProduct({ ...editProduct, price: e.target.value })} required />
                  <Input type="number" placeholder="Original Price (₹)" value={editProduct.original_price || ''} onChange={e => setEditProduct({ ...editProduct, original_price: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input placeholder="Brand" value={editProduct.brand || ''} onChange={e => setEditProduct({ ...editProduct, brand: e.target.value })} />
                  <Select value={editProduct.category_id || ''} onValueChange={v => setEditProduct({ ...editProduct, category_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                    <SelectContent>
                      {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <Input placeholder="RAM" value={editProduct.ram || ''} onChange={e => setEditProduct({ ...editProduct, ram: e.target.value })} />
                  <Input placeholder="Storage" value={editProduct.storage || ''} onChange={e => setEditProduct({ ...editProduct, storage: e.target.value })} />
                  <Input placeholder="Battery" value={editProduct.battery || ''} onChange={e => setEditProduct({ ...editProduct, battery: e.target.value })} />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <Input placeholder="OS" value={editProduct.os || ''} onChange={e => setEditProduct({ ...editProduct, os: e.target.value })} />
                  <Input placeholder="Camera" value={editProduct.camera || ''} onChange={e => setEditProduct({ ...editProduct, camera: e.target.value })} />
                  <Input placeholder="Display" value={editProduct.display || ''} onChange={e => setEditProduct({ ...editProduct, display: e.target.value })} />
                </div>

                {/* Image Upload Section */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Product Image</label>
                  <div className="flex gap-3 items-start">
                    {editProduct.image_url ? (
                      <div className="relative w-20 h-20 rounded-lg border overflow-hidden flex-shrink-0">
                        <img src={editProduct.image_url} alt="Preview" className="w-full h-full object-cover" />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-0.5 right-0.5 h-5 w-5"
                          onClick={() => setEditProduct({ ...editProduct, image_url: '' })}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <div className="w-20 h-20 rounded-lg border border-dashed flex items-center justify-center flex-shrink-0">
                        <Image className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 space-y-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={e => { if (e.target.files?.[0]) uploadImage(e.target.files[0]); }}
                      />
                      <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                        <Upload className="mr-2 h-4 w-4" /> {uploading ? 'Uploading…' : 'Upload Image'}
                      </Button>
                      <p className="text-xs text-muted-foreground">Or paste an image URL below</p>
                      <Input placeholder="Image URL" value={editProduct.image_url || ''} onChange={e => setEditProduct({ ...editProduct, image_url: e.target.value })} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={editProduct.featured} onChange={e => setEditProduct({ ...editProduct, featured: e.target.checked })} className="rounded" />
                    Featured
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={editProduct.in_stock} onChange={e => setEditProduct({ ...editProduct, in_stock: e.target.checked })} className="rounded" />
                    In Stock
                  </label>
                </div>
                <Button type="submit" className="w-full">{editProduct.id ? 'Update Product' : 'Add Product'}</Button>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border border-border/50">
        <CardContent className="pt-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No products found</TableCell></TableRow>
              ) : filtered.map(p => (
                <TableRow key={p.id} className="hover:bg-muted/50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {p.image_url && (
                        <img src={p.image_url} alt={p.name} className="w-10 h-10 rounded-lg object-cover border border-border" />
                      )}
                      <div>
                        <p className="font-medium max-w-[180px] truncate">{p.name}</p>
                        {p.featured && <Badge variant="outline" className="text-[10px] mt-0.5">Featured</Badge>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">₹{Number(p.price).toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-sm">{p.brand || '—'}</TableCell>
                  <TableCell className="text-sm">{p.categories?.name || '—'}</TableCell>
                  <TableCell>
                    <Badge variant={p.in_stock ? 'default' : 'destructive'} className="text-xs">
                      {p.in_stock ? 'In Stock' : 'Out'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => { setEditProduct(p); setShowDialog(true); }}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => deleteProduct(p.id)}>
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
