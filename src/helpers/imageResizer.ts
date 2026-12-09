export type UnsplashFit = 'crop' | 'max' | 'clip';
export type UnsplashFormat = 'jpg' | 'png' | 'webp' | 'avif';

export interface UnsplashOptions {
  w?: number;
  h?: number;
  q?: number;
  fit?: UnsplashFit;
  fm?: UnsplashFormat;
  dpr?: number;
}

const STRIPPED_PARAMS = ['ixlib', 'ixid', 'w', 'h', 'q', 'fit', 'fm', 'dpr', 'auto'];

const UNSPLASH_HOST = 'images.unsplash.com';

export function isUnsplashUrl(value: string): boolean {
  try {
    return new URL(value).hostname === UNSPLASH_HOST;
  } catch {
    return false;
  }
}

// Non-Unsplash images (e.g. our own bucket) can't be resized, so they're returned untouched.
export function unsplashUrl(baseUrl: string, options: UnsplashOptions = {}): string {
  if (!isUnsplashUrl(baseUrl)) return baseUrl;

  const { w, h, q = 75, fit = 'crop', fm, dpr } = options;
  const url = new URL(baseUrl);

  STRIPPED_PARAMS.forEach((param) => url.searchParams.delete(param));

  if (w) url.searchParams.set('w', String(w));
  if (h) url.searchParams.set('h', String(h));
  url.searchParams.set('q', String(q));
  url.searchParams.set('fit', fit);
  if (dpr) url.searchParams.set('dpr', String(dpr));

  // `auto=format` conflicts with an explicit `fm`
  if (fm) url.searchParams.set('fm', fm);
  else url.searchParams.set('auto', 'format');

  return url.toString();
}

export interface ProductImages {
  main: string;
  thumbnail: string;
  srcset: string;
}

const SRCSET_WIDTHS = [400, 800, 1200] as const;

export function getProductImages(baseUrl: string): ProductImages {
  return {
    main: unsplashUrl(baseUrl, { w: 1200, h: 900, q: 80 }),
    thumbnail: unsplashUrl(baseUrl, { w: 200, h: 200, q: 60 }),
    srcset: SRCSET_WIDTHS.map((w) => `${unsplashUrl(baseUrl, { w })} ${w}w`).join(', '),
  };
}
