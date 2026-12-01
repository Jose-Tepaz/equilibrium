'use client';

import { showError } from '@/lib/alerts';
import { REGIMENES_FISCALES, TIPOS_PERSONA, USOS_CFDI } from '@/lib/catalogos';
import type { FacturaPayload } from '@/lib/types';
import { BackLink } from './icons';

/** Mismas validaciones y mensajes que el sitio original. */
function validar(f: FacturaPayload): string | null {
  if (f.razonSocial.length === 0) return 'Introduce tu razón social';
  if (f.tipoPersona.length === 0) return 'Selecciona un tipo de persona';
  if (f.regimenFiscal.length === 0) return 'Selecciona un régimen fiscal';
  if (f.rfc.length === 0) return 'Introduce tu RFC con homoclave';
  if (f.cfdi.length === 0) return 'Selecciona un uso CFDI';
  if (f.codigoPostal.length === 0) return 'Introduce tu código postal';
  return null;
}

interface Props {
  visible: boolean;
  necesitaFactura: boolean;
  onNecesitaFactura: (valor: boolean) => void;
  datos: FacturaPayload;
  onChange: (datos: FacturaPayload) => void;
  enviando: boolean;
  onAtras: () => void;
  onFinalizar: (factura: FacturaPayload | null) => void;
}

const ArrowSelect = () => (
  <i>
    <img src="/asets/vector arrow.svg" alt="" />
  </i>
);

/** Paso 4: datos de facturación (opcionales) y envío final. */
export function InvoiceForm(props: Props) {
  const { visible, necesitaFactura, onNecesitaFactura, datos, onChange, enviando, onAtras, onFinalizar } = props;
  const set = (campo: keyof FacturaPayload) => (e: { target: { value: string } }) =>
    onChange({ ...datos, [campo]: e.target.value });

  function finalizarConFactura() {
    const error = validar(datos);
    if (error) return showError(error);
    onFinalizar(datos);
  }

  return (
    <div className={`section-form-invoice ${visible ? '' : 'inactive'}`} id="invoice-section">
      <div className="general-container-second">
        <BackLink id="preview-step3" onClick={onAtras} />
        <form className="form-invoice" onSubmit={(e) => e.preventDefault()}>
          <div>
            <h3 className="title-1">Datos de facturación</h3>
            <p className="paragraph-3">¿Necesitas factura?</p>
            <div className="wrapper-btn-factura-si-no">
              <div className="wrapper-btn-si-no">
                <label id="btnNo" htmlFor="no" className="btn-select-invoice">
                  <input className="radio-factura" type="radio" name="factura" id="no"
                    checked={!necesitaFactura} onChange={() => onNecesitaFactura(false)} />
                  <span>No es necesario</span>
                </label>
                <label id="btnSi" htmlFor="si" className="btn-select-invoice">
                  <input className="radio-factura" type="radio" name="factura" id="si"
                    checked={necesitaFactura} onChange={() => onNecesitaFactura(true)} />
                  <span>Si necesito</span>
                </label>
              </div>
            </div>
          </div>

          <div id="wrapper-data-factura" className={necesitaFactura ? '' : 'inactive'}>
            <div className="style-form-fact">
              <div className="object-form">
                <label htmlFor="razonSocialInput" className="label-input">Razon social*</label>
                <input id="razonSocialInput" type="text" className="inputForm" name="razonSocial"
                  value={datos.razonSocial} onChange={set('razonSocial')} />
              </div>
              <div className="object-form">
                <label className="label-input">Tipo de persona*</label>
                <div className="wrapper-select" style={{ display: 'flex', gap: 16 }}>
                  <select name="tipoPersona" id="tPersona" className="inputFormSelect"
                    value={datos.tipoPersona} onChange={set('tipoPersona')}>
                    <option value="" disabled>Selecciona un tipo de personan</option>
                    {TIPOS_PERSONA.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <ArrowSelect />
                </div>
              </div>
              <div className="object-form">
                <label className="label-input">Régimen Fiscal*</label>
                <div className="wrapper-select" style={{ display: 'flex', gap: 16 }}>
                  <select name="regimenFiscal" id="regimenFiscal" className="inputFormSelect"
                    value={datos.regimenFiscal} onChange={set('regimenFiscal')}>
                    <option value="" disabled>Selecciona un régimen</option>
                    {REGIMENES_FISCALES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <ArrowSelect />
                </div>
              </div>
              <div className="object-form">
                <label htmlFor="rfcInput" className="label-input">RFC*</label>
                <input id="rfcInput" type="text" className="inputForm" name="rfc"
                  value={datos.rfc} onChange={set('rfc')} />
              </div>
              <div className="object-form">
                <label htmlFor="cfdiInput" className="label-input">Categoría (uso del CFDI)*</label>
                <div className="wrapper-select">
                  <select name="cfdi" id="cfdiInput" className="inputFormSelect"
                    value={datos.cfdi} onChange={set('cfdi')}>
                    <option value="" disabled>Selecciona un uso CFDI</option>
                    {USOS_CFDI.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                  <ArrowSelect />
                </div>
              </div>
              <div className="object-form">
                <label htmlFor="codigoPostal" className="label-input">Código postal</label>
                <input id="codigoPostal" type="number" className="inputForm" name="calle"
                  value={datos.codigoPostal} onChange={set('codigoPostal')} />
              </div>
            </div>
          </div>

          <div className="btns-finalizar">
            <button id="btnRegistrarse2" className={`button ${necesitaFactura ? '' : 'inactive'}`} type="button"
              disabled={enviando} onClick={finalizarConFactura}>
              Siguiente
            </button>
            <button id="btnRegistrarseSinfac" className={`button ${necesitaFactura ? 'inactive' : ''}`} type="button"
              disabled={enviando} onClick={() => onFinalizar(null)}>
              Siguiente
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
