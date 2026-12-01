import { NextResponse } from 'next/server';
import { isMedicoRecordId, updateRecord } from '@/lib/airtable';
import type { ContactoPayload } from '@/lib/types';

const CAMPOS: (keyof ContactoPayload)[] = [
  'correo', 'telefono', 'hobbie', 'pais', 'estado', 'especialidad', 'edad',
];

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isMedicoRecordId(id)) {
    return NextResponse.json({ error: 'Registro inválido' }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  if (!body || CAMPOS.some((campo) => typeof body[campo] !== 'string')) {
    return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 });
  }
  const data = body as ContactoPayload;

  const fields: Record<string, string> = {
    Correo: data.correo,
    Telefono: data.telefono,
    Hobbie: data.hobbie,
    Pais: data.pais,
    Especialidad: data.especialidad,
    Edad: data.edad,
  };
  // Solo se guarda el estado si el país es México (igual que antes).
  if (data.pais === 'México') fields.Estado = data.estado;

  try {
    await updateRecord(id, fields);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error actualizando contacto:', error);
    return NextResponse.json({ error: 'Error al actualizar los datos' }, { status: 502 });
  }
}
