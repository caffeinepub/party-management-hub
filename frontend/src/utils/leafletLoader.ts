// Leaflet loader utility — loads Leaflet CSS + JS dynamically with promise-based resolution

const LEAFLET_VERSION = '1.9.4';
const CDN_URLS = [
  {
    js: `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.js`,
    css: `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.css`,
    integrity: {
      js: 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV/XN2GqnU=',
      css: 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=',
    },
  },
  {
    js: `https://cdn.jsdelivr.net/npm/leaflet@${LEAFLET_VERSION}/dist/leaflet.js`,
    css: `https://cdn.jsdelivr.net/npm/leaflet@${LEAFLET_VERSION}/dist/leaflet.css`,
    integrity: null,
  },
  {
    js: `https://cdnjs.cloudflare.com/ajax/libs/leaflet/${LEAFLET_VERSION}/leaflet.js`,
    css: `https://cdnjs.cloudflare.com/ajax/libs/leaflet/${LEAFLET_VERSION}/leaflet.css`,
    integrity: null,
  },
];

let loadPromise: Promise<void> | null = null;

function isLeafletLoaded(): boolean {
  try {
    return typeof (window as any).L !== 'undefined' && typeof (window as any).L.map === 'function';
  } catch {
    return false;
  }
}

function loadCSS(url: string): void {
  // Avoid duplicate CSS
  if (document.querySelector(`link[href="${url}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = url;
  document.head.appendChild(link);
}

function loadScript(url: string, integrity?: string | null): Promise<void> {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if (document.querySelector(`script[src="${url}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = url;
    if (integrity) {
      script.integrity = integrity;
      script.crossOrigin = 'anonymous';
    }
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load script: ${url}`));
    document.body.appendChild(script);
  });
}

async function tryLoadFromCDN(cdn: typeof CDN_URLS[0]): Promise<void> {
  loadCSS(cdn.css);
  await loadScript(cdn.js, cdn.integrity?.js ?? null);
}

export function loadLeaflet(): Promise<void> {
  if (loadPromise) return loadPromise;

  if (isLeafletLoaded()) {
    loadPromise = Promise.resolve();
    return loadPromise;
  }

  loadPromise = (async () => {
    for (const cdn of CDN_URLS) {
      try {
        await tryLoadFromCDN(cdn);
        if (isLeafletLoaded()) return;
      } catch {
        // Try next CDN
      }
    }
    throw new Error('All Leaflet CDN sources failed to load.');
  })();

  return loadPromise;
}
