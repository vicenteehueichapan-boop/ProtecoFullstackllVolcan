// Validación del formulario (el servidor vuelve a validar con Zod).
export function validarPerfil({ nombre, apellidos, direccion }, esCliente) {
  const errores = {}
  if (nombre.trim().length < 2) errores.nombre = 'Ingresa tu nombre (mínimo 2 caracteres).'
  if (apellidos.trim().length < 2) errores.apellidos = 'Ingresa tus apellidos (mínimo 2 caracteres).'
  if (esCliente && direccion.trim().length > 200) errores.direccion = 'La dirección admite hasta 200 caracteres.'
  return errores
}
