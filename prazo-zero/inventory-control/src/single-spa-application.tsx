import singleSpaReact from 'single-spa-react';
import React from 'react';
import ReactDOM from 'react-dom/client';
import '@prazo-zero/design-system/dist/index.css';
import './index.css';

import Root from './Root';
import { setApiBaseUrls } from '@prazo-zero/api';
import { API_BASE_URLS } from '@/core/config/constants';

setApiBaseUrls(API_BASE_URLS);

const reactLifecycles = singleSpaReact({
  React,
  ReactDOMClient: ReactDOM,
  rootComponent: Root,
  errorBoundary() {
    return <div>Error in inventory-control</div>;
  },
});

export const bootstrap = async (props: unknown) => {
  console.log('Inventory-control bootstrap called', props);
  return reactLifecycles.bootstrap(props);
};

export const mount = async (props: unknown) => {
  console.log('Inventory-control mount called', props);
  return reactLifecycles.mount(props);
};

export const unmount = async (props: unknown) => {
  console.log('Inventory-control unmount called', props);
  return reactLifecycles.unmount(props);
};

export default {
  bootstrap,
  mount,
  unmount,
};

declare global {
  interface Window {
    'inventory-control'?: {
      bootstrap?: (props?: unknown) => Promise<unknown>;
      mount?: (props?: unknown) => Promise<unknown>;
      unmount?: (props?: unknown) => Promise<unknown>;
    };
  }
}

if (typeof window !== 'undefined') {
  window['inventory-control'] = {
    bootstrap,
    mount,
    unmount,
  };
}
