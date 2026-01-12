export function serializeCookie(
  name: string,
  value: string,
  options: Record<string, any> = {}
): string {
  const enc = encodeURIComponent;
  const serialized = [`${enc(name)}=${enc(value)}`];

  if (options.domain) {
    serialized.push(`Domain=${options.domain}`);
  }

  if (options.path) {
    serialized.push(`Path=${options.path}`);
  }

  if (options.expires) {
    serialized.push(`Expires=${options.expires.toUTCString()}`);
  }

  if (options.maxAge) {
    serialized.push(`Max-Age=${options.maxAge}`);
  }

  if (options.secure) {
    serialized.push('Secure');
  }

  if (options.httpOnly) {
    serialized.push('HttpOnly');
  }

  if (options.sameSite) {
    serialized.push(`SameSite=${options.sameSite}`);
  }

  return serialized.join('; ');
}

export function parseCookies(
  cookieHeader: string | undefined
): Record<string, string> {
  const cookies: Record<string, string> = {};

  if (!cookieHeader) {
    return cookies;
  }

  const items = cookieHeader.split(';');

  for (const item of items) {
    const [name, value] = item.trim().split('=');
    if (name && value) {
      try {
        cookies[decodeURIComponent(name)] = decodeURIComponent(value);
      } catch (e) {
        continue;
      }
    }
  }

  return cookies;
}

export function getCookie(
  name: string,
  cookieHeader: string | undefined
): string | undefined {
  const cookies = parseCookies(cookieHeader);
  return cookies[name];
}

export function setBrowserCookie(
  name: string,
  value: string,
  options: Record<string, any> = {}
): void {
  if (typeof document === 'undefined') {
    throw new Error(
      'setBrowserCookie can only be called in a browser environment'
    );
  }

  document.cookie = serializeCookie(name, value, options);
}

export function getBrowserCookie(name: string): string | undefined {
  if (typeof document === 'undefined') {
    throw new Error(
      'getBrowserCookie can only be called in a browser environment'
    );
  }

  return getCookie(name, document.cookie);
}

export function deleteCookie(
  name: string,
  options: Record<string, any> = {}
): void {
  const deleteOptions = {
    ...options,
    expires: new Date(0),
    maxAge: 0,
  };

  if (typeof document !== 'undefined') {
    document.cookie = serializeCookie(name, '', deleteOptions);
  }
}
