'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

interface Product {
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

const emptyForm = (): Omit<Product, 'id' | 'createdAt' | 'updatedAt'> => ({
  title: '',
  slug: '',
  description: '',
  content: '',
  heroImage: '',
  images: [],
  seoTitle: '',
  seoDescription: '',
  published: true,
});

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function ProductsManagementPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [heroUploading, setHeroUploading] = useState(false);
  const [imgUploading, setImgUploading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const heroRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data);
    } catch {
      showToast('Failed to load products', false);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchProducts(); }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm());
    setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      slug: p.slug,
      description: p.description,
      content: p.content,
      heroImage: p.heroImage,
      images: p.images,
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
      published: p.published,
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm());
  };

  const handleTitleChange = (val: string) => {
    setForm((f) => ({
      ...f,
      title: val,
      slug: editingId ? f.slug : slugify(val),
      seoTitle: editingId ? f.seoTitle : (f.seoTitle || val),
    }));
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    if (!res.ok) return null;
    const { url } = await res.json();
    return url;
  };

  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setHeroUploading(true);
    const url = await uploadFile(file);
    if (url) setForm((f) => ({ ...f, heroImage: url }));
    else showToast('Hero image upload failed', false);
    setHeroUploading(false);
    if (heroRef.current) heroRef.current.value = '';
  };

  const handleAddImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setImgUploading(true);
    const urls = await Promise.all(files.map(uploadFile));
    const valid = urls.filter(Boolean) as string[];
    if (valid.length) setForm((f) => ({ ...f, images: [...f.images, ...valid] }));
    else showToast('Image upload failed', false);
    setImgUploading(false);
    if (imgRef.current) imgRef.current.value = '';
  };

  const removeImage = (i: number) => {
    setForm((f) => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return showToast('Title is required', false);
    if (!form.slug.trim()) return showToast('Slug is required', false);
    setSaving(true);

    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `/api/products/${editingId}` : '/api/products';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        showToast(editingId ? 'Product updated!' : 'Product created!');
        closeForm();
        fetchProducts();
      } else {
        const d = await res.json();
        showToast(d.error || 'Save failed', false);
      }
    } catch {
      showToast('Save failed', false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Product deleted');
        setDeleteConfirm(null);
        fetchProducts();
      } else {
        showToast('Delete failed', false);
      }
    } catch {
      showToast('Delete failed', false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin');
    router.refresh();
  };

  const inputCls = "w-full rounded-lg px-4 py-2.5 text-white placeholder-gray-600 outline-none transition-colors text-sm";
  const inputStyle = { backgroundColor: '#111111', border: '1px solid rgba(255,255,255,0.12)' };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0d0d0d', color: '#fff' }}>

      {/* Top bar */}
      <div className="border-b flex items-center justify-between px-6 py-4" style={{ borderColor: 'rgba(255,255,255,0.08)', backgroundColor: '#1a1a1a' }}>
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded flex items-center justify-center" style={{ backgroundColor: '#B00C13' }}>
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <span className="font-semibold text-white">Products Management</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/')}
            className="text-sm text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5"
          >
            View Site
          </button>
          <button
            onClick={handleLogout}
            className="text-sm px-3 py-1.5 rounded-lg transition-colors"
            style={{ color: '#fca5a5', backgroundColor: 'rgba(176,12,19,0.15)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(176,12,19,0.25)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(176,12,19,0.15)')}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Header row */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Products</h1>
            <p className="text-gray-400 text-sm mt-0.5">{products.length} product{products.length !== 1 ? 's' : ''} total</p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-sm text-white transition-all"
            style={{ backgroundColor: '#B00C13' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FF2B30')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#B00C13')}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Product
          </button>
        </div>

        {/* Product table */}
        {loading ? (
          <div className="text-center text-gray-500 py-20">Loading…</div>
        ) : products.length === 0 ? (
          <div
            className="rounded-2xl border text-center py-20"
            style={{ borderColor: 'rgba(255,255,255,0.08)', backgroundColor: '#1a1a1a' }}
          >
            <div className="text-gray-600 text-5xl mb-4">📦</div>
            <p className="text-gray-400 text-lg font-medium">No products yet</p>
            <p className="text-gray-600 text-sm mt-1 mb-6">Click &quot;Add Product&quot; to create your first product page.</p>
            <button
              onClick={openAdd}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white"
              style={{ backgroundColor: '#B00C13' }}
            >
              Add Your First Product
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border overflow-hidden" style={{ borderColor: 'rgba(255,255,255,0.08)', backgroundColor: '#1a1a1a' }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <th className="text-left px-6 py-3 text-gray-400 font-medium">Product</th>
                  <th className="text-left px-4 py-3 text-gray-400 font-medium hidden md:table-cell">Slug</th>
                  <th className="text-left px-4 py-3 text-gray-400 font-medium hidden sm:table-cell">Status</th>
                  <th className="text-right px-6 py-3 text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, i) => (
                  <tr
                    key={p.id}
                    style={{ borderBottom: i < products.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {p.heroImage && (
                          <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 relative">
                            <Image src={p.heroImage} alt={p.title} fill className="object-cover" />
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-white">{p.title}</p>
                            {p.locked && (
                              <span
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium"
                                style={{ backgroundColor: 'rgba(251,191,36,0.12)', color: '#fbbf24' }}
                                title="Sample product — cannot be deleted"
                              >
                                <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                                </svg>
                                Sample
                              </span>
                            )}
                          </div>
                          <p className="text-gray-500 text-xs mt-0.5 line-clamp-1">{p.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 hidden md:table-cell">
                      <span className="text-gray-400 font-mono text-xs">/products/{p.slug}</span>
                    </td>
                    <td className="px-4 py-4 hidden sm:table-cell">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                        style={
                          p.published
                            ? { backgroundColor: 'rgba(22,163,74,0.15)', color: '#86efac' }
                            : { backgroundColor: 'rgba(255,255,255,0.06)', color: '#9ca3af' }
                        }
                      >
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.published ? '#86efac' : '#6b7280' }} />
                        {p.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <a
                          href={`/products/${p.slug}`}
                          target="_blank"
                          rel="noopener"
                          className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                          title="View page"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                        <button
                          onClick={() => openEdit(p)}
                          className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        {p.locked ? (
                          <span
                            className="p-2 rounded-lg cursor-not-allowed opacity-30"
                            style={{ color: '#fca5a5' }}
                            title="Sample product — cannot be deleted"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </span>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirm(p.id)}
                            className="p-2 rounded-lg transition-colors"
                            style={{ color: '#fca5a5' }}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(176,12,19,0.15)')}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                            title="Delete"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-end" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }} onClick={closeForm}>
          <div
            className="relative h-full w-full max-w-2xl overflow-y-auto"
            style={{ backgroundColor: '#1a1a1a', borderLeft: '1px solid rgba(255,255,255,0.08)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Panel header */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b" style={{ backgroundColor: '#1a1a1a', borderColor: 'rgba(255,255,255,0.08)' }}>
              <h2 className="font-semibold text-white text-lg">{editingId ? 'Edit Product' : 'New Product'}</h2>
              <button onClick={closeForm} className="text-gray-400 hover:text-white transition-colors p-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Title <span style={{ color: '#FF2B30' }}>*</span></label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className={inputCls}
                  style={inputStyle}
                  placeholder="e.g. Classic Smash Burger"
                  required
                />
              </div>

              {/* Slug */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  URL Slug <span style={{ color: '#FF2B30' }}>*</span>
                  <span className="text-gray-500 font-normal ml-2">(auto-generated from title)</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 text-sm whitespace-nowrap">/products/</span>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: slugify(e.target.value) }))}
                    className={inputCls}
                    style={inputStyle}
                    placeholder="classic-smash-burger"
                    required
                  />
                </div>
              </div>

              {/* Short Description */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Short Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className={inputCls}
                  style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }}
                  placeholder="A brief summary shown in listings and previews…"
                  rows={3}
                />
              </div>

              {/* Body Content */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Page Content
                  <span className="text-gray-500 font-normal ml-2">(HTML supported)</span>
                </label>
                <textarea
                  value={form.content}
                  onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                  className={inputCls}
                  style={{ ...inputStyle, resize: 'vertical', minHeight: '160px', fontFamily: 'monospace', fontSize: '13px' }}
                  placeholder="<p>Full product description, details, ingredients, etc.</p>"
                  rows={8}
                />
              </div>

              {/* Hero Image */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Hero Image</label>
                {form.heroImage && (
                  <div className="relative w-full h-40 rounded-lg overflow-hidden mb-3">
                    <Image src={form.heroImage} alt="Hero" fill className="object-cover" />
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, heroImage: '' }))}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center text-white"
                      style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
                    >
                      ×
                    </button>
                  </div>
                )}
                <div className="flex gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => heroRef.current?.click()}
                    disabled={heroUploading}
                    className="px-3 py-2 rounded-lg text-sm text-gray-300 border transition-colors"
                    style={{ borderColor: 'rgba(255,255,255,0.15)', backgroundColor: 'rgba(255,255,255,0.04)' }}
                  >
                    {heroUploading ? 'Uploading…' : '↑ Upload Image'}
                  </button>
                  <input
                    type="text"
                    value={form.heroImage}
                    onChange={(e) => setForm((f) => ({ ...f, heroImage: e.target.value }))}
                    className={inputCls}
                    style={{ ...inputStyle, flex: 1 }}
                    placeholder="or paste image URL"
                  />
                </div>
                <input ref={heroRef} type="file" accept="image/*" className="hidden" onChange={handleHeroUpload} />
              </div>

              {/* Additional Images */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Additional Images</label>
                {form.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {form.images.map((img, i) => (
                      <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden">
                        <Image src={img} alt={`img-${i}`} fill className="object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(i)}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs"
                          style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => imgRef.current?.click()}
                  disabled={imgUploading}
                  className="px-3 py-2 rounded-lg text-sm text-gray-300 border transition-colors"
                  style={{ borderColor: 'rgba(255,255,255,0.15)', backgroundColor: 'rgba(255,255,255,0.04)' }}
                >
                  {imgUploading ? 'Uploading…' : '+ Add Images'}
                </button>
                <input ref={imgRef} type="file" accept="image/*" multiple className="hidden" onChange={handleAddImages} />
              </div>

              {/* SEO Section */}
              <div className="rounded-xl p-4 space-y-4" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">SEO Settings</p>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">SEO Title</label>
                  <input
                    type="text"
                    value={form.seoTitle}
                    onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))}
                    className={inputCls}
                    style={inputStyle}
                    placeholder="Defaults to product title if empty"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">SEO Description</label>
                  <textarea
                    value={form.seoDescription}
                    onChange={(e) => setForm((f) => ({ ...f, seoDescription: e.target.value }))}
                    className={inputCls}
                    style={{ ...inputStyle, resize: 'vertical' }}
                    placeholder="Search engine description (150–160 characters recommended)"
                    rows={3}
                  />
                </div>
              </div>

              {/* Published toggle */}
              <div className="flex items-center justify-between py-3 px-4 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div>
                  <p className="text-sm font-medium text-gray-300">Published</p>
                  <p className="text-xs text-gray-500 mt-0.5">Unpublished products return a 404 to visitors</p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, published: !f.published }))}
                  className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0"
                  style={{ backgroundColor: form.published ? '#B00C13' : 'rgba(255,255,255,0.12)' }}
                >
                  <span
                    className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
                    style={{ transform: form.published ? 'translateX(20px)' : 'translateX(0)' }}
                  />
                </button>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2 pb-4">
                <button
                  type="button"
                  onClick={closeForm}
                  className="flex-1 py-2.5 rounded-lg text-sm font-medium text-gray-300 border transition-colors"
                  style={{ borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'transparent' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white transition-all"
                  style={{ backgroundColor: saving ? '#7a0008' : '#B00C13' }}
                  onMouseEnter={(e) => { if (!saving) e.currentTarget.style.backgroundColor = '#FF2B30'; }}
                  onMouseLeave={(e) => { if (!saving) e.currentTarget.style.backgroundColor = '#B00C13'; }}
                >
                  {saving ? 'Saving…' : (editingId ? 'Save Changes' : 'Create Product')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
          <div className="rounded-2xl p-6 w-full max-w-sm" style={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 className="font-semibold text-white text-lg mb-2">Delete product?</h3>
            <p className="text-gray-400 text-sm mb-6">This action cannot be undone. The product page will be removed immediately.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-lg text-sm font-medium text-gray-300 border"
                style={{ borderColor: 'rgba(255,255,255,0.12)' }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white"
                style={{ backgroundColor: '#B00C13' }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-xl"
          style={{
            backgroundColor: toast.ok ? 'rgba(22,163,74,0.9)' : 'rgba(176,12,19,0.9)',
            color: '#fff',
            border: `1px solid ${toast.ok ? 'rgba(134,239,172,0.3)' : 'rgba(252,165,165,0.3)'}`,
          }}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
