import type { ContactoPayload, RegistroPayload, SearchResult } from './types';

async function send<T>(url: string, method: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error ?? `Error ${response.status}`);
  return data as T;
}

export function buscarMedico(nombre: string, apellido: string) {
  return send<SearchResult>('/api/medicos/buscar', 'POST', { nombre, apellido });
}

export function actualizarContacto(id: string, datos: ContactoPayload) {
  return send<{ ok: true }>(`/api/medicos/${id}/contacto`, 'PATCH', datos);
}

export function completarRegistro(id: string, datos: RegistroPayload) {
  return send<{ ok: true }>(`/api/medicos/${id}/registro`, 'POST', datos);
}
