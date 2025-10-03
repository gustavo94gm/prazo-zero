import React from 'react';

const RemoteTeam = React.lazy(() => import('team/TeamApp'));

export default function RemoteTeamWrapper() {
  return (
    <React.Suspense fallback={<div>Carregando Equipe...</div>}>
      <RemoteTeam />
    </React.Suspense>
  );
}
