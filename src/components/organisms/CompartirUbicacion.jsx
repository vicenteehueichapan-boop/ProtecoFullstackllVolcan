import { useState } from 'react'
import { Alert, Button } from 'react-bootstrap'
import MapaGasVolcan from './MapaGasVolcan'
import { informarUbicacion } from '../../services/eftApiService'
import { dentroDeCobertura, puntoDeEntrega } from '../../utils/mapa'

// El repartidor informa su posición del pedido en camino: con el GPS del teléfono o tocando el mapa.
// En una página HTTP el navegador puede bloquear el GPS; por eso el mapa es la alternativa.
export default function CompartirUbicacion({ pedido }) {
  const [mensaje, setMensaje] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [mostrarMapa, setMostrarMapa] = useState(false)
  async function enviar(punto) {
    if (!dentroDeCobertura(punto)) { setMensaje({ tipo: 'warning', texto: 'El punto está fuera de la zona de cobertura.' }); return }
    setEnviando(true)
    try { await informarUbicacion(pedido.id, punto); setMensaje({ tipo: 'success', texto: 'Ubicación enviada. El cliente ya la ve en su mapa.' }) }
    catch (error) { setMensaje({ tipo: 'danger', texto: error.message }) }
    finally { setEnviando(false) }
  }
  function usarGps() {
    if (!navigator.geolocation) { setMostrarMapa(true); setMensaje({ tipo: 'info', texto: 'Este navegador no entrega GPS. Toca tu posición en el mapa.' }); return }
    navigator.geolocation.getCurrentPosition(
      (posicion) => enviar({ lat: Number(posicion.coords.latitude.toFixed(6)), lng: Number(posicion.coords.longitude.toFixed(6)) }),
      () => { setMostrarMapa(true); setMensaje({ tipo: 'info', texto: 'No se pudo leer el GPS. Toca tu posición en el mapa.' }) },
      { timeout: 8000 },
    )
  }
  const destino = puntoDeEntrega(pedido)
  return (
    <div className="mt-2">
      <div className="d-flex flex-wrap gap-2">
        <Button size="sm" variant="outline-primary" disabled={enviando} onClick={usarGps}>Compartir mi ubicación</Button>
        <Button size="sm" variant="outline-secondary" onClick={() => setMostrarMapa(!mostrarMapa)}>{mostrarMapa ? 'Ocultar mapa' : 'Marcar en el mapa'}</Button>
      </div>
      {mensaje && <Alert className="mt-2 mb-0 py-2" variant={mensaje.tipo}>{mensaje.texto}</Alert>}
      {mostrarMapa && destino && (
        <div className="mt-2">
          <MapaGasVolcan centro={destino} zoom={14} altura={260} alElegir={enviar} etiqueta={`Mapa para marcar la ubicación del pedido ${pedido.numero}`}
            marcadores={[{ id: 'destino', ...destino, color: '#2e7d4f', etiqueta: 'Punto de entrega' }]} />
        </div>
      )}
    </div>
  )
}
