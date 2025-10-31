import singleSpaReact from 'single-spa-react';
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

import Root from './Root';

const reactLifecycles = singleSpaReact({
  React,
  ReactDOMClient: ReactDOM,
  rootComponent: Root,
  errorBoundary() {
    return <div>Error in donations</div>;
  },
});

export const bootstrap = async (props: unknown) => {
  console.log('Donations bootstrap called', props);
  return reactLifecycles.bootstrap(props);
};

export const mount = async (props: unknown) => {
  console.log('Donations mount called', props);
  return reactLifecycles.mount(props);
};

export const unmount = async (props: unknown) => {
  console.log('Donations unmount called', props);
  return reactLifecycles.unmount(props);
};

export default {
  bootstrap,
  mount,
  unmount,
};

declare global {
  interface Window {
    donations?: {
      bootstrap?: (props?: unknown) => Promise<unknown>;
      mount?: (props?: unknown) => Promise<unknown>;
      unmount?: (props?: unknown) => Promise<unknown>;
    };
  }
}

if (typeof window !== 'undefined') {
  window['donations'] = {
    bootstrap,
    mount,
    unmount,
  };
}
