import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'src', 'data', 'products.json');

export interface Product {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  heroImage: string;
  images: string[];
  seoTitle: string;
  seoDescription: string;
  published: boolean;
  locked?: boolean;
  createdAt: string;
  updatedAt: string;
}

export function readProducts(): Product[] {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw) as Product[];
  } catch {
    return [];
  }
}

export function writeProducts(products: Product[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2), 'utf-8');
}

export function getProductBySlug(slug: string): Product | null {
  return readProducts().find((p) => p.slug === slug) ?? null;
}

export function getProductById(id: string): Product | null {
  return readProducts().find((p) => p.id === id) ?? null;
}
