# @prazo-zero/session

Este pacote é responsável pelo gerenciamento da sessão do usuário nos micro-frontends da aplicação Prazo-zero.

## Funcionalidades

- Armazenamento seguro da sessão do usuário.
- Cliente HTTP com interceptors para renovação automática de token.
- Hook `useSession` e `SessionProvider` para fácil integração com React.
- Gerenciamento do ciclo de vida da sessão (login, logout, refresh).

## Instalação

```bash
pnpm add @prazo-zero/session
```

## Como usar

Envolva sua aplicação com o `SessionProvider`:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { SessionProvider } from '@prazo-zero/session';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SessionProvider>
      <App />
    </SessionProvider>
  </React.StrictMode>
);
```

Use o hook `useSession` em seus componentes:

```tsx
import { useSession } from '@prazo-zero/session';

function MyComponent() {
  const { session, isAuthenticated, isLoading, logout } = useSession();

  if (isLoading) {
    return <div>Carregando...</div>;
  }

  if (!isAuthenticated) {
    return <div>Você não está autenticado.</div>;
  }

  return (
    <div>
      <h1>Bem-vindo, {session?.user.name}!</h1>
      <button onClick={logout}>Sair</button>
    </div>
  );
}
```
