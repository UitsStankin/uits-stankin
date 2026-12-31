import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router';
import { deletePublication, publicationQuery, publicationsKey, savePublication, tagsQuery } from '@entities/publication';
import { uploadFile } from '@shared/api';
import { PUBLICATION_MANAGE_ROUTE, publicationRoute } from '@shared/config/routes';
import { parseId, useFreshData, useUnsavedChanges } from '@shared/lib';
import { toast } from '@shared/store';
import type { PublicationInput } from '@shared/types/publication.types';

import { readPublication, type PublicationErrors } from '../lib/readPublication';

export function usePublication() {
  const { id: raw } = useParams();
  const id = parseId(raw);
  const query = useQuery({ ...publicationQuery(id ?? 0), enabled: id !== null });
  return { id, invalid: raw !== undefined && id === null, query };
}

export function usePublicationToEdit() {
  const { id: raw } = useParams();
  const id = parseId(raw);
  const query = useQuery({ ...publicationQuery(id ?? 0), enabled: id !== null, staleTime: 0 });
  const item = useFreshData(query);
  return { id, invalid: raw !== undefined && id === null, query, item, pending: !item && query.isFetching };
}

export function usePublicationEditor(id: number | null, currentFile: string | null) {
  const navigate = useNavigate();
  const cache = useQueryClient();
  const tags = useQuery(tagsQuery);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDirty, setDirty] = useState(false);
  const unsaved = useUnsavedChanges(isDirty);
  // `isPending` приходит со следующей отрисовкой, а второй клик — раньше.
  const isSending = useRef(false);
  const [errors, setErrors] = useState<PublicationErrors>({});
  const save = useMutation({
    mutationFn: async ({ body, pdf, removeFile }: {
      body: Omit<PublicationInput, 'file'>; pdf?: File; removeFile: boolean;
    }) => {
      const kept = removeFile ? null : currentFile;
      const file = pdf ? (await uploadFile(pdf, 'publications')).key : kept;
      return savePublication(id, { ...body, file });
    },
    onSuccess: async (item) => {
      await cache.invalidateQueries({ queryKey: publicationsKey });
      unsaved.release();
      toast.success(`Публикация «${item.name}» сохранена`);
      navigate(publicationRoute(item.id), { replace: true });
    },
  });
  const remove = useMutation({
    mutationFn: deletePublication,
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: publicationsKey });
      unsaved.release();
      toast.success('Публикация удалена');
      navigate(PUBLICATION_MANAGE_ROUTE, { replace: true });
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending.current || remove.isPending || !tags.data) return;
    const form = event.currentTarget;
    const control = form.elements.namedItem('pdf');
    const pdf = control instanceof HTMLInputElement ? control.files?.[0] : undefined;
    const data = new FormData(form);
    const { body, errors: found } = readPublication(data, pdf);

    flushSync(() => setErrors(found));
    if (Object.keys(found).length > 0) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }

    isSending.current = true;
    save.mutate(
      { body, pdf, removeFile: data.has('removeFile') },
      { onSettled: () => { isSending.current = false; } },
    );
  }

  function change(event: ChangeEvent<HTMLFormElement>) {
    setDirty(Array.from(event.currentTarget.elements).some((control) => {
      if (control instanceof HTMLTextAreaElement) return control.value !== control.defaultValue;
      if (!(control instanceof HTMLInputElement)) return false;
      if (control.type === 'file') return Boolean(control.files?.length);
      if (control.type === 'checkbox') return control.checked !== control.defaultChecked;
      return control.value !== control.defaultValue;
    }));
  }

  return { tags, save, remove, submit, change, errors, confirmDelete, setConfirmDelete };
}
