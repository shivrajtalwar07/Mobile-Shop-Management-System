import { Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t mt-auto">
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
                <Smartphone className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold">MobiShop</span>
            </div>
            <p className="text-sm text-muted-foreground">Your one-stop shop for the latest smartphones and accessories at the best prices.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Quick Links</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/products" className="hover:text-foreground transition-colors">All Products</Link>
              <Link to="/compare" className="hover:text-foreground transition-colors">Compare Phones</Link>
              <Link to="/cart" className="hover:text-foreground transition-colors">Cart</Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Customer Service</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <span>Cash on Delivery Available</span>
              <span>Free Shipping on ₹10,000+</span>
              <span>Easy Returns</span>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Contact</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <span>support@mobishop.in</span>
              <span>+91 98765 43210</span>
              <span>Mon-Sat 9AM-6PM IST</span>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t pt-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} MobiShop. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
