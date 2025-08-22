import React from 'react';

const RemoteInventoryControl = React.lazy(
  () => import('inventory/InventoryApp')
);

export default function RemoteInventoryControlWrapper() {
  return (
    <React.Suspense fallback={<div>Carregando Inventário...</div>}>
      <RemoteInventoryControl />
    </React.Suspense>
  );
}
