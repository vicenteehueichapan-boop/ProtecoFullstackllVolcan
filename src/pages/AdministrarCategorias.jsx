import { useState } from 'react'
import { Alert, Button, Form, InputGroup, Modal, Table } from 'react-bootstrap'
import { useConsultaApi } from '../hooks/useConsultaApi'
import { useProductos } from '../hooks/useProductos'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { crearCategoria, eliminarCategoria, listarCategoriasConConteo, renombrarCategoria } from '../services/eftApiService'
import { validarNombreCategoria } from '../utils/validarCategoria'


// CRUD de categorías: los cambios se reflejan en el filtro del catálogo público (se recarga el catálogo).
export default function AdministrarCategorias() {
  useTituloPagina('Categorías')
  const { recargarProductos } = useProductos()
  const { cargando, datos: categorias, error, recargar } = useConsultaApi((signal) => listarCategoriasConConteo(signal), [])
  const [nombre, setNombre] = useState('')
  const [errorNombre, setErrorNombre] = useState('')
  const [editando, setEditando] = useState(null)
  const [eliminando, setEliminando] = useState(null)
  const [mensaje, setMensaje] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const lista = categorias ?? []

  async function ejecutar(operacion, exito) {
    setEnviando(true)
    try {
      await operacion()
      setMensaje({ tipo: 'success', texto: exito })
      recargar(); recargarProductos().catch(() => {})
      return true
    } catch (excepcion) {
      setMensaje({ tipo: 'danger', texto: excepcion.message })
      return false
    } finally { setEnviando(false) }
  }
  async function crear(evento) {
    evento.preventDefault()
    const problema = validarNombreCategoria(nombre, lista)
    setErrorNombre(problema)
    if (problema) return
    if (await ejecutar(() => crearCategoria(nombre), 'Categoría creada.')) setNombre('')
  }
  async function guardarEdicion(evento) {
    evento.preventDefault()
    const problema = validarNombreCategoria(editando.nombre, lista, editando.id)
    if (problema) { setEditando({ ...editando, error: problema }); return }
    if (await ejecutar(() => renombrarCategoria(editando.id, editando.nombre), 'Categoría actualizada.')) setEditando(null)
  }
  async function confirmarEliminacion() {
    await ejecutar(() => eliminarCategoria(eliminando.id), 'Categoría eliminada.')
    setEliminando(null)
  }

  return (
    <section>
      <h1>Categorías</h1>
      <p className="text-secondary">Las categorías ordenan el catálogo público. Una categoría con productos no se puede eliminar.</p>
      {mensaje && <Alert variant={mensaje.tipo}>{mensaje.texto}</Alert>}
      <Form noValidate onSubmit={crear} className="mb-4" aria-busy={enviando}>
        <Form.Label htmlFor="nueva-categoria">Nueva categoría</Form.Label>
        <InputGroup hasValidation>
          <Form.Control id="nueva-categoria" value={nombre} onChange={(e) => setNombre(e.target.value)} isInvalid={Boolean(errorNombre)} placeholder="Ej.: Repuestos" />
          <Button type="submit" disabled={enviando}>Agregar</Button>
          <Form.Control.Feedback type="invalid">{errorNombre}</Form.Control.Feedback>
        </InputGroup>
      </Form>
      {cargando && <p role="status">Cargando categorías…</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {!cargando && !error && (
        <Table responsive hover>
          <thead><tr><th>Categoría</th><th className="text-end">Productos</th><th>Acciones</th></tr></thead>
          <tbody>{lista.map((categoria) => (
            <tr key={categoria.id}><td>{categoria.nombre}</td><td className="text-end">{categoria.productos}</td>
              <td><div className="d-flex gap-2">
                <Button size="sm" variant="outline-primary" aria-label={`Editar ${categoria.nombre}`} onClick={() => setEditando({ ...categoria, error: '' })}>Editar</Button>
                <Button size="sm" variant="outline-danger" aria-label={`Eliminar ${categoria.nombre}`} onClick={() => setEliminando(categoria)}>Eliminar</Button>
              </div></td></tr>))}
          </tbody>
        </Table>
      )}
      <Modal show={Boolean(editando)} onHide={() => setEditando(null)} aria-labelledby="titulo-editar-categoria">
        <Form noValidate onSubmit={guardarEdicion}>
          <Modal.Header closeButton closeLabel="Cerrar"><Modal.Title id="titulo-editar-categoria">Editar categoría</Modal.Title></Modal.Header>
          <Modal.Body><Form.Group controlId="editar-categoria"><Form.Label>Nombre</Form.Label>
            <Form.Control value={editando?.nombre ?? ''} onChange={(e) => setEditando({ ...editando, nombre: e.target.value, error: '' })} isInvalid={Boolean(editando?.error)} />
            <Form.Control.Feedback type="invalid">{editando?.error}</Form.Control.Feedback></Form.Group></Modal.Body>
          <Modal.Footer><Button variant="outline-secondary" onClick={() => setEditando(null)}>Cancelar</Button><Button type="submit" disabled={enviando}>Guardar</Button></Modal.Footer>
        </Form>
      </Modal>
      <Modal show={Boolean(eliminando)} onHide={() => setEliminando(null)} aria-labelledby="titulo-eliminar-categoria">
        <Modal.Header closeButton closeLabel="Cerrar"><Modal.Title id="titulo-eliminar-categoria">Eliminar categoría</Modal.Title></Modal.Header>
        <Modal.Body>¿Eliminar «{eliminando?.nombre}»? Si tiene productos, el sistema lo impedirá.</Modal.Body>
        <Modal.Footer><Button variant="outline-secondary" onClick={() => setEliminando(null)}>Cancelar</Button><Button variant="danger" disabled={enviando} onClick={confirmarEliminacion}>Confirmar eliminación</Button></Modal.Footer>
      </Modal>
    </section>
  )
}
