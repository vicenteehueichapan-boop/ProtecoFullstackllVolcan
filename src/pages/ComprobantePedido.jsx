import { Alert, Button, Container, Table } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import EtiquetaEstadoPedido from '../components/atoms/EtiquetaEstadoPedido'
import { useConsultaApi } from '../hooks/useConsultaApi'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { obtenerComprobante } from '../services/eftApiService'
import { formatearFecha } from '../utils/formatearFecha'
import { formatearPrecio } from '../utils/formatearPrecio'

// Comprobante consultable en cualquier momento (y se puede imprimir o guardar como PDF desde el navegador).
export default function ComprobantePedido() {
  useTituloPagina('Comprobante del pedido')
  const { id } = useParams()
  const { cargando, datos: comprobante, error } = useConsultaApi((signal) => obtenerComprobante(id, signal), [id])

  return (
    <Container as="section" className="py-5 comprobante">
      <h1>Comprobante de pedido</h1>
      {cargando && <p role="status">Cargando comprobante…</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {comprobante && (
        <article className="border rounded p-4 bg-white" aria-label={`Comprobante ${comprobante.folio}`}>
          <header className="d-flex flex-wrap justify-content-between gap-2 mb-3">
            <div><h2 className="h4 mb-1">Gas El Volcán · Distribuidora en Chillán</h2>
              <p className="mb-0">Folio <strong>{comprobante.folio}</strong> · Pedido N.º {comprobante.numero}</p></div>
            <div className="text-md-end"><p className="mb-1">Fecha del pedido: {formatearFecha(comprobante.fechaPedido)}</p>
              <p className="mb-0">Estado: <EtiquetaEstadoPedido estado={comprobante.estado} /></p></div>
          </header>
          <p className="mb-1"><strong>Cliente:</strong> {comprobante.cliente.nombre} ({comprobante.cliente.tipoCliente})</p>
          <p className="mb-3"><strong>Entrega:</strong> {comprobante.entrega.direccion} · {comprobante.entrega.zona} · {comprobante.entrega.tiempoEstimado}</p>
          <Table responsive size="sm">
            <thead><tr><th>Producto</th><th className="text-end">Cantidad</th><th className="text-end">Precio unitario</th><th className="text-end">Subtotal</th></tr></thead>
            <tbody>{comprobante.lineas.map((linea) => (
              <tr key={linea.codigo}><td>{linea.nombre}</td><td className="text-end">{linea.cantidad}</td>
                <td className="text-end">{formatearPrecio(linea.precioUnitario)}</td><td className="text-end">{formatearPrecio(linea.subtotal)}</td></tr>))}
            </tbody>
            <tfoot><tr><th colSpan={3} className="text-end">Total</th><th className="text-end">{formatearPrecio(comprobante.total)}</th></tr></tfoot>
          </Table>
          <p className="mb-1"><strong>Pago:</strong> {comprobante.pago.medio}{comprobante.pago.cobradoEn ? ` · cobrado el ${formatearFecha(comprobante.pago.cobradoEn)}` : ' · pendiente de cobro'}</p>
          {comprobante.repartidor && <p className="mb-0"><strong>Repartidor:</strong> {comprobante.repartidor}</p>}
        </article>
      )}
      <div className="d-flex flex-wrap gap-2 mt-3 no-imprimir">
        {comprobante && <Button variant="outline-secondary" onClick={() => window.print()}>Imprimir o guardar PDF</Button>}
        <Button as={Link} to={`/seguimiento/${id}`} variant="outline-primary">Ver seguimiento</Button>
      </div>
    </Container>
  )
}
