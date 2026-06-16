'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Product = {
  id: number;
  title: string;
  description: string | null;
  price: number | null;
  imageUrl: string | null;
  createdAt: string;
};

export function ProfileProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editUploadingImage, setEditUploadingImage] = useState(false);
  const productImageInputRef = useRef<HTMLInputElement>(null);
  const editImageInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/profile/products');
    const data = await res.json();
    setProducts(data.products || []);
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/profile/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          price: price.trim() ? Number(price) : null,
          imageUrl: imageUrl.trim() || null,
        }),
      });
      if (res.ok) {
        setTitle('');
        setDescription('');
        setPrice('');
        setImageUrl('');
        await load();
      } else {
        const d = await res.json();
        alert(d.message || 'Ошибка');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить товар?')) return;
    const res = await fetch(`/api/profile/products/${id}`, { method: 'DELETE' });
    if (res.ok) { if (editingId === id) setEditingId(null); await load(); }
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setEditTitle(p.title);
    setEditDescription(p.description ?? '');
    setEditPrice(p.price != null ? String(p.price) : '');
    setEditImageUrl(p.imageUrl ?? '');
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId == null || !editTitle.trim()) return;
    setEditSubmitting(true);
    try {
      const res = await fetch(`/api/profile/products/${editingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDescription.trim() || null,
          price: editPrice.trim() ? Number(editPrice) : null,
          imageUrl: editImageUrl.trim() || null,
        }),
      });
      if (res.ok) {
        setEditingId(null);
        await load();
      } else {
        const d = await res.json();
        alert(d.message || 'Ошибка');
      }
    } finally {
      setEditSubmitting(false);
    }
  };

  if (loading) return <p className="text-muted-foreground">Загрузка товаров...</p>;

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-semibold mb-4">Добавить товар</h3>
        <form onSubmit={handleSubmit} className="space-y-3 max-w-md">
          <div>
            <Label htmlFor="title">Название *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Кольцо серебро"
              required
            />
          </div>
          <div>
            <Label htmlFor="description">Описание</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Краткое описание"
            />
          </div>
          <div>
            <Label htmlFor="price">Цена (₽)</Label>
            <Input
              id="price"
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0"
            />
          </div>
          <div>
            <Label>Фото товара</Label>
            <div className="flex flex-wrap gap-2 items-center mt-1">
              <Input
                id="imageUrl"
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Ссылка или нажмите «Загрузить файл»"
                className="flex-1 min-w-[200px]"
              />
              <input
                ref={productImageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploadingImage(true);
                  try {
                    const form = new FormData();
                    form.append('image', file);
                    const res = await fetch('/api/upload/product', { method: 'POST', body: form });
                    const data = await res.json();
                    if (res.ok && data.url) setImageUrl(data.url);
                    else alert(data.message || 'Ошибка загрузки');
                  } finally {
                    setUploadingImage(false);
                    e.target.value = '';
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={() => productImageInputRef.current?.click()} disabled={uploadingImage}>
                {uploadingImage ? 'Загрузка...' : 'Загрузить файл'}
              </Button>
            </div>
          </div>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Добавляю...' : 'Добавить товар'}
          </Button>
        </form>
      </div>
      <div>
        <h3 className="text-lg font-semibold mb-4">Мои товары ({products.length})</h3>
        {products.length === 0 ? (
          <p className="text-muted-foreground">Вы ещё не добавили товары. Они будут видны в вашем профиле для других пользователей.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {products.map((p) => (
              <Card key={p.id}>
                {editingId === p.id ? (
                  <CardContent className="pt-4">
                    <form onSubmit={handleEditSubmit} className="space-y-3">
                      <div>
                        <Label>Название *</Label>
                        <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
                      </div>
                      <div>
                        <Label>Описание</Label>
                        <Input value={editDescription} onChange={(e) => setEditDescription(e.target.value)} />
                      </div>
                      <div>
                        <Label>Цена (₽)</Label>
                        <Input type="number" min={0} step={0.01} value={editPrice} onChange={(e) => setEditPrice(e.target.value)} />
                      </div>
                      <div>
                        <Label>Фото товара</Label>
                        <div className="flex flex-wrap gap-2 items-center mt-1">
                          <Input
                            type="text"
                            value={editImageUrl}
                            onChange={(e) => setEditImageUrl(e.target.value)}
                            placeholder="Ссылка или загрузите файл"
                            className="flex-1 min-w-[160px]"
                          />
                          <input
                            ref={editImageInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setEditUploadingImage(true);
                              try {
                                const form = new FormData();
                                form.append('image', file);
                                const res = await fetch('/api/upload/product', { method: 'POST', body: form });
                                const data = await res.json();
                                if (res.ok && data.url) setEditImageUrl(data.url);
                                else alert(data.message || 'Ошибка загрузки');
                              } finally {
                                setEditUploadingImage(false);
                                e.target.value = '';
                              }
                            }}
                          />
                          <Button type="button" variant="outline" size="sm" onClick={() => editImageInputRef.current?.click()} disabled={editUploadingImage}>
                            {editUploadingImage ? '...' : 'Файл'}
                          </Button>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button type="submit" disabled={editSubmitting}>{editSubmitting ? 'Сохранение...' : 'Сохранить'}</Button>
                        <Button type="button" variant="outline" onClick={() => setEditingId(null)}>Отмена</Button>
                      </div>
                    </form>
                  </CardContent>
                ) : (
                  <>
                    {p.imageUrl && (
                      <div className="aspect-video bg-muted rounded-t-lg overflow-hidden">
                        <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <CardHeader className="pb-2 flex flex-row items-start justify-between gap-2">
                      <CardTitle className="text-base">{p.title}</CardTitle>
                      <div className="flex gap-1">
                        <Button variant="outline" size="sm" onClick={() => startEdit(p)}>Редактировать</Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(p.id)}>Удалить</Button>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      {p.description && <p className="text-sm text-muted-foreground mb-2">{p.description}</p>}
                      {p.price != null && <p className="font-medium">{Number(p.price).toLocaleString('ru-RU')} ₽</p>}
                    </CardContent>
                  </>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
