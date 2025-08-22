declare module 'home/HomeApp' {
  import { ComponentType, PropsWithChildren } from 'react';
  const HomeApp: ComponentType<PropsWithChildren<unknown>>;
  export default HomeApp;
}

declare module 'inventory/InventoryApp' {
  import { ComponentType, PropsWithoutRef } from 'react';
  const InventoryApp: ComponentType<PropsWithoutRef<unknown>>;
  export default InventoryApp;
}
