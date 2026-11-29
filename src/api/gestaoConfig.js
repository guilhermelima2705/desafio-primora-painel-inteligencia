const loopback = hostname => ['localhost', '127.0.0.1', '[::1]'].includes(hostname);

export function gestaoDisponivel({
  desenvolvimento = import.meta.env?.DEV,
  origem = globalThis.location?.origin,
  baseUrl = import.meta.env?.VITE_API_BASE_URL,
} = {}) {
  try {
    const api = new URL(baseUrl);
    return desenvolvimento === true && loopback(new URL(origem).hostname)
      && api.protocol === 'https:' && loopback(api.hostname) && !api.username && !api.password;
  } catch { return false; }
}

export const GESTAO_LOCAL = gestaoDisponivel();

