'use client';

import { useRef } from 'react';
import { BackLink } from './icons';

interface CloudinaryWidget {
  open: () => void;
}

declare global {
  interface Window {
    cloudinary?: {
      createUploadWidget: (
        options: Record<string, unknown>,
        callback: (error: unknown, result: { event: string; info: { secure_url: string } }) => void,
      ) => CloudinaryWidget;
    };
  }
}

interface Props {
  visible: boolean;
  comprobanteUrl: string;
  onSubido: (url: string) => void;
  onAtras: () => void;
  onSiguiente: () => void;
}

/** Paso 3: subir comprobante de pago con el widget de Cloudinary. */
export function UploadSection({ visible, comprobanteUrl, onSubido, onAtras, onSiguiente }: Props) {
  const widget = useRef<CloudinaryWidget | null>(null);
  // El callback del widget se registra una sola vez; el ref evita usar un onSubido viejo.
  const onSubidoRef = useRef(onSubido);
  onSubidoRef.current = onSubido;

  function abrirWidget() {
    if (!window.cloudinary) {
      console.error('El widget de Cloudinary aún no carga');
      return;
    }
    // Se crea una sola vez, la primera vez que se usa.
    widget.current ??= window.cloudinary.createUploadWidget(
      {
        cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
        api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
        uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
        sources: ['local'],
        allowed_formats: ['jpg', 'jpeg', 'png', 'pdf'],
        maxFileSize: 5000000, // 5MB
        resourceType: 'auto',
        clientAllowedFormats: ['jpg', 'jpeg', 'png', 'pdf'],
        multiple: false,
      },
      (err, result) => {
        if (!err && result && result.event === 'success') {
          onSubidoRef.current(result.info.secure_url);
        }
      },
    );
    widget.current.open();
  }

  const subido = comprobanteUrl !== '';

  return (
    <div className={`section-form-update ${visible ? '' : 'inactive'}`} id="wapperformUpdate2">
      <div className="container440">
        <BackLink id="btn-previw-step-2" onClick={onAtras} />
        <form className="component-form-update" id="formNew" onSubmit={(e) => e.preventDefault()}>
          <div className="content-grid-form">
            <div className="object-form">
              <h3 className="title-1">Sube tu comprobante de pago</h3>
              <p className="paragraph-2">Puede ser en formato PDF o imagen.</p>
              <div id="card-data-banc" className={subido ? 'inactive' : 'wrapper-card-btn-upl'}>
                <button type="button" id="btn-foto" className="button" onClick={abrirWidget}>
                  Subir Comprobante
                </button>
                <div className="card-info-pago">
                  <div>
                    <h2 className="title-price text-color-yellow">CUOTA DE INSCRIPCIÓN</h2>
                    <h2 className="price text-color-white">$4,500.00 <span>MXN</span></h2>
                  </div>
                  <div className="divider"></div>
                  <div>
                    <h3 className="title-dat-pago">Datos para pagar:</h3>
                    <p className="nombre-cuenta">ORTHODONTIC CO UNIVERSIDAD SA DE CV BANCOMER BBVA</p>
                  </div>
                  <div>
                    <h3 className="title-dat-pago">Num. de cuenta clabe:</h3>
                    <p className="texto-info-2">012180001934-69-86-73</p>
                  </div>
                  <div>
                    <h3 className="title-dat-pago">Num. de cuenta:</h3>
                    <p className="texto-info-2">01934-69867</p>
                  </div>
                  <div>
                    <h3 className="title-dat-pago">Num. de cliente:</h3>
                    <p className="texto-info-2">A9377252</p>
                  </div>
                </div>
              </div>
              <img id="user-photo" className="comprobanteImg" src={comprobanteUrl || undefined} alt="" />

              <div className={`wrapp-btn-sig-upload ${subido ? '' : 'inactive'}`} id="btn-sig-upload">
                <button type="button" id="cambiarImagen" className="button is-secondary" onClick={abrirWidget}>
                  Cambiar imagen
                </button>
                <button id="btnsiguientefact" className="button" type="button" onClick={onSiguiente}>
                  Siguiente
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
