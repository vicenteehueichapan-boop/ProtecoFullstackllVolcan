import { Alert, Table } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import EtiquetaEstadoPedido from '../components/atoms/EtiquetaEstadoPedido'
import { useConsultaApi } from '../hooks/useConsultaApi'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { historialDeUsuario } from '../services/eftApiService'
import { formatearFecha } from '../utils/formatearFecha'
import { formatearPrecio } from '../utils/formatearPrecio'

// Historial de un usuario visto por administración: pedidos de un cliente o entregas de un repartidor.
export default function HistorialUsuario() {
  useTituloPagina('Historial del usuario')
  const { id } = useParams()
  const { cargando, datos, error } = useConsultaApi((signal) => historialDeUsuario(id, signal), [id])
  return (
    <section>
      <h1>Historial {datos ? `de ${datos.usuario.nombre} ${datos.usuario.apellidos}` : ''}</h1>
      {datos && <p className="text-secondary">{datos.usuario.correo} · {datos.usuario.rol === 'repartidor' ? 'Entregas asignadas' : 'Pedidos realizados'}</p>}
      {cargando && <p role="status">Cargando historial…</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {datos && (datos.pedidos.length ? (
        <Table responsive size="sm">
          <thead><tr><th>Pedido</th><th>Fecha</th><th>Estado</th><th>Zona</th><th className="text-end">Total</th><th>Comprobante</th></tr></thead>
          <tbody>{datos.pedidos.map((p) => (
            <tr key={p.id}><td><Link to={`/administracion/pedidos/${p.id}`}>N.º {p.numero}</Link></td><td>{formatearFecha(p.fechaCreacion)}</td>
              <td><EtiquetaEstadoPedido estado={p.estado} /></td><td>{p.zona.nombre}</td><td className="text-end">{formatearPrecio(p.total)}</td>
              <td><Link to={`/comprobante/${p.id}`}>Ver</Link></td></tr>))}
          </tbody>
        </Table>
      ) : <p className="text-secondary">Este usuario no tiene pedidos registrados.</p>)}
      <Link to="/administracion/usuarios">Volver a usuarios</Link>
    </section>
  )
}
