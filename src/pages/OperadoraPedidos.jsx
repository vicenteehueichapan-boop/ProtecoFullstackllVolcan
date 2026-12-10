import { useState } from 'react'
import { Alert, Container } from 'react-bootstrap'
import ListaPedidosDelDia from '../components/organisms/ListaPedidosDelDia'
import { useAhora } from '../hooks/useAhora'
import { usePedidos } from '../hooks/usePedidos'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { useUsuarios } from '../hooks/useUsuarios'
import { pedidosParaOperadora } from '../utils/pedidosParaOperadora'
import { Link } from 'react-router-dom'
import MapaGasVolcan from '../components/organisms/MapaGasVolcan'
import { useProductos } from '../hooks/useProductos'
import { centroDe, marcadoresDePedidos } from '../utils/mapa'

export default function OperadoraPedidos() {
  useTituloPagina('Pedidos del día')
  const { pedidos, asignarRepartidor } = usePedidos()
  const { personal } = useUsuarios()
  // Solo los repartidores activos pueden recibir pedidos.
  const repartidores = personal.filter((perfil) => perfil.rol === 'repartidor' && perfil.activo)
  const [selecciones, setSelecciones] = useState({})
  const [mensaje, setMensaje] = useState(null)
  // useAhora renueva la hora cada minuto: al pasar la medianoche, la lista se actualiza sola.
  const ahora = useAhora()
  // Se calcula durante el renderizado: los del día y los que siguen sin entregar.
  const pedidosDelDia = pedidosParaOperadora(pedidos, ahora)
  const { zonas } = useProductos()
  const marcadores = marcadoresDePedidos(pedidosDelDia, zonas)

  function seleccionarRepartidor(id, repartidor) {
    setSelecciones((actuales) => ({ ...actuales, [id]: repartidor }))
  }

  async function asignar(id) {
    try {
      await asignarRepartidor(id, selecciones[id])
      setMensaje({ tipo: 'success', texto: `El pedido ${id} fue asignado correctamente.` })
      setSelecciones((actuales) => ({ ...actuales, [id]: '' }))
    } catch (excepcion) {
      setMensaje({
        tipo: 'danger',
        texto: excepcion instanceof Error ? excepcion.message : 'No fue posible asignar el pedido.',
      })
    }
  }

  return (
    <Container as="section" className="py-5">
      <h1>Pedidos del día</h1>
      <p className="text-secondary">
        Pedidos de hoy y los de días anteriores que aún no se entregan. Asigna cada pendiente a un repartidor activo.
      </p>
      <p><Link to="/operadora/reportes">Ver reportes, disponibilidad e ítems críticos</Link></p>
      {mensaje && <Alert variant={mensaje.tipo}>{mensaje.texto}</Alert>}
      {marcadores.length > 0 && (
        <section aria-labelledby="titulo-mapa-dia" className="mb-4">
          <h2 id="titulo-mapa-dia" className="h5">Mapa de los pedidos del día</h2>
          <p className="text-secondary small mb-2">Color por estado: amarillo pendiente, azul asignado, naranjo en camino, verde entregado.</p>
          <MapaGasVolcan centro={centroDe(marcadores)} zoom={12} marcadores={marcadores} etiqueta="Mapa de los pedidos del día" />
        </section>
      )}
      <ListaPedidosDelDia
        pedidos={pedidosDelDia}
        repartidores={repartidores}
        selecciones={selecciones}
        alSeleccionar={seleccionarRepartidor}
        alAsignar={asignar}
      />
    </Container>
  )
}
