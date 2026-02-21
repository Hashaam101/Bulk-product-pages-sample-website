import { NextRequest, NextResponse } from 'next/server';
import { readProducts, writeProducts } from '@/lib/products';
import { getAdminSession } from '@/lib/auth';

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = readProducts().find((p) => p.id === id);
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(product);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const products = readProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  try {
    const body = await request.json();

    // Check slug uniqueness (allow same product to keep its slug)
    const slugConflict = products.some((p) => p.slug === body.slug && p.id !== id);
    if (slugConflict) {
      return NextResponse.json({ error: 'A product with this slug already exists' }, { status: 409 });
    }

    products[index] = {
      ...products[index],
      slug: body.slug,
      title: body.title,
      description: body.description ?? products[index].description,
      content: body.content ?? products[index].content,
      heroImage: body.heroImage ?? products[index].heroImage,
      images: body.images ?? products[index].images,
      seoTitle: body.seoTitle ?? products[index].seoTitle,
      seoDescription: body.seoDescription ?? products[index].seoDescription,
      published: body.published ?? products[index].published,
      updatedAt: new Date().toISOString(),
    };

    writeProducts(products);
    return NextResponse.json(products[index]);
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const products = readProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (products[index].locked) {
    return NextResponse.json({ error: 'This product is locked and cannot be deleted' }, { status: 403 });
  }

  products.splice(index, 1);
  writeProducts(products);
  return NextResponse.json({ ok: true });
}
