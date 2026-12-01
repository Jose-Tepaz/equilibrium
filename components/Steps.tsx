import { StepIcon } from './icons';

export type Paso = 1 | 2 | 3 | 4;

const DESKTOP: [Paso, string][] = [
  [1, '¿Estás registrado?'],
  [2, 'Datos personales'],
  [3, 'Sube tu comprobante de pago'],
  [4, 'Datos de facturación'],
];

const MOBILE: [Paso, string][] = [
  [1, '¿Estas registrado?'],
  [2, 'Datos'],
  [3, 'Comprobante'],
  [4, 'Facturación'],
];

function stepClass(n: Paso, activo: Paso) {
  return n === activo ? 'warpper-step step-active' : 'warpper-step';
}

export function Steps({ activo }: { activo: Paso }) {
  return (
    <div className="column-nav">
      <div className="steps mobile-none">
        <div className="linetimline"></div>
        {DESKTOP.map(([n, texto]) => (
          <div key={n} className={stepClass(n, activo)} id={`step-${n}`}>
            <StepIcon n={n} />
            <div className="text-step">{texto}</div>
          </div>
        ))}
      </div>

      <div className="steps desktopNone">
        <div className="wrapper-line-mobile">
          <div className="linetimline"></div>
        </div>
        {MOBILE.map(([n, texto]) => (
          <div key={n} className={stepClass(n, activo)} id={`step-${n}m`}>
            <StepIcon n={n} />
            <div className="text-step">{texto}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
