// Un período válido tiene ambas fechas y la inicial no es posterior a la final.
export function validarPeriodo({ desde, hasta }) {
  if (!desde || !hasta) return 'Indica ambas fechas.'
  if (desde > hasta) return 'La fecha inicial no puede ser posterior a la final.'
  return ''
}
