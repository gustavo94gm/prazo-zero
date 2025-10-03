import React from 'react';

const InventoryRegisterApp = React.lazy(
  () => import('inventory_register/InventoryRegisterApp')
);

const RemoteInventoryRegister = () => {
  return (
    <div>
      <InventoryRegisterApp />
    </div>
  );
};

export default RemoteInventoryRegister;
