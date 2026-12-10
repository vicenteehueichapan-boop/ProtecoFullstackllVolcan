import { Button, Col, Form, Row } from 'react-bootstrap'

// Molécula: elige el período de un reporte. Avisa con alCambiar y alConsultar recibidos por props.
export default function FiltroPeriodo({ periodo, alCambiar, alConsultar, error }) {
  return (
    <Form noValidate className="mb-4" onSubmit={(e) => { e.preventDefault(); alConsultar() }}>
      <Row className="g-2 align-items-end">
        <Col xs={6} md={3}><Form.Group controlId="periodo-desde"><Form.Label>Desde</Form.Label>
          <Form.Control type="date" value={periodo.desde} onChange={(e) => alCambiar({ ...periodo, desde: e.target.value })} isInvalid={Boolean(error)} /></Form.Group></Col>
        <Col xs={6} md={3}><Form.Group controlId="periodo-hasta"><Form.Label>Hasta</Form.Label>
          <Form.Control type="date" value={periodo.hasta} onChange={(e) => alCambiar({ ...periodo, hasta: e.target.value })} isInvalid={Boolean(error)} /></Form.Group></Col>
        <Col xs={12} md={3}><Button type="submit" className="w-100">Consultar</Button></Col>
      </Row>
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </Form>
  )
}
