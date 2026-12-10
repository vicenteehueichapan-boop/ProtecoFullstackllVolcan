import MapaGasVolcan from './MapaGasVolcan'
import { UBICACION_NEGOCIO } from '../../utils/mapa'

// Ubicación del local y referencia de las zonas de despacho (centro de cada zona).
export default function MapaNegocio({ zonas = [] }) {
  const marcadores = [
    { id: 'local', ...UBICACION_NEGOCIO, color: '#b5401a', radio: 12, etiqueta: UBICACION_NEGOCIO.nombre, permanente: true },
    ...zonas.filter((zona) => Number.isFinite(zona.lat)).map((zona) => ({
      id: zona.id, lat: zona.lat, lng: zona.lng, color: '#1f6f78', radio: 7, etiqueta: `${zona.nombre}: ${zona.comunas}`,
    })),
  ]
  return (
    <section aria-labelledby="titulo-mapa-negocio" className="my-4">
      <h2 id="titulo-mapa-negocio" className="h4">Dónde estamos</h2>
      <p className="text-secondary">Despachamos desde Chillán. Los puntos verdes azulados marcan el centro de cada zona de despacho.</p>
      <MapaGasVolcan centro={UBICACION_NEGOCIO} zoom={11} marcadores={marcadores} etiqueta="Mapa del local y las zonas de despacho" />
    </section>
  )
}
