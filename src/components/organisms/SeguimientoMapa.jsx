import { useEffect, useState } from 'react'
import { Alert } from 'react-bootstrap'
import MapaGasVolcan from './MapaGasVolcan'
import { obtenerSeguimiento } from '../../services/eftApiService'
import { centroDe, colorPorEstado, haceCuanto } from '../../utils/mapa'

const INTERVALO_MS = 15000

// Mapa del seguimiento: punto de entrega y, mientras va en camino, la última ubicación del repartidor.
// Consulta la API cada 15 s solo si el pedido está en camino (conexión lenta: un fallo no borra el mapa).
export default function SeguimientoMapa({ pedidoId }) {
  const [seguimiento, setSeguimiento] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let activo = true
    let temporizador
    async function consultar() {
      try {
        const datos = await obtenerSeguimiento(pedidoId)
        if (!activo) return
        setSeguimiento(datos); setError('')
        if (datos.estado === 'en_camino') temporizador = setTimeout(consultar, INTERVALO_MS)
      } catch (excepcion) {
        if (!activo) return
        setError(excepcion.message)
        temporizador = setTimeout(consultar, INTERVALO_MS)
      }
    }
    consultar()
    return () => { activo = false; clearTimeout(temporizador) }
  }, [pedidoId])

  if (!seguimiento) return error ? <Alert variant="warning">{error}</Alert> : <p role="status">Cargando mapa…</p>
  const { destino, ubicacionRepartidor: repartidor } = seguimiento
  const marcadores = [{ id: 'destino', lat: destino.lat, lng: destino.lng, color: colorPorEstado('entregado'), etiqueta: `Entrega: ${destino.direccion}`, permanente: true }]
  if (repartidor) marcadores.push({ id: 'repartidor', lat: repartidor.lat, lng: repartidor.lng, color: colorPorEstado('en_camino'), radio: 12, etiqueta: `Repartidor (${haceCuanto(repartidor.actualizadaEn)})`, permanente: true })
  return (
    <section aria-labelledby="titulo-mapa-seguimiento" className="my-4">
      <h2 id="titulo-mapa-seguimiento" className="h5">Mapa del pedido</h2>
      {error && <Alert variant="warning">Conexión lenta: se muestra la última información disponible. {error}</Alert>}
      <p className="text-secondary small mb-2">{repartidor ? 'El punto naranjo es el repartidor; se actualiza cada 15 segundos.' : seguimiento.estado === 'en_camino' ? 'Esperando la primera ubicación del repartidor.' : 'La ubicación del repartidor se muestra solo mientras el pedido va en camino.'}</p>
      <MapaGasVolcan centro={centroDe(marcadores)} zoom={14} marcadores={marcadores} etiqueta="Mapa del punto de entrega y del repartidor" />
    </section>
  )
}
