import { NextRequest, NextResponse } from 'next/server';
import { readProducts, writeProducts, Product } from '@/lib/products';
import { getAdminSession } from '@/lib/auth';

export async function GET() {
  const products = readProducts();
  return NextResponse.json(products);
}

export async function POST(request: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const products = readProducts();

    // Check for duplicate slug
    if (products.some((p) => p.slug === body.slug)) {
      return NextResponse.json({ error: 'A product with this slug already exists' }, { status: 409 });
    }

    const now = new Date().toISOString();
    const newProduct: Product = {
      id: crypto.randomUUID(),
      slug: body.slug,
      title: body.title,
      description: body.description || '',
      content: body.content || '',
      heroImage: body.heroImage || '',
      images: body.images || [],
      seoTitle: body.seoTitle || body.title,
      seoDescription: body.seoDescription || body.description || '',
      published: body.published ?? true,
      createdAt: now,
      updatedAt: now,
    };

    products.push(newProduct);
    writeProducts(products);
    return NextResponse.json(newProduct, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
