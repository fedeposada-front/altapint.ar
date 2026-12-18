import { ArrowLeft } from 'lucide-react'

export const contactEmail = 'hola@altapint.ar'
const regret = 'mailto:' + contactEmail + '?subject=' + encodeURIComponent('Botón de arrepentimiento') +
  '&body=' + encodeURIComponent('Quiero arrepentirme de mi compra.\n\nNúmero o código de pedido:\nNombre y apellido:\n')

export default function Legal() {
  return <section id="legal" tabIndex={-1} className="ap-shell ap-legal" aria-labelledby="legal-heading">
    <a className="ap-text-link" href="#inicio" aria-label="Volver a la tienda"><ArrowLeft aria-hidden="true" size={16} /> Volver</a>
    <h2 className="ap-display" id="legal-heading">Información legal.</h2>

    <h3>Quién vende</h3>
    <p>ALTAPINT.AR es operado por Federico Ariel Posada, CUIT 20-32669963-3, monotributista, con domicilio en Laprida 1933, CABA. Contacto: <a className="ap-text-link" href={'mailto:' + contactEmail}>{contactEmail}</a> o WhatsApp +54 9 11 2456-2515. Los precios son finales, en pesos argentinos. Emitimos factura electrónica por ARCA.</p>

    <h3>Cómo comprar y pagar</h3>
    <p>El pago se hace en Mercado Pago. Nosotros no vemos ni guardamos los datos de tu tarjeta. Al confirmar el pedido reservamos la unidad mientras completás el pago; si no se completa, la reserva se libera. Si pagás en efectivo (Rapipago o Pago Fácil), tenés 3 días para pagar con el código. Los plazos y costos de entrega se muestran antes de pagar.</p>

    <h3>Botón de arrepentimiento</h3>
    <p>Podés arrepentirte de tu compra dentro de los 10 días corridos desde que la recibís. Te devolvemos el dinero por el mismo medio de pago y el costo de la devolución corre por nuestra cuenta. El producto tiene que volver sin uso y en su estado original.</p>
    <p><a className="ap-button" href={regret}>Quiero arrepentirme de mi compra</a></p>

    <h3>Cambios</h3>
    <p>Podés cambiar un producto dentro de los 30 días de recibido, sin uso y con su embalaje. Escribinos por WhatsApp o por email con el número de pedido. Si el cambio es por talle, modelo o color, el envío de vuelta lo pagás vos; si es por un defecto o un error nuestro, lo pagamos nosotros.</p>

    <h3>Garantía</h3>
    <p>Los productos nuevos tienen la garantía legal de 6 meses por defectos de fabricación (Ley 24.240). No cubre golpes, mal uso ni desgaste normal.</p>

    <h3>Privacidad</h3>
    <p>Para procesar tu pedido pedimos tu email, domicilio y barrio o localidad de entrega. Los usamos solo para cobrar, entregar, facturar y contactarte por tu pedido. El email de confirmación de compra se envía a través de Resend, nuestro proveedor de envío de correo. No los vendemos ni los usamos para otra cosa. Podés pedir acceso, corrección o eliminación de tus datos escribiendo a {contactEmail}. La Agencia de Acceso a la Información Pública (AAIP), órgano de control de la Ley 25.326, atiende denuncias y reclamos sobre datos personales.</p>

    <h3>Defensa del Consumidor</h3>
    <p><a className="ap-text-link" href="https://www.argentina.gob.ar/produccion/defensadelconsumidor" target="_blank" rel="noreferrer">Defensa de las y los Consumidores. Para reclamos ingresá acá.</a></p>
  </section>
}
