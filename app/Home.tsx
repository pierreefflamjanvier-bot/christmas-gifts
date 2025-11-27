'use client';

import { useState } from 'react';
import AuthForm from './AuthForm';
import GiftLists from './GiftLists';

export default function Home() {
  const [selectedListId, setSelectedListId] = useState<string | null>(null);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">🎄 Listes de Noël</h1>

      {!selectedListId ? (
        <AuthForm onListSelected={setSelectedListId} />
      ) : (
        <GiftLists selectedListId={selectedListId} />
      )}
    </div>
  );
}



