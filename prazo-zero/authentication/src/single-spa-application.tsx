import singleSpaReact from 'single-spa-react';
import React from 'react';
import ReactDOMClient from 'react-dom/client';
import '@/index.css';

import { App } from './app/App';
import { RouterProvider, ToastProvider } from './app/providers';

function RootComponent() {
  return (
    <RouterProvider>
      <App />
      <ToastProvider />
    </RouterProvider>
  );
}

const reactLifecycles = singleSpaReact({
  React,
  ReactDOMClient,
  rootComponent: RootComponent,
  errorBoundary() {
    return <div>Error in authentication app</div>;
  },
});

export const bootstrap = async (props: any) => {
  console.log('Authentication bootstrap called', props);
  return reactLifecycles.bootstrap(props);
};
export const mount = async (props: any) => {
  console.log('Authentication mount called', props);
  return reactLifecycles.mount(props);
};
export const unmount = async (props: any) => {
  console.log('Authentication unmount called', props);
  return reactLifecycles.unmount(props);
};

export default {
  bootstrap,
  mount,
  unmount,
};

if (typeof window !== 'undefined') {
  (window as any).authentication = {
    bootstrap,
    mount,
    unmount,
  };
}
