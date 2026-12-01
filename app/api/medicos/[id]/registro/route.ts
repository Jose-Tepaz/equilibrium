import { NextResponse } from 'next/server';
import {
  getAutoIncrement,
  getRecord,
  isMedicoRecordId,
  setAutoIncrement,
  updateRecord,
} from '@/lib/airtable';
import type { FacturaPayload, RegistroPayload } from '@/lib/types';

const CAMPOS_FACTURA: (keyof FacturaPayload)[] = [
  'razonSocial', 'tipoPersona', 'regimenFiscal', 'rfc', 'cfdi', 'codigoPostal',
];

function esComprobanteValido(url: unknown): url is string {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  return typeof url === 'string' && !!cloud && url.startsWith(`https://res.cloudinary.com/${cloud}/`);
}

/** Paso final: guarda comprobante (+ factura opcional), asigna idNumber y marca Registrado. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isMedicoRecordId(id)) {
    return NextResponse.json({ error: 'Registro inválido' }, { status: 400 });
  }

  const body = (await request.json().catch(() => null)) as RegistroPayload | null;
  if (!body || !esComprobanteValido(body.comprobanteUrl)) {
    return NextResponse.json({ error: 'Comprobante inválido' }, { status: 400 });
  }
  const factura = body.factura;
  if (factura && CAMPOS_FACTURA.some((campo) => typeof factura[campo] !== 'string' || !factura[campo])) {
    return NextResponse.json({ error: 'Datos de facturación incompletos' }, { status: 400 });
  }

  try {
    const medico = await getRecord(id);
    if (medico.fields.Registrado === true) {
      return NextResponse.json({ error: 'Ya estás registrado' }, { status: 409 });
    }

    const lastValue = await getAutoIncrement();
    const fields: Record<string, unknown> = {
      Comprobante: [{ url: body.comprobanteUrl }],
      idNumber: lastValue.toString().padStart(3, '0'),
      Registrado: true,
    };
    if (factura) {
      Object.assign(fields, {
        Razon: factura.razonSocial,
        'Tipo-de-persona': factura.tipoPersona,
        'Regimen-fiscal': factura.regimenFiscal,
        'RFC-con-homoclave': factura.rfc,
        'Categoria-CFDI': factura.cfdi,
        'Codigo-postal': factura.codigoPostal,
      });
    }

    await updateRecord(id, fields);
    await setAutoIncrement(lastValue + 1);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error registrando médico:', error);
    return NextResponse.json({ error: 'No se pudo completar el registro' }, { status: 502 });
  }
}
