'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';

interface Product {
  id: string;
  slug: string;
  title: string;
  description?: string;
  heroImage?: string;
}

export default function ProductCard({ product }: { product: Product }) {
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      style={{ willChange: 'transform' }}
    >
      <Link
        href={`/products/${product.slug}`}
        className="group block rounded-2xl overflow-hidden border h-full"
        style={{ backgroundColor: '#1a1a1a', borderColor: 'rgba(255,255,255,0.08)' }}
      >
        {product.heroImage && (
          <div className="relative w-full h-52 overflow-hidden">
            <motion.div
              className="absolute inset-0"
              whileHover={{ scale: 1.08 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            >
              <Image
                src={product.heroImage}
                alt={product.title}
                fill
                className="object-cover"
              />
            </motion.div>
          </div>
        )}
        <div className="p-5">
          <h2 className="font-bold text-white text-lg mb-2 group-hover:text-red-400 transition-colors duration-200">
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
            <svg
              className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-200"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
