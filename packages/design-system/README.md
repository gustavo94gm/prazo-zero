# @prazo-zero/design-system

Design System compartilhado com componentes shadcn/ui para os micro-frontends do Prazo-zero.

## Instalação

```bash
pnpm install @prazo-zero/design-system
```

## Uso

### Importando componentes

```tsx
import { Button } from '@prazo-zero/design-system'
```

### Importando estilos

No arquivo principal (ex: `main.tsx` ou `App.tsx`):

```tsx
import '@prazo-zero/design-system/styles'
```

### Utilitários

```tsx
import { cn } from '@prazo-zero/design-system'

// Combine classes do Tailwind CSS
const className = cn('text-base', 'font-bold', isActive && 'text-blue-500')
```

## Adicionando componentes shadcn

Para adicionar novos componentes do shadcn/ui:

```bash
npx shadcn@latest add <component>
```

Após adicionar um componente, não esqueça de exportá-lo no `src/index.ts`:

```typescript
export { Button } from './components/ui/button'
```
