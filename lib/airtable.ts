import 'server-only';
import { airtableEnv } from './env';

type Fields = Record<string, unknown>;

export interface AirtableRecord {
  id: string;
  fields: Fields;
}

export class AirtableError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: unknown,
  ) {
    super(message);
  }
}

function tableUrl(path = ''): string {
  return `https://api.airtable.com/v0/${airtableEnv.baseId}/${airtableEnv.tableId}${path}`;
}

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...init,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${airtableEnv.token}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new AirtableError(`Airtable respondió ${response.status}`, response.status, body);
  }
  return body as T;
}

/** Escapa un valor para usarlo dentro de una cadena "..." en una fórmula de Airtable. */
function formulaString(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

/** Igual que antes: FIND(nombre, Name) sobre la tabla de médicos. */
export async function findByName(nombreNormalizado: string): Promise<AirtableRecord[]> {
  const params = new URLSearchParams({
    filterByFormula: `Find(${formulaString(nombreNormalizado)}, Name)`,
  });
  const data = await request<{ records: AirtableRecord[] }>(tableUrl(`?${params}`));
  return data.records;
}

export async function getRecord(id: string): Promise<AirtableRecord> {
  return request<AirtableRecord>(tableUrl(`/${id}`));
}

export async function updateRecord(id: string, fields: Fields): Promise<AirtableRecord> {
  return request<AirtableRecord>(tableUrl(`/${id}`), {
    method: 'PATCH',
    body: JSON.stringify({ fields }),
  });
}

/** Ids válidos de registros de médico: formato de Airtable y nunca el registro de configuración. */
export function isMedicoRecordId(id: string): boolean {
  return /^rec[A-Za-z0-9]{14}$/.test(id) && id !== airtableEnv.configRecordId;
}

export async function getAutoIncrement(): Promise<number> {
  const row = await getRecord(airtableEnv.configRecordId);
  return Number(row.fields.RegisterAutoincrement ?? 0);
}

export async function setAutoIncrement(value: number): Promise<void> {
  await updateRecord(airtableEnv.configRecordId, { RegisterAutoincrement: value });
}
