import { registerApplication, start, navigateToUrl } from 'single-spa';
import {
  constructApplications,
  constructRoutes,
  constructLayoutEngine,
} from 'single-spa-layout';
import { singleSpaLayout } from './layout';
import { initAuthGuard, setupRouteGuard } from './auth-guard';

(window as any).singleSpaNavigate = navigateToUrl;

initAuthGuard();

const createLoader = () => {
  let loaderContainer = document.getElementById('loader-container');
  if (!loaderContainer) {
    loaderContainer = document.createElement('div');
    loaderContainer.id = 'loader-container';
    loaderContainer.innerHTML = '<span class="loader"></span>';
    document.body.appendChild(loaderContainer);
  }
  return loaderContainer;
};

const showLoader = () => {
  const loader = createLoader();
  loader.classList.add('show');
};

const hideLoader = () => {
  const loader = document.getElementById('loader-container');
  if (loader) {
    loader.classList.remove('show');
  }
};

let loadingApps = new Set<string>();

const routes = constructRoutes(singleSpaLayout);

const isDevMode = import.meta.env.DEV;

const appUrls: Record<string, { dev: string; preview: string }> = {
  sidebar: {
    dev: 'http://localhost:4002/src/single-spa-application.tsx',
    preview: 'https://sidebar.prazozero.com.br/sidebar.js',
  },
  home: {
    dev: 'http://localhost:4003/src/single-spa-application.tsx',
    preview: 'https://home.prazozero.com.br/home.js',
  },
  'inventory-control': {
    dev: 'http://localhost:4004/src/single-spa-application.tsx',
    preview: 'https://inventory.prazozero.com.br/inventory-control.js',
  },
  authentication: {
    dev: 'http://localhost:4001/src/single-spa-application.tsx',
    preview: 'https://authentication.prazozero.com.br/authentication.js',
  },
};

const cssUrls: Record<string, { dev?: string; preview?: string }> = {
  sidebar: {
    dev: 'http://localhost:4002/src/index.css',
  },
  home: {
    dev: 'http://localhost:4003/src/index.css',
  },
  'inventory-control': {
    dev: 'http://localhost:4004/src/index.css',
  },
  authentication: {
    dev: 'http://localhost:4001/src/index.css',
  },
};

const getAppUrl = (name: string): string => {
  return isDevMode ? appUrls[name].dev : appUrls[name].preview;
};

const getCssUrl = (name: string): string | null => {
  return isDevMode ? cssUrls[name].dev || null : cssUrls[name].preview || null;
};

const ensureSidebarLoaded = async (): Promise<any> => {
  return new Promise((resolve, reject) => {
    const sidebarName = 'sidebar';
    const checkForApp = () => {
      const app = (window as any)[sidebarName];
      if (app) {
        console.log(`${sidebarName} application is available on window`);
        resolve(app);
      } else {
        setTimeout(checkForApp, 100);
      }
    };

    const cssUrl = getCssUrl(sidebarName);
    if (cssUrl) {
      const existingCss = document.querySelector(`link[href="${cssUrl}"]`);
      if (!existingCss) {
        const cssLink = document.createElement('link');
        cssLink.rel = 'stylesheet';
        cssLink.href = cssUrl;
        cssLink.onload = () =>
          console.log(`${sidebarName} CSS loaded successfully`);
        cssLink.onerror = () =>
          console.error(`Failed to load ${sidebarName} CSS`);
        document.head.appendChild(cssLink);
      }
    }

    const scriptUrl = getAppUrl(sidebarName);
    const existingScript = document.querySelector(`script[src="${scriptUrl}"]`);
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = scriptUrl;
      script.type = 'module';

      script.onload = () => {
        console.log(
          `Script loaded for ${sidebarName}, waiting for app to be available on window`
        );
        const timeout = setTimeout(() => {
          console.error(
            `Timeout waiting for ${sidebarName} application to load`
          );
          reject(new Error(`Timeout waiting for ${sidebarName} application`));
        }, 10000);

        const checkTimeout = setTimeout(() => {
          clearTimeout(timeout);
          reject(new Error(`Timeout waiting for ${sidebarName} application`));
        }, 10000);

        const checkForAppWithTimeout = () => {
          const app = (window as any)[sidebarName];
          if (app) {
            clearTimeout(timeout);
            clearTimeout(checkTimeout);
            resolve(app);
          } else {
            setTimeout(checkForAppWithTimeout, 100);
          }
        };
        checkForAppWithTimeout();
      };

      script.onerror = (error) => {
        console.error(`Error loading ${sidebarName} application:`, error);
        reject(new Error(`Error loading ${sidebarName} application`));
      };

      document.head.appendChild(script);
    } else {
      checkForApp();
    }
  });
};

