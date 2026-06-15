import { Star, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { addToCart } from '@/lib/cart-store';
import { toast } from 'sonner';

type Props = {
  id: string;
  name: string;
  price: number;
  original_price?: number | null;
  image_url?: string | null;
  rating?: number | null;
  brand?: string | null;
  in_stock?: boolean | null;
  featured?: boolean | null;
};

export default function ProductCard({ id, name, price, original_price, image_url, rating, brand, in_stock, featured }: Props) {
  const discount = original_price && original_price > price
    ? Math.round(((original_price - price) / original_price) * 100)
    : 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({ id, name, price, image_url: image_url ?? null });
    toast.success(`${name} added to cart!`);
  };

  return (
    <Link to={`/products/${id}`}>
      <Card className="group card-hover overflow-hidden border">
        <div className="relative aspect-square bg-muted/50 overflow-hidden">
          {image_url ? (
            <img src={image_url} alt={name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">No Image</div>
          )}
          {discount > 0 && (
            <Badge className="absolute top-3 left-3 font-bold">
              -{discount}%
            </Badge>
          )}
          {featured && (
            <Badge variant="outline" className="absolute top-3 right-3 bg-background">
              Featured
            </Badge>
          )}
        </div>
        <CardContent className="p-4">
          {brand && <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">{brand}</p>}
          <h3 className="font-semibold text-sm line-clamp-2 mb-2 group-hover:text-muted-foreground transition-colors">{name}</h3>
          <div className="flex items-center gap-1 mb-2">
            {rating && rating > 0 ? (
              <>
                <Star className="h-3.5 w-3.5 fill-foreground text-foreground" />
                <span className="text-xs font-medium">{Number(rating).toFixed(1)}</span>
              </>
            ) : (
              <span className="text-xs text-muted-foreground">No ratings yet</span>
            )}
          </div>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-lg font-bold">₹{price.toLocaleString('en-IN')}</span>
              {original_price && original_price > price && (
                <span className="ml-2 text-sm text-muted-foreground line-through">₹{original_price.toLocaleString('en-IN')}</span>
              )}
            </div>
            <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-primary hover:text-primary-foreground" onClick={handleAdd} disabled={!in_stock}>
              <ShoppingCart className="h-4 w-4" />
            </Button>
          </div>
          {!in_stock && <p className="text-xs text-destructive mt-1 font-medium">Out of Stock</p>}
        </CardContent>
      </Card>
    </Link>
  );
}
