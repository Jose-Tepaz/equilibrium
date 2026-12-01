import { NextResponse } from 'next/server';
import { findByName } from '@/lib/airtable';
import { convertirAMinusculasSinTildes } from '@/lib/normalize';
import type { SearchResult } from '@/lib/types';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const nombre = typeof body?.nombre === 'string' ? body.nombre.trim() : '';
  const apellido = typeof body?.apellido === 'string' ? body.apellido.trim() : '';

  if (!nombre || !apellido) {
    return NextResponse.json({ error: 'Nombre y apellido son requeridos' }, { status: 400 });
  }

  try {
    const records = await findByName(convertirAMinusculasSinTildes(`${nombre} ${apellido}`));

    let result: SearchResult;
    if (records.length === 0) {
      result = { status: 'no-existe' };
    } else if (records[0].fields.Registrado === true) {
      result = { status: 'registrado' };
    } else {
      // Solo se expone al navegador lo que el flujo necesita.
      const correo = records[0].fields.Correo;
      result = {
        status: 'existe',
        medico: { id: records[0].id, correo: typeof correo === 'string' ? correo : '' },
      };
    }
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error buscando médico:', error);
    return NextResponse.json({ error: 'No se pudo consultar el registro' }, { status: 502 });
  }
}
