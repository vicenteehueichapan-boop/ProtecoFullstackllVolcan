import { useMemo, useState } from 'react'
import { Alert, Col, Container, Row } from 'react-bootstrap'
import ListaEntregas from '../components/organisms/ListaEntregas'
import CompartirUbicacion from '../components/organisms/CompartirUbicacion'
import { usePedidos } from '../hooks/usePedidos'
import { useSesionPersonal } from '../hooks/useSesionPersonal'
import { esEntregaDe } from '../utils/esEntregaDe'
import { useTituloPagina } from '../hooks/useTituloPagina'

export default function RepartidorEntregas() {
  useTituloPagina('Mis entregas')
  const { pedidos, cambiarEstado } = usePedidos()
  const { personal } = useSesionPersonal()
  const [mensaje, setMensaje] = useState(null)
  const entregas = useMemo(
    () => pedidos.filter((pedido) => esEntregaDe(pedido, personal)),
    [pedidos, personal],
  )

  async function avanzarEstado(id, nuevoEstado) {
    try {
      await cambiarEstado(id, nuevoEstado)
      setMensaje({ tipo: 'success', texto: `El estado de ${id} fue actualizado.` })
    } catch (excepcion) {
      setMensaje({
        tipo: 'danger',
        texto: excepcion instanceof Error ? excepcion.message : 'No fue posible actualizar el pedido.',
      })
    }
  }

  return (
    <Container as="section" className="py-5">
      <Row className="align-items-end mb-4">
        <Col md={8}>
          <h1>Mis entregas</h1>
          <p className="text-secondary mb-md-0">
            Cada repartidor visualiza solamente los pedidos que le fueron asignados.
          </p>
        </Col>
        <Col md={4}>
          <p className="mb-0">Perfil activo: <strong>{personal.nombre}</strong></p>
        </Col>
      </Row>

      {mensaje && <Alert variant={mensaje.tipo}>{mensaje.texto}</Alert>}
      <ListaEntregas pedidos={entregas} alCambiarEstado={avanzarEstado} />
      {entregas.some((pedido) => pedido.estado === 'en_camino') && (
        <section aria-labelledby="titulo-en-reparto" className="mt-4">
          <h2 id="titulo-en-reparto" className="h5">En reparto: comparte tu ubicación</h2>
          {entregas.filter((pedido) => pedido.estado === 'en_camino').map((pedido) => (
            <div key={pedido.id} className="border rounded p-3 mb-3"><strong>Pedido {pedido.numero}</strong> · {pedido.direccion}
              <CompartirUbicacion pedido={pedido} /></div>
          ))}
        </section>
      )}
    </Container>
  )
}
