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

declare module 'authentication/AuthApp' {
  import { ComponentType, PropsWithChildren } from 'react';
  const AuthApp: ComponentType<PropsWithChildren<unknown>>;
  export default AuthApp;
}

declare module 'team/TeamApp' {
  import { ComponentType, PropsWithChildren } from 'react';
  const TeamApp: ComponentType<PropsWithChildren<unknown>>;
  export default TeamApp;
}

declare module 'inventory_register/InventoryRegisterApp' {
  import { ComponentType, PropsWithChildren } from 'react';
  const InventoryRegisterApp: ComponentType<PropsWithChildren<unknown>>;
  export default InventoryRegisterApp;
}
