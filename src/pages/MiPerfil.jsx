import { useState } from 'react'
import { Alert, Button, Col, Container, Form, Row } from 'react-bootstrap'
import { useProductos } from '../hooks/useProductos'
import { useSesionCliente } from '../hooks/useSesionCliente'
import { useSesionPersonal } from '../hooks/useSesionPersonal'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { actualizarPerfil } from '../services/eftApiService'
import { validarPerfil } from '../utils/validarPerfil'

const ROLES = { cliente: 'Cliente', operadora: 'Operadora', repartidor: 'Repartidor', administracion: 'Administración' }


export default function MiPerfil() {
  useTituloPagina('Mi perfil')
  const { cliente, refrescarSesion } = useSesionCliente()
  const { personal } = useSesionPersonal()
  const { zonas } = useProductos()
  const cuenta = cliente ?? personal
  const esCliente = Boolean(cliente)
  const [datos, setDatos] = useState(() => ({
    nombre: cuenta?.nombre ?? '', apellidos: cuenta?.apellidos ?? '', direccion: cuenta?.direccion ?? '', zonaId: cuenta?.zonaId ?? '',
  }))
  const [errores, setErrores] = useState({})
  const [mensaje, setMensaje] = useState(null)
  const [enviando, setEnviando] = useState(false)
  if (!cuenta) return <Container className="py-5"><h1>Mi perfil</h1><Alert variant="info">Inicia sesión para ver tu perfil.</Alert></Container>

  const cambiar = (campo) => (evento) => setDatos({ ...datos, [campo]: evento.target.value })
  async function guardar(evento) {
    evento.preventDefault()
    const encontrados = validarPerfil(datos, esCliente)
    setErrores(encontrados)
    if (Object.keys(encontrados).length || enviando) return
    setEnviando(true)
    try {
      await actualizarPerfil(esCliente ? datos : { nombre: datos.nombre, apellidos: datos.apellidos })
      await refrescarSesion()
      setMensaje({ tipo: 'success', texto: 'Perfil actualizado.' })
    } catch (error) {
      setErrores(error.detalles ?? {})
      setMensaje({ tipo: 'danger', texto: error.message })
    } finally { setEnviando(false) }
  }

  return (
    <Container as="section" className="py-5">
      <h1>Mi perfil</h1>
      <p className="text-secondary">Puedes cambiar tus datos personales. El correo y el rol los administra la empresa.</p>
      {mensaje && <Alert variant={mensaje.tipo}>{mensaje.texto}</Alert>}
      <Row className="g-4">
        <Col lg={4}>
          <dl className="border rounded p-3 bg-light mb-0">
            <dt>Correo</dt><dd>{cuenta.correo}</dd>
            <dt>Rol</dt><dd>{ROLES[cuenta.rol]}</dd>
            {esCliente && <><dt>Tipo de cliente</dt><dd className="text-capitalize mb-0">{cuenta.tipoCliente}</dd></>}
          </dl>
        </Col>
        <Col lg={8}>
          <Form noValidate onSubmit={guardar} aria-busy={enviando}>
            <Row className="g-3">
              <Col md={6}><Form.Group controlId="perfil-nombre"><Form.Label>Nombre</Form.Label>
                <Form.Control value={datos.nombre} onChange={cambiar('nombre')} autoComplete="given-name" isInvalid={Boolean(errores.nombre)} required />
                <Form.Control.Feedback type="invalid">{errores.nombre}</Form.Control.Feedback></Form.Group></Col>
              <Col md={6}><Form.Group controlId="perfil-apellidos"><Form.Label>Apellidos</Form.Label>
                <Form.Control value={datos.apellidos} onChange={cambiar('apellidos')} autoComplete="family-name" isInvalid={Boolean(errores.apellidos)} required />
                <Form.Control.Feedback type="invalid">{errores.apellidos}</Form.Control.Feedback></Form.Group></Col>
              {esCliente && <>
                <Col md={8}><Form.Group controlId="perfil-direccion"><Form.Label>Dirección de entrega</Form.Label>
                  <Form.Control value={datos.direccion} onChange={cambiar('direccion')} autoComplete="street-address" isInvalid={Boolean(errores.direccion)} />
                  <Form.Control.Feedback type="invalid">{errores.direccion}</Form.Control.Feedback></Form.Group></Col>
                <Col md={4}><Form.Group controlId="perfil-zona"><Form.Label>Zona de despacho</Form.Label>
                  <Form.Select value={datos.zonaId} onChange={cambiar('zonaId')} isInvalid={Boolean(errores.zonaId)}>
                    <option value="">Sin zona</option>
                    {zonas.map((zona) => <option key={zona.id} value={zona.id}>{zona.nombre}</option>)}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errores.zonaId}</Form.Control.Feedback></Form.Group></Col>
              </>}
            </Row>
            <Button type="submit" className="mt-3" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar cambios'}</Button>
          </Form>
        </Col>
      </Row>
    </Container>
  )
}
