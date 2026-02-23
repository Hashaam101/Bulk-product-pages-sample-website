import { readProducts } from '@/lib/products';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';

export const metadata: Metadata = {
  title: 'Products | Grill Shack West Drayton',
  description: 'Browse all products from Grill Shack West Drayton.',
};

export default function ProductsPage() {
  const products = readProducts().filter((p) => p.published);

  return (
    <>
      <Header />
      <main className="min-h-screen" style={{ backgroundColor: '#111111' }}>
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Our Products</h1>
          <p className="text-gray-400 mb-12 text-lg">Explore everything we have to offer.</p>

          {products.length === 0 ? (
            <p className="text-gray-500 text-center py-20">No products available yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
