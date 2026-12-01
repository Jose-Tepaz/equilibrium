import 'server-only';

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta la variable de entorno ${name} (ver .env.example)`);
  return value;
}

export const airtableEnv = {
  get token() {
    return required('AIRTABLE_TOKEN');
  },
  get baseId() {
    return required('AIRTABLE_BASE_ID');
  },
  get tableId() {
    return required('AIRTABLE_TABLE_ID');
  },
  get configRecordId() {
    return required('AIRTABLE_CONFIG_RECORD_ID');
  },
};
