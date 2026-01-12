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
  team: {
    dev: 'http://localhost:4005/src/single-spa-application.tsx',
    preview: 'https://team.prazozero.com.br/team.js',
  },
  donations: {
    dev: 'http://localhost:4006/src/single-spa-application.tsx',
    preview: 'https://donations.prazozero.com.br/donations.js',
  },
};

const cssUrls: Record<string, { dev?: string; preview?: string }> = {
  sidebar: {
    dev: 'http://localhost:4002/src/index.css',
    preview: 'https://sidebar.prazozero.com.br/index.css',
  },
  home: {
    dev: 'http://localhost:4003/src/index.css',
    preview: 'https://home.prazozero.com.br/index.css',
  },
  'inventory-control': {
    dev: 'http://localhost:4004/src/index.css',
    preview: 'https://inventory.prazozero.com.br/index.css',
  },
  authentication: {
    dev: 'http://localhost:4001/src/index.css',
    preview: 'https://authentication.prazozero.com.br/index.css',
  },
  team: {
    dev: 'http://localhost:4005/src/index.css',
    preview: 'https://team.prazozero.com.br/index.css',
  },
  donations: {
    dev: 'http://localhost:4006/src/index.css',
    preview: 'https://donations.prazozero.com.br/index.css',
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
        document.head.appendChild(cssLink);
      }
    }

    const scriptUrl = getAppUrl(sidebarName);
    const existingScript = document.querySelector(`script[src="${scriptUrl}"]`);
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = scriptUrl;
      if (isDevMode) {
        script.type = 'module';
      }

      script.onload = () => {
        const timeout = setTimeout(() => {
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

      script.onerror = () => {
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
    loadingApps.add(name);
    if (loadingApps.size === 1) {
      showLoader();
    }

    if (name === 'home') {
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
          if (isDevMode) {
            script.type = 'module';
          }

          script.onload = () => {
            const timeout = setTimeout(() => {
              reject(new Error(`Timeout waiting for ${name} application`));
            }, 10000);

            const checkForApp = () => {
              const app = (window as any)[name];
              if (app) {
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

          script.onerror = () => {
            loadingApps.delete(name);
            if (loadingApps.size === 0) {
              hideLoader();
            }
            reject(new Error(`Error loading ${name} application`));
          };

          document.head.appendChild(script);
        } else {
          const timeout = setTimeout(() => {
            reject(new Error(`Timeout waiting for ${name} application`));
          }, 10000);

          const checkForApp = () => {
            const app = (window as any)[name];
            if (app) {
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
  registerApplication(application);
});

setupRouteGuard();

layout.activate();

start();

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

    let width;
    if (state === 'collapsed') {
      width = '0px';
    } else if (state === 'expanded') {
      width = '256px';
    } else {
      const sidebarRect = sidebarElement.getBoundingClientRect();
      if (sidebarRect.width < 100) {
        width = '64px';
      } else {
        width = '256px';
      }
    }

    document.documentElement.style.setProperty('--sidebar-width', width);
  } else {
    document.documentElement.style.setProperty('--sidebar-width', '256px');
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
