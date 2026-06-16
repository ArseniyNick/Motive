'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Camera } from 'lucide-react';

export function ProfileAvatar() {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    const res = await fetch('/api/profile');
    const data = await res.json();
    setAvatarUrl(data.user?.avatarUrl ?? null);
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('avatar', file);
      const res = await fetch('/api/upload/avatar', { method: 'POST', body: form });
      const data = await res.json();
      if (res.ok && data.url) {
        setAvatarUrl(data.url);
      } else {
        alert(data.message || 'Ошибка загрузки');
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  if (loading) return <div className="w-24 h-24 rounded-full bg-muted animate-pulse" />;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24 rounded-full overflow-hidden bg-muted border-2 border-gray-200">
        {avatarUrl ? (
          <Image src={avatarUrl} alt="Аватар" fill className="object-cover" unoptimized />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl text-muted-foreground font-semibold">
            ?
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleFile}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="gap-1"
      >
        <Camera className="w-4 h-4" />
        {uploading ? 'Загрузка...' : 'Загрузить фото'}
      </Button>
    </div>
  );
}
