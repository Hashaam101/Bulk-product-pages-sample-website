import { notFound } from 'next/navigation';
import { readProducts, getProductBySlug } from '@/lib/products';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product || !product.published) return {};

  return {
    title: product.seoTitle || product.title,
    description: product.seoDescription || product.description,
    openGraph: {
      title: product.seoTitle || product.title,
      description: product.seoDescription || product.description,
      images: product.heroImage ? [{ url: product.heroImage }] : [],
    },
  };
}

export async function generateStaticParams() {
  return readProducts()
    .filter((p) => p.published)
    .map((p) => ({ slug: p.slug }));
}

export const dynamicParams = true;

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product || !product.published) notFound();

  return (
    <>
      <Header />
      <main className="min-h-screen" style={{ backgroundColor: '#111111', color: '#fff' }}>

        {/* Hero */}
        {product.heroImage && (
          <div className="relative w-full" style={{ height: '60vh', maxHeight: '600px' }}>
            <Image
              src={product.heroImage}
              alt={product.title}
              fill
              className="object-cover"
              priority
            />
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to bottom, rgba(17,17,17,0.2) 0%, rgba(17,17,17,0.85) 100%)' }}
            />
            <div className="absolute bottom-0 left-0 right-0 px-6 pb-12 max-w-4xl mx-auto w-full">
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-sm text-gray-300 hover:text-white mb-6 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                All products
              </Link>
              <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight">{product.title}</h1>
            </div>
          </div>
        )}

        <div className="max-w-4xl mx-auto px-6 py-12">
          {/* No hero: show title */}
          {!product.heroImage && (
            <>
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-white mb-6 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                All products
              </Link>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{product.title}</h1>
            </>
          )}

          {/* Short description */}
          {product.description && (
            <p className="text-xl text-gray-300 leading-relaxed mb-8 mt-4">{product.description}</p>
          )}

          {/* Main content */}
          {product.content && (
            <div
              className="prose-custom text-gray-300 leading-relaxed mb-12"
              dangerouslySetInnerHTML={{ __html: product.content }}
            />
          )}

          {/* Image gallery */}
          {product.images.length > 0 && (
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-white mb-6">Gallery</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {product.images.map((img, i) => (
                  <div key={i} className="relative rounded-xl overflow-hidden aspect-square">
                    <Image src={img} alt={`${product.title} - image ${i + 1}`} fill className="object-cover hover:scale-105 transition-transform duration-300" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom back link */}
          <div className="mt-16 pt-8 border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 font-medium transition-colors"
              style={{ color: '#FF2B30' }}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to all products
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
