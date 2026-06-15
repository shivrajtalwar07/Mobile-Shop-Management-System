import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Smartphone, Headphones, Shield, Truck, Zap, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import ProductCard from '@/components/ProductCard';
import ParticleBackground from '@/components/ParticleBackground';
import { supabase } from '@/integrations/supabase/client';

const Index = () => {
  const [featured, setFeatured] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    supabase.from('products').select('*').eq('featured', true).limit(4).then(({ data }) => setFeatured(data || []));
    supabase.from('categories').select('*').then(({ data }) => setCategories(data || []));
  }, []);

  const iconMap: Record<string, typeof Smartphone> = {
    smartphone: Smartphone,
    headphones: Headphones,
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-background py-24 lg:py-36">
        <ParticleBackground />
        <div className="container relative mx-auto px-4 text-center z-10">
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl animate-fade-in-up">
            Your Next Phone,<br />
            <span className="text-muted-foreground">Delivered to Your Door</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            Explore the latest smartphones with AI-powered recommendations. Compare, choose, and order with Cash on Delivery.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <Button asChild size="lg" className="font-bold px-8 rounded-full">
              <Link to="/products">Browse Phones <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full bg-foreground text-background hover:bg-foreground/90">
              <Link to="/compare">Compare Phones</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features bar */}
      <section className="border-y">
        <div className="container mx-auto grid grid-cols-2 gap-4 px-4 py-6 md:grid-cols-4">
          {[
            { icon: Truck, label: 'Free Shipping', desc: 'On orders ₹10,000+' },
            { icon: Shield, label: 'Warranty', desc: '1 Year Guaranteed' },
            { icon: Zap, label: 'Fast Delivery', desc: '2-5 Business Days' },
            { icon: Star, label: 'COD Available', desc: 'Cash on Delivery' },
          ].map(f => (
            <div key={f.label} className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/5">
                <f.icon className="h-5 w-5 text-foreground" />
              </div>
              <div>
                <p className="text-sm font-semibold">{f.label}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold mb-8 text-center">Shop by Category</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map(cat => {
              const Icon = iconMap[cat.icon?.toLowerCase()] || Smartphone;
              return (
                <Link key={cat.id} to={`/products?category=${cat.id}`}>
                  <Card className="card-hover text-center p-6 group cursor-pointer border">
                    <CardContent className="p-0 flex flex-col items-center gap-3">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/5 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                        <Icon className="h-7 w-7 transition-colors" />
                      </div>
                      <h3 className="font-semibold">{cat.name}</h3>
                      {cat.description && <p className="text-xs text-muted-foreground">{cat.description}</p>}
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featured.length > 0 && (
        <section className="border-t">
          <div className="container mx-auto px-4 py-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">Featured Phones</h2>
              <Button asChild variant="ghost">
                <Link to="/products">View All <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map(p => (
                <ProductCard key={p.id} {...p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="container mx-auto px-4 py-20">
        <Card className="bg-primary text-primary-foreground text-center p-12 rounded-3xl border-0">
          <h2 className="text-3xl font-bold mb-4">Can't Decide? Ask AI!</h2>
          <p className="text-primary-foreground/70 mb-6 max-w-lg mx-auto">
            Our AI chatbot helps you find the perfect phone based on your budget, preferences, and needs.
          </p>
          <Button size="lg" variant="secondary" className="font-bold rounded-full">
            Try AI Assistant →
          </Button>
        </Card>
      </section>
    </div>
  );
};

export default Index;
