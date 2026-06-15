# Mobile Shop Management System

A modern, responsive e-commerce and management platform for a mobile phone shop, built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Supabase**.

## 🚀 Features

- **Product Showcase & Browsing**: Explore latest mobile devices with advanced filtering, sorting, and search.
- **Product Comparison**: Compare specifications side-by-side to make informed decisions.
- **Shopping Cart & Checkout**: Seamless cart experience with real-time total updates and a secure checkout flow.
- **User Authentication**: Secure sign-up, login, and user profile management via Supabase.
- **Order Management**: Order confirmation and order history tracking.
- **Admin Dashboard**: Management panel to add, edit, or remove mobile products, view orders, and manage inventory.
- **Responsive Design**: Optimised for mobile, tablet, and desktop devices.

## 🛠️ Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Vite, Lucide Icons, Shadcn UI
- **Backend & Database**: Supabase (Auth, Database, Storage)
- **State & Queries**: TanStack Query (React Query)
- **Routing**: React Router DOM

## 📦 Getting Started

### Prerequisites

Make sure you have Node.js (v18+) or Bun installed.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/shivrajtalwar07/Mobile-Shop-Management-System.git
   cd Mobile-Shop-Management-System
   ```

2. Install dependencies:
   ```bash
   npm install
   # or if using Bun
   bun install
   ```

3. Configure Environment Variables:
   Create a `.env` file in the root directory and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Run the development server:
   ```bash
   npm run dev
   # or with Bun
   bun dev
   ```

5. Open your browser and navigate to `http://localhost:5173`.
