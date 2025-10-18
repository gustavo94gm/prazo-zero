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
    return <div>Error in sidebar</div>;
  },
});

export const bootstrap = async (props: any) => {
  console.log('Sidebar bootstrap called', props);
  return reactLifecycles.bootstrap(props);
};
export const mount = async (props: any) => {
  console.log('Sidebar mount called', props);
  return reactLifecycles.mount(props);
};
export const unmount = async (props: any) => {
  console.log('Sidebar unmount called', props);
  return reactLifecycles.unmount(props);
};

export default {
  bootstrap,
  mount,
  unmount,
};

if (typeof window !== 'undefined') {
  (window as any).sidebar = {
    bootstrap,
    mount,
    unmount,
  };
}
