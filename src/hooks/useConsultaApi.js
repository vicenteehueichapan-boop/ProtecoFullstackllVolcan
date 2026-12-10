import { useCallback, useEffect, useState } from 'react'

// Ejecuta una consulta a la API y expone carga, datos, error y recargar.
// La consulta recibe un AbortSignal: si la página se desmonta, la solicitud se cancela.
export function useConsultaApi(consulta, dependencias = []) {
  const [estado, setEstado] = useState({ cargando: true, datos: null, error: '' })
  const [version, setVersion] = useState(0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ejecutar = useCallback(consulta, dependencias)
  useEffect(() => {
    const control = new AbortController()
    setEstado((previo) => ({ ...previo, cargando: true, error: '' }))
    ejecutar(control.signal)
      .then((datos) => { if (!control.signal.aborted) setEstado({ cargando: false, datos, error: '' }) })
      .catch((error) => { if (!control.signal.aborted) setEstado({ cargando: false, datos: null, error: error.message }) })
    return () => control.abort()
  }, [ejecutar, version])
  return { ...estado, recargar: () => setVersion((v) => v + 1) }
}
