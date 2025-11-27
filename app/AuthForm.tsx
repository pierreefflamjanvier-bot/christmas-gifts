'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

type List = { id: string; Title: string };

export default function AuthForm({ onListSelected }: { onListSelected: (id: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<any>(null);
  const [lists, setLists] = useState<List[]>([]);
  const [selectedListId, setSelectedListId] = useState<string>('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      alert('Erreur connexion: ' + error.message);
    } else {
      setUser(data.user);
      const { data: listsData } = await supabase.from('lists').select('*');
      setLists(listsData || []);
    }
  };

  const handleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedListId(id);
    onListSelected(id);
  };

  return (
    <div>
      {!user ? (
        <form onSubmit={handleSignIn} className="flex gap-2 mb-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border p-2"
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border p-2"
          />
          <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
            Connexion
          </button>
        </form>
      ) : (
        <div className="mt-4">
          <label className="mr-2">Choisissez votre liste :</label>
          <select value={selectedListId} onChange={handleSelect} className="border p-2">
            <option value="">-- Sélectionnez --</option>
            {lists.map((list) => (
              <option key={list.id} value={list.id}>
                {list.Title}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
