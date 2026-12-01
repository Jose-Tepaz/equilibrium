'use client';

import { useState } from 'react';
import { showError } from '@/lib/alerts';
import { buscarMedico } from '@/lib/api';
import { BackLink } from './icons';

export type Medico = { id: string; correo: string };
type Resultado = null | 'no-existe' | 'registrado' | 'existe';

/** Paso 1: busca al médico por nombre y apellido. */
export function SearchSection({ onProceder }: { onProceder: (medico: Medico) => void }) {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [cargando, setCargando] = useState(false);
  const [resultado, setResultado] = useState<Resultado>(null);
  const [medico, setMedico] = useState<Medico | null>(null);

  async function buscar() {
    if (nombre.length === 0) return showError('Campo Nombre vacío');
    if (apellido.length === 0) return showError('Campo Apellido vacío');

    setCargando(true);
    try {
      const res = await buscarMedico(nombre.trim(), apellido.trim());
      if (res.status === 'existe') setMedico(res.medico);
      setResultado(res.status);
    } catch (error) {
      // Igual que antes: cualquier error se muestra como "no estás registrado".
      console.error(error);
      setResultado('no-existe');
    } finally {
      setCargando(false);
    }
  }

  const hidden = (visible: boolean) => (visible ? '' : 'inactive');

  return (
    <div className="general-container">
      <div className="component-load-dpi">
        <div id="wrapp-foorm-search" className={`wrapp-foorm-search ${hidden(resultado === null)}`}>
          <div className="wrapper-arrow-prev-space"></div>
          <div className="wrapper-titles">
            <h2 className="title-1 title-center">¿Eres parte de Borgatta?</h2>
            <p className="paragraph-1 title-center">
              Asegúrate de usar el/los nombre(s) y apellidos con los que te regístraste en Borgatta
            </p>
          </div>

          <form id="searchForm" className="form-search-name" onSubmit={(e) => e.preventDefault()}>
            <div className="wrapper-input">
              <label htmlFor="inputName" className="label-input">Nombre (s)</label>
              <input id="inputName" type="search" className="serch-input" value={nombre}
                onChange={(e) => setNombre(e.target.value)} />
            </div>
            <div className="wrapper-input">
              <label htmlFor="inputApellido" className="label-input">Apellidos</label>
              <input id="inputApellido" type="search" className="serch-input" value={apellido}
                onChange={(e) => setApellido(e.target.value)} />
            </div>
            <button id="searchBtn" type="button" className="button search-btn" disabled={cargando} onClick={buscar}>
              {cargando ? <span className="loader">Validando datos...</span> : 'Enviar'}
            </button>
          </form>
        </div>

        {/* ALERTA NO EXISTE */}
        <div id="correoNoExiste" className={hidden(resultado === 'no-existe')}>
          <BackLink />
          <div className="alert-noexiste">
            <div id="dpiNoExis" className="wrapper-content-alert">
              <img src="/asets/flase.svg" alt="" />
              <h2 className="title-2 title-center">
                Lo sentimos, aún no estás registrado en Borgatta. Recuerda usar el/los nombre(s) y apellidos que tienes con nosotros
              </h2>
              <p className="paragraph-1 title-center">
                Puedes ponerte en contacto con Borgatta si consideras que esto es un error contáctanos a{' '}
                <a className="paragraph-1 text-color-yellow" href="mailto:e_continua@borgatta.com.mx">e_continua@borgatta.com.mx</a>
              </p>
            </div>
          </div>
        </div>

        {/* ALERTA CORREO EXISTE */}
        <div id="correoExiste" className={hidden(resultado === 'existe')}>
          <BackLink />
          <div>
            <div className="wrapper-content-alert">
              <img src="/asets/check-gren.svg" alt="" />
              <h2 className="title-2 title-center">Eres parte de Borgatta, bienvenido, regístrate para la convención</h2>
            </div>
            <div className="container-contactar-borgatta">
              <button id="btnProcederRegistro" className="btn-siguiente"
                onClick={() => medico && onProceder(medico)}>
                Siguiente
              </button>
            </div>
          </div>
        </div>

        {/* ALERTA YA REGISTRADO */}
        <div id="medicoRegistrado" className={hidden(resultado === 'registrado')}>
          <BackLink />
          <div className="wrapper-content-alert">
            <img src="/asets/status-succes.svg" alt="" />
            <h2 className="title-2">Ya estás registrado</h2>
            <p className="paragraph-1 title-center">
              Ya estás registrado para la convención, tu ingreso será con los datos que te enviamos por correo
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
