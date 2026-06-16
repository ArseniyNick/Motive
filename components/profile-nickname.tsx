'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = { initialNickname: string | null; initialDisplayName: string };

export function ProfileNickname({ initialNickname, initialDisplayName }: Props) {
  const [nickname, setNickname] = useState(initialNickname ?? '');
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const save = async () => {
    setMessage(null);
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: nickname.trim() || null }),
      });
      const data = await res.json();
      if (res.ok) {
        setDisplayName(data.displayName ?? (nickname.trim() ? `@${nickname.trim()}` : displayName));
        setMessage('Сохранено');
      } else {
        setMessage(data.message || 'Ошибка');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="nickname">Ник (для поиска)</Label>
      <div className="flex gap-2">
        <Input
          id="nickname"
          placeholder="master_jewelry"
          value={nickname}
          onChange={(e) => setNickname(e.target.value.replace(/^@/, '').toLowerCase())}
        />
        <Button onClick={save} disabled={saving}>{saving ? '...' : 'Сохранить'}</Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Сейчас отображается: <strong>{displayName}</strong>
      </p>
      {message && <p className="text-sm text-green-600">{message}</p>}
    </div>
  );
}
