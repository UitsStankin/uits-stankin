import { useAuth } from '@features/auth';

import { useCatalog } from './model/useCatalog';
import { usePublication } from './model/usePublication';
import { Catalog } from './ui/Catalog';
import { CatalogLink, NotFound, PublicationsLayout, QueryStatus } from './ui/common';
import { PublicationDetail } from './ui/PublicationDetail';

export default function PublicationsPage({ manage = false }: { manage?: boolean }) {
  const state = useCatalog();
  const { canEdit } = useAuth();
  return <Catalog state={state} canEdit={canEdit} manage={manage} />;
}

export function PublicationDetailPage() {
  const { invalid, query } = usePublication();
  const { canEdit } = useAuth();
  return (
    <PublicationsLayout>
      <CatalogLink />
      {invalid ? <NotFound /> : (
        <QueryStatus pending={query.isPending} error={query.error} retry={query.refetch} />
      )}
      {query.data && <PublicationDetail item={query.data} canEdit={canEdit} />}
    </PublicationsLayout>
  );
}
