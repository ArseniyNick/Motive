'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

type User = { id: number; name: string; nickname: string | null; displayName: string };

export function SearchUsers() {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  const search = useCallback(async () => {
    const q = query.trim();
    if (!q) {
      setUsers([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/users/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setUsers(data.users || []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [query]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="Имя, ник (@nickname) или ID мастера..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && search()}
        />
        <Button onClick={search} disabled={loading}>
          {loading ? 'Поиск...' : 'Искать'}
        </Button>
      </div>
      {users.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Найдено: {users.length}</p>
          <div className="grid gap-2">
            {users.map((u) => (
              <Link key={u.id} href={`/users/${u.id}`}>
                <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                  <CardContent className="p-4">
                    <p className="font-medium">{u.name}</p>
                    <p className="text-sm text-muted-foreground">{u.displayName}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
      {query.trim().length > 0 && !loading && users.length === 0 && (
        <p className="text-muted-foreground">Никого не найдено. Попробуйте другое имя.</p>
      )}
    </div>
  );
}
