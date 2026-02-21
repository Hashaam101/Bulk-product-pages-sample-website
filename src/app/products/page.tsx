import { readProducts } from '@/lib/products';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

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
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="group rounded-2xl overflow-hidden border transition-all hover:-translate-y-1"
                  style={{ backgroundColor: '#1a1a1a', borderColor: 'rgba(255,255,255,0.08)' }}
                >
                  {product.heroImage && (
                    <div className="relative w-full h-52 overflow-hidden">
                      <Image
                        src={product.heroImage}
                        alt={product.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <h2 className="font-bold text-white text-lg mb-2 group-hover:text-red-400 transition-colors">
                      {product.title}
                    </h2>
                    {product.description && (
                      <p className="text-gray-400 text-sm line-clamp-2">{product.description}</p>
                    )}
                    <span
                      className="inline-flex items-center gap-1 mt-4 text-sm font-medium"
                      style={{ color: '#FF2B30' }}
                    >
                      View details
                      <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
