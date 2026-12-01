import Swal from 'sweetalert2';

/** Alerta de error con el mismo estilo que usaba el sitio original. */
export function showError(mensaje: string) {
  return Swal.fire({
    icon: 'error',
    html: `<h4 class="title-2">${mensaje}</h4>`,
    confirmButtonColor: '#3792E6',
    buttonsStyling: false,
    customClass: {
      confirmButton: 'button',
      popup: 'popAlert',
    },
  });
}
