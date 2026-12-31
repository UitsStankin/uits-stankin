import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { deleteTag, publicationsKey, saveTag, tagsQuery, type Tag } from '@entities/publication';
import { useUnsavedChanges } from '@shared/lib';

export function useTags() {
  const tags = useQuery(tagsQuery);
  const cache = useQueryClient();
  const [editing, setEditing] = useState<Tag | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Tag | null>(null);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const isSending = useRef(false);
  useUnsavedChanges(name !== (editing?.name ?? ''));
  const invalidate = () => cache.invalidateQueries({ queryKey: publicationsKey });
  const save = useMutation({
    mutationFn: ({ id, name }: { id: number | null; name: string }) => saveTag(id, name),
    onSuccess: async () => {
      await invalidate();
      setEditing(null);
      setName('');
    },
  });
  const remove = useMutation({
    mutationFn: deleteTag,
    onSuccess: async (_, id) => {
      await invalidate();
      if (editing?.id === id) {
        setEditing(null);
        setName('');
      }
      setConfirmDelete(null);
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    setNameError(trimmedName ? null : 'Укажите название');
    if (trimmedName && !isSending.current && !remove.isPending) {
      isSending.current = true;
      save.mutate(
        { id: editing?.id ?? null, name: trimmedName },
        { onSettled: () => { isSending.current = false; } },
      );
    }
  }

  function edit(tag: Tag | null) {
    save.reset();
    setNameError(null);
    setConfirmDelete(null);
    setEditing(tag);
    setName(tag?.name ?? '');
  }

  function confirm(tag: Tag | null) {
    remove.reset();
    setConfirmDelete(tag);
  }

  return { tags, editing, name, nameError, setName, confirmDelete, save, remove, submit, edit, confirm };
}
