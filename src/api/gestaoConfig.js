const loopback = hostname => ['localhost', '127.0.0.1', '[::1]'].includes(hostname);

export function gestaoDisponivel({
  desenvolvimento = import.meta.env?.DEV,
  origem = globalThis.location?.origin,
  baseUrl = import.meta.env?.VITE_API_BASE_URL,
  modo = import.meta.env?.VITE_APP_MODE,
  origemDemonstracao = import.meta.env?.VITE_DEMO_ORIGIN,
} = {}) {
  try {
    const api = new URL(baseUrl);
    const frontend = new URL(origem);
    if (api.protocol !== 'https:' || api.username || api.password) return false;
    if (modo === 'demonstracao') {
      return frontend.protocol === 'https:' && !loopback(frontend.hostname)
        && !loopback(api.hostname) && frontend.origin === origemDemonstracao;
    }
    return desenvolvimento === true && loopback(frontend.hostname) && loopback(api.hostname);
  } catch { return false; }
}

export const GESTAO_HABILITADA = gestaoDisponivel();
