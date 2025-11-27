'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

type List = { id: string; Title: string };
type Gift = { id: string; name: string; list_id: string; purchased?: boolean };

export default function GiftLists({ selectedListId }: { selectedListId: string }) {
  const [lists, setLists] = useState<List[]>([]);
  const [giftsByList, setGiftsByList] = useState<Record<string, Gift[]>>({});
  const [giftStatuses, setGiftStatuses] = useState<Record<string, boolean>>({});
  const [newGift, setNewGift] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchListsAndGifts = async () => {
      const { data: listsData } = await supabase.from('lists').select('*');
      setLists(listsData || []);

      const giftsMap: Record<string, Gift[]> = {};
      const statusesMap: Record<string, boolean> = {};

      for (const list of listsData || []) {
        const { data: giftsData } = await supabase
          .from('gifts')
          .select('*')
          .eq('list_id', list.id);

        giftsMap[list.id] = giftsData || [];
        (giftsData || []).forEach((gift: Gift) => {
          statusesMap[gift.id] = gift.purchased ?? false;
        });
      }

      setGiftsByList(giftsMap);
      setGiftStatuses(statusesMap);
    };

    fetchListsAndGifts();
  }, []);

  const addGift = async (listId: string) => {
    const giftName = newGift[listId];
    if (!giftName) return;

    const { data, error } = await supabase
      .from('gifts')
      .insert([{ list_id: listId, name: giftName, purchased: false }])
      .select();

    if (!error && data) {
      const newGifts = data as Gift[];
      setGiftsByList((prev) => ({
        ...prev,
        [listId]: [...(prev[listId] || []), ...newGifts],
      }));
      newGifts.forEach((gift) => {
        setGiftStatuses((prev) => ({ ...prev, [gift.id]: gift.purchased ?? false }));
      });
      setNewGift((prev) => ({ ...prev, [listId]: '' }));
    }
  };

  const updateGift = async (giftId: string, listId: string, newName: string) => {
    const { error } = await supabase.from('gifts').update({ name: newName }).eq('id', giftId);
    if (!error) {
      setGiftsByList((prev) => ({
        ...prev,
        [listId]: prev[listId].map((gift) =>
          gift.id === giftId ? { ...gift, name: newName } : gift
        ),
      }));
    }
  };

  const deleteGift = async (giftId: string, listId: string) => {
    const { error } = await supabase.from('gifts').delete().eq('id', giftId);
    if (!error) {
      setGiftsByList((prev) => ({
        ...prev,
        [listId]: prev[listId].filter((gift) => gift.id !== giftId),
      }));
      setGiftStatuses((prev) => {
        const copy = { ...prev };
        delete copy[giftId];
        return copy;
      });
    }
  };

  const toggleGiftStatus = async (giftId: string, listId: string) => {
    const newStatus = !giftStatuses[giftId];

    const { error } = await supabase
      .from('gifts')
      .update({ purchased: newStatus })
      .eq('id', giftId);

    if (!error) {
      setGiftStatuses((prev) => ({
        ...prev,
        [giftId]: newStatus,
      }));
    } else {
      alert('Erreur lors de la mise à jour du statut');
    }
  };

  return (
    <ul className="grid grid-cols-3 gap-6">
      {lists.map((list) => (
        <li key={list.id} className="border p-4 rounded shadow">
          <strong className="block mb-2">{list.Title}</strong>

          <ul className="ml-4 list-disc mb-2">
            {giftsByList[list.id]?.map((gift) => (
              <li key={gift.id} className="flex justify-between items-center">
                <span>{gift.name}</span>
                <div className="flex gap-2 items-center">
                  {list.id === selectedListId && (
                    <>
                      <button
                        onClick={() => {
                          const newName = prompt('Nouveau nom du cadeau :', gift.name);
                          if (newName) updateGift(gift.id, list.id, newName);
                        }}
                      >
                        ✏️
                      </button>
                      <button onClick={() => deleteGift(gift.id, list.id)}>🗑️</button>
                    </>
                  )}

                  {list.id !== selectedListId && (
                    <button
                      onClick={() => toggleGiftStatus(gift.id, list.id)}
                      className={`px-2 py-1 rounded ${
                        giftStatuses[gift.id] ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
                      }`}
                    >
                      {giftStatuses[gift.id] ? 'Réservé' : 'Libre'}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {list.id === selectedListId && (
            <div className="mt-2">
              <input
                type="text"
                value={newGift[list.id] || ''}
                onChange={(e) =>
                  setNewGift((prev) => ({ ...prev, [list.id]: e.target.value }))
                }
                placeholder="Ajouter un cadeau..."
                className="border p-2 mr-2 w-2/3"
              />
              <button
                onClick={() => addGift(list.id)}
                className="bg-blue-500 text-white px-4 py-2 rounded"
              >
                Ajouter 🎁
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}





