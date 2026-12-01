'use client';

import { showError } from '@/lib/alerts';
import { EDADES, ESPECIALIDADES, ESTADOS_MX, PAISES } from '@/lib/catalogos';
import type { ContactoPayload } from '@/lib/types';
import { BackLink } from './icons';

const EMAIL_RE = /^([\da-z_.-]+)@([\da-z.-]+)\.([a-z.]{2,6})$/;
const PHONE_RE = /^\d{7,15}$/;

/** Mismas validaciones y mensajes, en el mismo orden, que el sitio original. */
function validar(d: ContactoPayload): string | null {
  if (!EMAIL_RE.test(d.correo)) return 'Introduce un correo válido';
  if (d.telefono.length === 0 || !PHONE_RE.test(d.telefono)) return 'Introduce un número de teléfono válido';
  if (d.hobbie.length === 0) return 'Introduce un hobbie';
  if (d.pais.length === 0) return 'Elije un país';
  if (d.pais === 'México' && d.estado.length === 0) return 'Elije un estado';
  if (d.especialidad.length === 0) return 'Elije una especialidad';
  if (!d.edad) return 'Selecciona una edad';
  return null;
}

interface Props {
  visible: boolean;
  datos: ContactoPayload;
  onChange: (datos: ContactoPayload) => void;
  onSiguiente: () => void;
}

/** Paso 2: datos personales. */
export function ContactForm({ visible, datos, onChange, onSiguiente }: Props) {
  const set = (campo: keyof ContactoPayload) => (e: { target: { value: string } }) =>
    onChange({ ...datos, [campo]: e.target.value });

  function siguiente() {
    const error = validar(datos);
    if (error) return showError(error);
    onSiguiente();
  }

  const esMexico = datos.pais === 'México';

  return (
    <div className={`section-form-update ${visible ? '' : 'inactive'}`} id="wapperformUpdate">
      <div className="general-container">
        <BackLink />
        <form className="component-form-update" id="formUpdate" name="Formulairo-para-actulizar"
          onSubmit={(e) => e.preventDefault()}>
          <h2 className="title-1">Datos personales</h2>
          <p className="paragraph-1">Confirma tus datos personales y tu email</p>
          <div className="content-grid-form">
            <div className="object-form">
              <label htmlFor="emailInput" className="label-input">Correo*</label>
              <input id="emailInput" type="text" className="inputForm" name="email" value={datos.correo}
                onChange={set('correo')} />
            </div>

            <div className="wrapper-input">
              <label htmlFor="phoneInput" className="label-input">Celular*</label>
              <input id="phoneInput" type="text" className="inputForm" name="phone" value={datos.telefono}
                onChange={set('telefono')} />
            </div>

            <div className="wrapper-input">
              <label htmlFor="hobbieInput" className="label-input">Hobbie</label>
              <input id="hobbieInput" type="text" className="inputForm" name="hobbie" value={datos.hobbie}
                onChange={set('hobbie')} />
            </div>

            <div className="wrapper-input">
              <label htmlFor="paisSelect" className="label-input">País</label>
              <select id="paisSelect" className="inputFormSelect" name="pais" value={datos.pais} onChange={set('pais')}>
                <option value="">Selecciona un país</option>
                {PAISES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div className={`wrapper-input ${esMexico ? '' : 'hidden'}`} id="wrapper-estado">
              <label htmlFor="estadoSelect" className="label-input">Estado</label>
              <select id="estadoSelect" className="inputFormSelect" name="estado" value={datos.estado}
                onChange={set('estado')} required={esMexico}>
                <option value="">Selecciona un estado</option>
                {ESTADOS_MX.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </div>

            <div className="wrapper-input">
              <label htmlFor="especialidadSelect" className="label-input">Especialidad</label>
              <select id="especialidadSelect" className="inputFormSelect" name="especialidad"
                value={datos.especialidad} onChange={set('especialidad')}>
                <option value="">Selecciona una especialidad</option>
                {ESPECIALIDADES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </div>

            <div className="wrapper-input">
              <label className="label-input">Rango de edad</label>
              <div className="wrapper-radio-edad-container">
                {EDADES.map((edad, i) => (
                  <div key={edad} className="wrapper-radio-edad">
                    <input type="radio" id={`edad${i + 1}`} name="edad" value={edad}
                      checked={datos.edad === edad} onChange={set('edad')} />
                    <label htmlFor={`edad${i + 1}`} style={{ color: '#E1E1E1' }}>{edad}</label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="wrapper-2-btns">
            <button id="btnStep3" className="btn-siguiente" type="button" onClick={siguiente}>Siguiente</button>
          </div>
        </form>
      </div>
    </div>
  );
}
