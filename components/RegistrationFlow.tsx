'use client';

import { useState } from 'react';
import { showError } from '@/lib/alerts';
import { actualizarContacto, completarRegistro } from '@/lib/api';
import type { ContactoPayload, FacturaPayload } from '@/lib/types';
import { ContactForm } from './ContactForm';
import { InvoiceForm } from './InvoiceForm';
import { SearchSection, type Medico } from './SearchSection';
import { Steps, type Paso } from './Steps';
import { UploadSection } from './UploadSection';

const CONTACTO_VACIO: ContactoPayload = {
  correo: '', telefono: '', hobbie: '', pais: '', estado: '', especialidad: '', edad: '',
};

const FACTURA_VACIA: FacturaPayload = {
  razonSocial: '', tipoPersona: '', regimenFiscal: '', rfc: '', cfdi: '', codigoPostal: '',
};

/** Flujo completo de registro: 1 búsqueda → 2 contacto → 3 comprobante → 4 facturación. */
export function RegistrationFlow() {
  const [paso, setPaso] = useState<Paso>(1);
  const [medico, setMedico] = useState<Medico | null>(null);
  const [contacto, setContacto] = useState(CONTACTO_VACIO);
  const [comprobanteUrl, setComprobanteUrl] = useState('');
  const [necesitaFactura, setNecesitaFactura] = useState(false);
  const [factura, setFactura] = useState(FACTURA_VACIA);
  const [enviando, setEnviando] = useState(false);
  const [registrado, setRegistrado] = useState(false);

  function proceder(m: Medico) {
    setMedico(m);
    setContacto({ ...CONTACTO_VACIO, correo: m.correo });
    setPaso(2);
  }

  function guardarContacto() {
    if (!medico) return;
    // Como antes: se guarda en segundo plano y se avanza de inmediato.
    actualizarContacto(medico.id, contacto).catch((error) => {
      console.error(error);
      showError('Error al actualizar los datos');
    });
    setPaso(3);
  }

  async function finalizar(datosFactura: FacturaPayload | null) {
    if (!medico || enviando) return;
    setEnviando(true);
    try {
      await completarRegistro(medico.id, { comprobanteUrl, factura: datosFactura });
      setRegistrado(true);
    } catch (error) {
      console.error(error);
      showError(error instanceof Error ? error.message : 'No se pudo completar el registro');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="main-container">
      <div className="navBar">
        <div className="padding-global">
          <div className="container-large">
            <a className="navBar-logo" href="https://equilibrium.borgatta.com.mx">
              <img src="/asets/logo-blanco-equilibrium.svg" alt="" />
            </a>
          </div>
        </div>
      </div>

      <section className="werapper-all">
        <div className="padding-global">
          <div className="container-large">
            <div className="component-form">
              <Steps activo={paso} />

              <div className="content-function">
                <div className={paso === 1 ? 'section-load-email' : 'inactive'} id="wrapper-load-email">
                  <SearchSection onProceder={proceder} />
                </div>

                <ContactForm visible={paso === 2} datos={contacto} onChange={setContacto} onSiguiente={guardarContacto} />

                <UploadSection
                  visible={paso === 3}
                  comprobanteUrl={comprobanteUrl}
                  onSubido={setComprobanteUrl}
                  onAtras={() => setPaso(2)}
                  onSiguiente={() => setPaso(4)}
                />

                <InvoiceForm
                  visible={paso === 4}
                  necesitaFactura={necesitaFactura}
                  onNecesitaFactura={setNecesitaFactura}
                  datos={factura}
                  onChange={setFactura}
                  enviando={enviando}
                  onAtras={() => setPaso(3)}
                  onFinalizar={finalizar}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="line-footer">
          <div className="padding-global">
            <div className="container-large">
              <div className="wrapp-footer">
                <div className="imgFooter">
                  <img src="/asets/logotype.svg" alt="" />
                </div>
                <div className="text-footer">Un evento exclusivo de Borgatta</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div id="wrapper-ok" className={registrado ? 'succes-mesage' : 'inactive'}>
        <div className="wrapp-succes-content" style={{ background: '#1E262A' }}>
          <div className="component-ok">
            <h2 className="title-1">¡Gracias por registrarte en Equilibrium!</h2>
            <p className="paragraph-1 text-aling-center">
              Te enviaremos pronto por correo tu información de acceso. ¡Gracias por ser parte de nuestra comunidad de
              profesionales comprometidos con la excelencia en la atención médica!
            </p>
            <div style={{ marginTop: 48 }}>
              <a className="button" href="/">Ir a inicio</a>
            </div>
            <img className="img-gracias" src="/asets/back-img-gracias.svg" alt="" />
          </div>
        </div>
      </div>
    </div>
  );
}
