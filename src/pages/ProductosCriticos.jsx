import { useState } from 'react'
import { Alert, Form } from 'react-bootstrap'
import TablaCriticos from '../components/organisms/TablaCriticos'
import { useConsultaApi } from '../hooks/useConsultaApi'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { listarCriticos } from '../services/eftApiService'

// Ítems críticos calculados en el servidor con el stock real (GET /productos/criticos).
export default function ProductosCriticos() {
  useTituloPagina('Ítems críticos')
  const [umbral, setUmbral] = useState(10)
  const { cargando, datos, error } = useConsultaApi((signal) => listarCriticos(umbral, signal), [umbral])
  return (
    <section>
      <h1>Ítems críticos</h1>
      <p className="text-secondary">Productos activos con stock igual o menor al umbral. Sirven para planificar la reposición.</p>
      <Form.Group controlId="umbral-criticos" className="mb-3" style={{ maxWidth: 220 }}>
        <Form.Label>Umbral de stock</Form.Label>
        <Form.Control type="number" min={0} max={1000} value={umbral} onChange={(e) => setUmbral(Math.max(0, Math.min(1000, Number(e.target.value) || 0)))} />
      </Form.Group>
      {cargando && <p role="status">Calculando…</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {datos && <TablaCriticos productos={datos} />}
    </section>
  )
}