const applications = constructApplications({
  routes,
  async loadApp({ name }) {
    console.log(`Starting to load application: ${name}`);

    loadingApps.add(name);
    if (loadingApps.size === 1) {
      showLoader();
    }

    if (name === 'home') {
      console.log('Waiting for sidebar to be loaded before loading home');
      await ensureSidebarLoaded();
    }

    return new Promise((resolve, reject) => {
      if (name in appUrls) {
        const cssUrl = getCssUrl(name);
        if (cssUrl) {
          const existingCss = document.querySelector(`link[href="${cssUrl}"]`);
          if (!existingCss) {
            const cssLink = document.createElement('link');
            cssLink.rel = 'stylesheet';
            cssLink.href = cssUrl;
            cssLink.onload = () =>
              console.log(`${name} CSS loaded successfully`);
            cssLink.onerror = () => console.error(`Failed to load ${name} CSS`);
            document.head.appendChild(cssLink);
          }
        }

        const scriptUrl = getAppUrl(name);
        const existingScript = document.querySelector(
          `script[src="${scriptUrl}"]`
        );
        if (!existingScript) {
          const script = document.createElement('script');
          script.src = scriptUrl;
          script.type = 'module';

          script.onload = () => {
            console.log(
              `Script loaded for ${name}, waiting for app to be available on window`
            );
            const timeout = setTimeout(() => {
              console.error(`Timeout waiting for ${name} application to load`);
              reject(new Error(`Timeout waiting for ${name} application`));
            }, 10000);

            const checkForApp = () => {
              const app = (window as any)[name];
              if (app) {
                console.log(`${name} application is now available on window`);
                clearTimeout(timeout);
                loadingApps.delete(name);
                if (loadingApps.size === 0) {
                  hideLoader();
                }
                resolve(app);
              } else {
                setTimeout(checkForApp, 100);
              }
            };
            checkForApp();
          };

          script.onerror = (error) => {
            console.error(`Error loading ${name} application:`, error);
            loadingApps.delete(name);
            if (loadingApps.size === 0) {
              hideLoader();
            }
            reject(new Error(`Error loading ${name} application`));
          };

          document.head.appendChild(script);
        } else {
          const timeout = setTimeout(() => {
            console.error(`Timeout waiting for ${name} application to load`);
            reject(new Error(`Timeout waiting for ${name} application`));
          }, 10000);

          const checkForApp = () => {
            const app = (window as any)[name];
            if (app) {
              console.log(`${name} application is now available on window`);
              clearTimeout(timeout);
              loadingApps.delete(name);
              if (loadingApps.size === 0) {
                hideLoader();
              }
              resolve(app);
            } else {
              setTimeout(checkForApp, 100);
            }
          };
          checkForApp();
        }
      } else {
        loadingApps.delete(name);
        if (loadingApps.size === 0) {
          hideLoader();
        }
        reject(new Error(`Unknown application: ${name}`));
      }
    });
  },
});

const layout = constructLayoutEngine({ routes, applications });

applications.forEach((application) => {
  console.log(`Registering application: ${application.name}`);
  registerApplication(application);
});

setupRouteGuard();

console.log('Activating layout engine');
layout.activate();

console.log('Starting single-spa');
start();

window.addEventListener('single-spa:routing-event', () => {
  console.log('Routing event triggered');
  console.log('Current route:', window.location.hash);
  console.log('Current pathname:', window.location.pathname);
  console.log('Current URL:', window.location.href);

  console.log(
    'Content area exists:',
    !!document.getElementById('content-area')
  );
  console.log(
    'Home app mount point exists:',
    !!document.querySelector('[name="home"]') ||
      !!document.querySelector('div[data-single-spa-container="home"]')
  );
  console.log(
    'Sidebar app mount point exists:',
    !!document.querySelector('[name="sidebar"]') ||
      !!document.querySelector('div[data-single-spa-container="sidebar"]')
  );

  const contentArea = document.getElementById('content-area');
  if (contentArea) {
    console.log('Content area innerHTML:', contentArea.innerHTML);
    console.log('Content area children count:', contentArea.children.length);
  }
});

console.log('Routes constructed:', routes);
console.log('Applications constructed:', applications);

function updateContentAreaPosition() {
  let sidebarElement = document.querySelector(
    '[data-slot="sidebar"][data-state]'
  );

  if (!sidebarElement) {
    sidebarElement = document.querySelector('[data-sidebar="sidebar"]');
  }
  if (!sidebarElement) {
    sidebarElement = document.querySelector('.group[data-state]');
  }

  if (sidebarElement) {
    const state = sidebarElement.getAttribute('data-state');
    console.log(`Found sidebar element, data-state: ${state}`);

    let width;
    if (state === 'collapsed') {
      width = '0px';
    } else if (state === 'expanded') {
      width = '256px';
    } else {
      console.log('State is null, trying to determine from class or default');
      const sidebarRect = sidebarElement.getBoundingClientRect();
      if (sidebarRect.width < 100) {
        width = '64px';
      } else {
        width = '256px';
      }
    }

    document.documentElement.style.setProperty('--sidebar-width', width);
    console.log(
      `Updated --sidebar-width CSS variable to: ${width} (state: ${state})`
    );
  } else {
    document.documentElement.style.setProperty('--sidebar-width', '256px');
    console.log(`Sidebar not found, defaulting --sidebar-width to 256px`);
  }
}

const observer = new MutationObserver(function (mutations) {
  let shouldUpdate = false;
  for (const mutation of mutations) {
    if (
      mutation.type === 'attributes' &&
      (mutation.attributeName === 'class' ||
        mutation.attributeName === 'style' ||
        mutation.attributeName === 'data-state')
    ) {
      if (mutation.target instanceof Element) {
        const element = mutation.target;
        if (
          element.hasAttribute('data-sidebar') ||
          (element.hasAttribute('data-slot') &&
            element.getAttribute('data-slot') === 'sidebar') ||
          element.hasAttribute('data-state')
        ) {
          shouldUpdate = true;
          break;
        }
      }
    }
  }

  if (shouldUpdate) {
    setTimeout(updateContentAreaPosition, 50);
  }
});
observer.observe(document.body, {
  attributes: true,
  subtree: true,
  attributeFilter: ['class', 'style', 'data-state'],
});

window.addEventListener('resize', updateContentAreaPosition);

setTimeout(updateContentAreaPosition, 100);
