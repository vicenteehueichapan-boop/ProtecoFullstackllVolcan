export function validarNombreCategoria(nombre, existentes = [], idActual = null) {
  const limpio = nombre.trim()
  if (limpio.length < 3) return 'El nombre debe tener al menos 3 caracteres.'
  if (limpio.length > 60) return 'Máximo 60 caracteres.'
  if (existentes.some((c) => c.id !== idActual && c.nombre.toLowerCase() === limpio.toLowerCase())) return 'Ya existe una categoría con ese nombre.'
  return ''
}
