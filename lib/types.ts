/** Contratos entre el navegador y las rutas /api. */

export type SearchResult =
  | { status: 'no-existe' }
  | { status: 'registrado' }
  | { status: 'existe'; medico: { id: string; correo: string } };

export interface ContactoPayload {
  correo: string;
  telefono: string;
  hobbie: string;
  pais: string;
  estado: string;
  especialidad: string;
  edad: string;
}

export interface FacturaPayload {
  razonSocial: string;
  tipoPersona: string;
  regimenFiscal: string;
  rfc: string;
  cfdi: string;
  codigoPostal: string;
}

export interface RegistroPayload {
  comprobanteUrl: string;
  factura: FacturaPayload | null;
}
