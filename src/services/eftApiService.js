import { api } from './api'
import { pedidoRespuesta, usuarioRespuesta } from '../dto/api.dto'

// Servicios de los módulos finales. Axios solo vive en services/: las páginas llaman a estas funciones.

export async function listarCategoriasConConteo(signal) { return (await api.get('/categorias', { signal })).data }
export async function crearCategoria(nombre) { return (await api.post('/categorias', { nombre: nombre.trim() })).data }
export async function renombrarCategoria(id, nombre) { return (await api.put(`/categorias/${id}`, { nombre: nombre.trim() })).data }
export async function eliminarCategoria(id) { await api.delete(`/categorias/${id}`) }

export async function listarCriticos(umbral = 10, signal) { return (await api.get('/productos/criticos', { params: { umbral }, signal })).data }

export async function obtenerPerfil() { return usuarioRespuesta((await api.get('/perfil')).data) }
export async function actualizarPerfil(datos) { return usuarioRespuesta((await api.patch('/perfil', perfilEntrada(datos))).data) }

// DTO de entrada del perfil: solo los campos permitidos, sin rol ni correo.
export function perfilEntrada({ nombre, apellidos, direccion, zonaId }) {
  return {
    nombre: nombre.trim(), apellidos: apellidos.trim(),
    ...(direccion !== undefined && { direccion: direccion.trim() }),
    ...(zonaId !== undefined && { zonaId: zonaId || null }),
  }
}

export async function historialDeUsuario(id, signal) {
  const { data } = await api.get(`/usuarios/${id}/pedidos`, { signal })
  return { usuario: data.usuario, pedidos: data.pedidos.map(pedidoRespuesta) }
}

export async function obtenerComprobante(id, signal) { return (await api.get(`/pedidos/${id}/comprobante`, { signal })).data }
export async function obtenerSeguimiento(id, signal) { return (await api.get(`/pedidos/${id}/seguimiento`, { signal })).data }
export async function informarUbicacion(id, punto) { return (await api.put(`/pedidos/${id}/ubicacion`, { lat: punto.lat, lng: punto.lng })).data }

export async function reporteDistribucion(periodo, signal) { return (await api.get('/reportes/distribucion', { params: limpiarPeriodo(periodo), signal })).data }
export async function registroCobros(periodo, signal) { return (await api.get('/reportes/cobros', { params: limpiarPeriodo(periodo), signal })).data }

function limpiarPeriodo({ desde, hasta } = {}) {
  return { ...(desde && { desde }), ...(hasta && { hasta }) }
}
