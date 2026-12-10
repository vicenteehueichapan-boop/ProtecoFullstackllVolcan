import { useState } from 'react'
import { Alert, Card, Col, ProgressBar, Row, Table } from 'react-bootstrap'
import FiltroPeriodo from '../components/molecules/FiltroPeriodo'
import { validarPeriodo } from '../utils/validarPeriodo'
import TablaCriticos from '../components/organisms/TablaCriticos'
import { useConsultaApi } from '../hooks/useConsultaApi'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { reporteDistribucion } from '../services/eftApiService'
import { formatearPrecio } from '../utils/formatearPrecio'
import { hoyEnChile } from '../utils/formatearFecha'

const ESTADOS = { pendiente: 'Pendiente', asignado: 'Asignado', en_camino: 'En camino', entregado: 'Entregado' }

// Reporte de distribución calculado con consultas SQL sobre los pedidos guardados.
export default function ReportesDistribucion() {
  useTituloPagina('Reportes de distribución')
  const hoy = hoyEnChile()
  const [borrador, setBorrador] = useState({ desde: hoy, hasta: hoy })
  const [periodo, setPeriodo] = useState(borrador)
  const [errorPeriodo, setErrorPeriodo] = useState('')
  const { cargando, datos, error } = useConsultaApi((signal) => reporteDistribucion(periodo, signal), [periodo.desde, periodo.hasta])
  function consultar() {
    const problema = validarPeriodo(borrador)
    setErrorPeriodo(problema)
    if (!problema) setPeriodo(borrador)
  }
  const totalPedidos = datos?.pedidosPorEstado.reduce((suma, fila) => suma + fila.cantidad, 0) ?? 0

  return (
    <section>
      <h1>Reportes de distribución</h1>
      <p className="text-secondary">Pedidos por estado, entregas por repartidor, cobros y existencias del período elegido.</p>
      <FiltroPeriodo periodo={borrador} alCambiar={setBorrador} alConsultar={consultar} error={errorPeriodo} />
      {cargando && <p role="status">Calculando reporte…</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {datos && <>
        <Row className="g-3 mb-4">
          <Col sm={4}><Card body><small className="text-secondary">Pedidos del período</small><p className="h3 mb-0">{totalPedidos}</p></Card></Col>
          <Col sm={4}><Card body><small className="text-secondary">Entregas cobradas</small><p className="h3 mb-0">{datos.cobros.entregas}</p></Card></Col>
          <Col sm={4}><Card body><small className="text-secondary">Efectivo cobrado</small><p className="h3 mb-0">{formatearPrecio(datos.cobros.total)}</p></Card></Col>
        </Row>
        <h2 className="h5">Pedidos por estado</h2>
        {datos.pedidosPorEstado.length ? datos.pedidosPorEstado.map((fila) => (
          <div key={fila.estado} className="mb-2"><div className="d-flex justify-content-between"><span>{ESTADOS[fila.estado]}</span><span>{fila.cantidad}</span></div>
            <ProgressBar now={totalPedidos ? (fila.cantidad / totalPedidos) * 100 : 0} aria-label={`${ESTADOS[fila.estado]}: ${fila.cantidad}`} /></div>
        )) : <p className="text-secondary">No hay pedidos en el período.</p>}
        <Row className="g-4 mt-1">
          <Col lg={6}><h2 className="h5">Entregas por repartidor</h2>
            <Table responsive size="sm"><thead><tr><th>Repartidor</th><th className="text-end">Entregas</th><th className="text-end">Cobrado</th></tr></thead>
              <tbody>{datos.entregasPorRepartidor.map((fila) => <tr key={fila.repartidor}><td>{fila.repartidor}</td><td className="text-end">{fila.entregas}</td><td className="text-end">{formatearPrecio(fila.cobrado)}</td></tr>)}
                {!datos.entregasPorRepartidor.length && <tr><td colSpan={3} className="text-secondary">Sin entregas en el período.</td></tr>}</tbody></Table></Col>
          <Col lg={6}><h2 className="h5">Unidades por producto</h2>
            <Table responsive size="sm"><thead><tr><th>Producto</th><th className="text-end">Unidades</th><th className="text-end">Monto</th></tr></thead>
              <tbody>{datos.unidadesPorProducto.map((fila) => <tr key={fila.codigo}><td>{fila.nombre}</td><td className="text-end">{fila.unidades}</td><td className="text-end">{formatearPrecio(fila.monto)}</td></tr>)}
                {!datos.unidadesPorProducto.length && <tr><td colSpan={3} className="text-secondary">Sin ventas en el período.</td></tr>}</tbody></Table></Col>
        </Row>
        <h2 className="h5 mt-2">Existencias críticas (stock ≤ 10)</h2>
        <TablaCriticos productos={datos.criticos} />
      </>}
    </section>
  )
}
