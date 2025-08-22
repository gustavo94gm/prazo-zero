import React from 'react';

const RemoteHome = React.lazy(() => import('home/HomeApp'));

export default function RemoteHomeWrapper() {
  return (
    <React.Suspense fallback={<div>Carregando Home...</div>}>
      <RemoteHome />
    </React.Suspense>
  );
}
