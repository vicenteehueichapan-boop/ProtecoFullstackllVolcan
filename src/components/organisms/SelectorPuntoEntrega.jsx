import MapaGasVolcan from './MapaGasVolcan'
import { dentroDeCobertura } from '../../utils/mapa'

// Molécula de mapa para elegir el punto de entrega. Parte en el centro de la zona; un clic lo mueve.
export default function SelectorPuntoEntrega({ punto, centroZona, alCambiar }) {
  const actual = punto ?? centroZona
  return (
    <section aria-labelledby="titulo-punto-entrega" className="my-3">
      <h2 id="titulo-punto-entrega" className="h5">Punto de entrega</h2>
      <p className="text-secondary small mb-2">Toca el mapa para marcar dónde entregamos. Si no marcas nada, usamos el centro de tu zona.</p>
      <MapaGasVolcan centro={actual} zoom={14} altura={280} etiqueta="Mapa para elegir el punto de entrega"
        alElegir={(nuevo) => { if (dentroDeCobertura(nuevo)) alCambiar(nuevo) }}
        marcadores={[{ id: 'entrega', ...actual, color: '#b5401a', etiqueta: punto ? 'Punto elegido' : 'Centro de la zona', permanente: true }]} />
    </section>
  )
}
