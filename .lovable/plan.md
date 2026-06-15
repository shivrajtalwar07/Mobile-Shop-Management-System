
# AI-Powered Mobile Shopping E-Commerce Website

## Design System
- **Color palette**: White background with bold Red (#E53E3E) and Blue (#3B82F6) accents
- **Style**: Bold & vibrant — strong typography, dynamic cards, eye-catching CTAs, smooth animations
- **Fully responsive** mobile-first design

## Pages & Features

### 1. Landing / Home Page
- Hero banner with animated gradient (red/blue)
- Featured phones carousel
- Category quick links (Smartphones, Accessories)
- Trending deals section
- AI Chatbot floating button (bottom-right)

### 2. Product Catalog
- Grid/list view toggle for phones & accessories
- Smart filters: Brand, Price range (₹), RAM, Storage, Battery, OS
- Sort by: Price, Rating, Newest
- Product cards with image, price, rating badge, quick "Add to Cart"

### 3. Product Detail Page
- Image gallery with zoom
- Specs table (RAM, Storage, Camera, Battery, Display)
- Reviews & ratings section (star ratings + text reviews)
- "Add to Cart" and "Compare" buttons
- Related products section

### 4. Phone Comparison Tool
- Select 2-3 phones side-by-side
- Compare specs, price, ratings in a table
- Highlight differences

### 5. AI Chatbot (Lovable AI powered)
- Slide-up chat panel from floating button
- Streaming responses with markdown rendering
- Understands queries like "Best gaming phone under ₹20,000"
- Returns product recommendations from the database
- Edge function backend using Lovable AI Gateway

### 6. Shopping Cart & Checkout
- Cart sidebar/page with quantity controls
- Order summary with total
- Cash-on-Delivery checkout form (name, phone, address)
- Order confirmation page

### 7. User Authentication
- Login / Register pages (email + password)
- User profile page (order history, saved addresses)

### 8. Admin Dashboard
- Protected admin route
- **Products management**: Add, edit, delete phones & accessories with images, specs, pricing
- **Orders management**: View all orders, update order status
- **Users management**: View registered users
- Stats overview (total products, orders, users)

## Database (Lovable Cloud / Supabase)
- Tables: products, categories, reviews, orders, order_items, profiles, user_roles
- RLS policies for secure data access
- Admin role for dashboard access

## Modules Summary
| Module | Description |
|--------|------------|
| User Auth | Register, login, profile |
| Product Catalog | Browse, filter, search phones |
| Product Detail | Specs, reviews, gallery |
| Comparison | Side-by-side phone comparison |
| AI Chatbot | Smart product recommendations via Lovable AI |
| Cart & Checkout | COD-based ordering |
| Admin Panel | Full CRUD for products, orders, users |
