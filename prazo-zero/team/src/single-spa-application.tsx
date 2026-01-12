import singleSpaReact from 'single-spa-react';
import React from 'react';
import ReactDOM from 'react-dom/client';
import '@prazo-zero/design-system/dist/index.css';
import './index.css';

import Root from './Root';

const reactLifecycles = singleSpaReact({
  React,
  ReactDOMClient: ReactDOM,
  rootComponent: Root,
  errorBoundary() {
    return <div>Error in team</div>;
  },
});

export const bootstrap = async (props: any) => {
  console.log('Team bootstrap called', props);
  return reactLifecycles.bootstrap(props);
};
export const mount = async (props: any) => {
  console.log('Team mount called', props);
  return reactLifecycles.mount(props);
};
export const unmount = async (props: any) => {
  console.log('Team unmount called', props);
  return reactLifecycles.unmount(props);
};

export default {
  bootstrap,
  mount,
  unmount,
};

if (typeof window !== 'undefined') {
  (window as any).team = {
    bootstrap,
    mount,
    unmount,
  };
}
