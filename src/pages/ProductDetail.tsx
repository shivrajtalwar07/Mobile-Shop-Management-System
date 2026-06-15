import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, ShoppingCart, GitCompareArrows, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import ProductCard from '@/components/ProductCard';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { addToCart } from '@/lib/cart-store';
import { toast } from 'sonner';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [related, setRelated] = useState<any[]>([]);
  const [qty, setQty] = useState(1);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    loadProduct();
    loadReviews();
  }, [id]);

  async function loadProduct() {
    setLoading(true);
    const { data } = await supabase.from('products').select('*, categories(name)').eq('id', id!).single();
    setProduct(data);
    if (data?.category_id) {
      const { data: rel } = await supabase.from('products').select('*').eq('category_id', data.category_id).neq('id', id!).limit(4);
      setRelated(rel || []);
    }
    setLoading(false);
  }

  async function loadReviews() {
    const { data } = await supabase.from('reviews').select('*, profiles(full_name)').eq('product_id', id!).order('created_at', { ascending: false });
    setReviews(data || []);
  }

  async function submitReview() {
    if (!user) { toast.error('Please sign in to leave a review'); return; }
    const { error } = await supabase.from('reviews').insert({
      product_id: id!,
      user_id: user.id,
      rating: newReview.rating,
      comment: newReview.comment,
    });
    if (error) { toast.error(error.message); return; }
    toast.success('Review submitted!');
    setNewReview({ rating: 5, comment: '' });
    loadReviews();
  }

  if (loading) return <div className="container mx-auto px-4 py-20 text-center"><div className="h-8 w-32 mx-auto bg-muted animate-pulse rounded" /></div>;
  if (!product) return <div className="container mx-auto px-4 py-20 text-center">Product not found</div>;

  const specs = [
    { label: 'Brand', value: product.brand },
    { label: 'RAM', value: product.ram },
    { label: 'Storage', value: product.storage },
    { label: 'Battery', value: product.battery },
    { label: 'OS', value: product.os },
    { label: 'Camera', value: product.camera },
    { label: 'Display', value: product.display },
  ].filter(s => s.value);

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" asChild className="mb-6">
        <Link to="/products"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Products</Link>
      </Button>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Image */}
        <div className="aspect-square rounded-2xl bg-muted/50 overflow-hidden">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground text-lg">No Image</div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-6">
          <div>
            {product.categories?.name && (
              <Badge variant="secondary" className="mb-2">{product.categories.name}</Badge>
            )}
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-accent-foreground text-accent-foreground" />
                <span className="font-semibold">{Number(product.rating || 0).toFixed(1)}</span>
              </div>
              <span className="text-sm text-muted-foreground">({product.review_count || 0} reviews)</span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold">₹{Number(product.price).toLocaleString('en-IN')}</span>
              {product.original_price && product.original_price > product.price && (
                <>
                  <span className="text-xl text-muted-foreground line-through">₹{Number(product.original_price).toLocaleString('en-IN')}</span>
                  <Badge className="bg-secondary text-secondary-foreground">
                    {Math.round(((product.original_price - product.price) / product.original_price) * 100)}% OFF
                  </Badge>
                </>
              )}
            </div>
          </div>

          {product.description && <p className="text-muted-foreground">{product.description}</p>}

          <div className="flex items-center gap-4">
            <div className="flex items-center border rounded-lg">
              <Button variant="ghost" size="icon" onClick={() => setQty(Math.max(1, qty - 1))}><Minus className="h-4 w-4" /></Button>
              <span className="w-10 text-center font-semibold">{qty}</span>
              <Button variant="ghost" size="icon" onClick={() => setQty(qty + 1)}><Plus className="h-4 w-4" /></Button>
            </div>
            <Button className="flex-1 gradient-hero text-primary-foreground font-bold" size="lg" onClick={() => {
              for (let i = 0; i < qty; i++) addToCart({ id: product.id, name: product.name, price: product.price, image_url: product.image_url });
              toast.success(`Added ${qty}x ${product.name} to cart`);
            }} disabled={!product.in_stock}>
              <ShoppingCart className="mr-2 h-5 w-5" />
              {product.in_stock ? 'Add to Cart' : 'Out of Stock'}
            </Button>
          </div>

          <Button variant="outline" asChild>
            <Link to={`/compare?phones=${product.id}`}>
              <GitCompareArrows className="mr-2 h-4 w-4" /> Compare with Other Phones
            </Link>
          </Button>

          {/* Specs */}
          {specs.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-lg">Specifications</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableBody>
                    {specs.map(s => (
                      <TableRow key={s.label}>
                        <TableCell className="font-medium text-muted-foreground w-32">{s.label}</TableCell>
                        <TableCell>{s.value}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold mb-6">Reviews</h2>
        {user && (
          <Card className="mb-8">
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-3">Write a Review</h3>
              <div className="flex items-center gap-2 mb-3">
                {[1, 2, 3, 4, 5].map(s => (
                  <button key={s} onClick={() => setNewReview(r => ({ ...r, rating: s }))}>
                    <Star className={`h-5 w-5 ${s <= newReview.rating ? 'fill-accent-foreground text-accent-foreground' : 'text-muted'}`} />
                  </button>
                ))}
              </div>
              <Textarea placeholder="Share your experience..." value={newReview.comment} onChange={e => setNewReview(r => ({ ...r, comment: e.target.value }))} className="mb-3" />
              <Button onClick={submitReview}>Submit Review</Button>
            </CardContent>
          </Card>
        )}
        {reviews.length === 0 ? (
          <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map(r => (
              <Card key={r.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{r.profiles?.full_name || 'Anonymous'}</span>
                      <div className="flex">{[...Array(5)].map((_, i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? 'fill-accent-foreground text-accent-foreground' : 'text-muted'}`} />
                      ))}</div>
                    </div>
                    <span className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  {r.comment && <p className="text-sm text-muted-foreground">{r.comment}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold mb-6">Related Products</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map(p => <ProductCard key={p.id} {...p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
