import { useState } from 'react'
import { Alert, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import FiltroPeriodo from '../components/molecules/FiltroPeriodo'
import { validarPeriodo } from '../utils/validarPeriodo'
import { useConsultaApi } from '../hooks/useConsultaApi'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { registroCobros } from '../services/eftApiService'
import { formatearFecha, hoyEnChile } from '../utils/formatearFecha'
import { formatearPrecio } from '../utils/formatearPrecio'

// Registro de cobros en efectivo: se crea cuando el repartidor marca la entrega.
export default function RegistroCobros() {
  useTituloPagina('Registro de cobros')
  const hoy = hoyEnChile()
  const [borrador, setBorrador] = useState({ desde: hoy, hasta: hoy })
  const [periodo, setPeriodo] = useState(borrador)
  const [errorPeriodo, setErrorPeriodo] = useState('')
  const { cargando, datos, error } = useConsultaApi((signal) => registroCobros(periodo, signal), [periodo.desde, periodo.hasta])
  function consultar() {
    const problema = validarPeriodo(borrador)
    setErrorPeriodo(problema)
    if (!problema) setPeriodo(borrador)
  }
  return (
    <section>
      <h1>Registro de cobros</h1>
      <p className="text-secondary">Cobros en efectivo registrados al confirmar cada entrega.</p>
      <FiltroPeriodo periodo={borrador} alCambiar={setBorrador} alConsultar={consultar} error={errorPeriodo} />
      {cargando && <p role="status">Cargando cobros…</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {datos && <>
        <p><strong>Total del período:</strong> {formatearPrecio(datos.total)} en {datos.cobros.length} entregas.</p>
        <Table responsive size="sm">
          <thead><tr><th>Pedido</th><th>Cobrado</th><th>Cliente</th><th>Zona</th><th>Repartidor</th><th className="text-end">Monto</th></tr></thead>
          <tbody>{datos.cobros.map((c) => (
            <tr key={c.id}><td><Link to={`/comprobante/${c.id}`}>N.º {c.numero}</Link></td><td>{formatearFecha(c.cobradoEn)}</td><td>{c.cliente}</td>
              <td>{c.zona}</td><td>{c.repartidor}</td><td className="text-end">{formatearPrecio(c.monto)}</td></tr>))}
            {!datos.cobros.length && <tr><td colSpan={6} className="text-secondary">No hay cobros en el período.</td></tr>}
          </tbody>
        </Table>
      </>}
    </section>
  )
}
