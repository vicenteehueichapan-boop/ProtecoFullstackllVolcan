import { describe, expect, it } from 'vitest'
import { validarPerfil } from './validarPerfil'
import { validarNombreCategoria } from './validarCategoria'
import { validarPeriodo } from './validarPeriodo'
import { formatearFecha, hoyEnChile } from './formatearFecha'

describe('validaciones de los módulos finales', () => {
  it('perfil: exige nombre y apellidos y limita la dirección del cliente', () => {
    expect(validarPerfil({ nombre: 'Ana', apellidos: 'Pérez', direccion: '' }, true)).toEqual({})
    expect(validarPerfil({ nombre: ' ', apellidos: 'P', direccion: 'x'.repeat(201) }, true)).toEqual({
      nombre: expect.any(String), apellidos: expect.any(String), direccion: expect.any(String),
    })
    expect(validarPerfil({ nombre: 'Ana', apellidos: 'Pérez', direccion: 'x'.repeat(201) }, false)).toEqual({})
  })
  it('categoría: largo válido y sin repetir nombres (sin distinguir mayúsculas)', () => {
    const existentes = [{ id: 1, nombre: 'Reguladores' }]
    expect(validarNombreCategoria('ab', existentes)).toMatch(/al menos 3/)
    expect(validarNombreCategoria('x'.repeat(61), existentes)).toMatch(/Máximo/)
    expect(validarNombreCategoria('reguladores', existentes)).toMatch(/Ya existe/)
    expect(validarNombreCategoria('Reguladores', existentes, 1)).toBe('')
    expect(validarNombreCategoria('  Repuestos ', existentes)).toBe('')
  })
  it('período: ambas fechas y en orden', () => {
    expect(validarPeriodo({ desde: '', hasta: '2026-12-01' })).toMatch(/ambas/)
    expect(validarPeriodo({ desde: '2026-12-10', hasta: '2026-12-01' })).toMatch(/posterior/)
    expect(validarPeriodo({ desde: '2026-12-01', hasta: '2026-12-10' })).toBe('')
  })
  it('fechas en hora de Chile', () => {
    expect(hoyEnChile(new Date('2026-12-10T02:00:00Z'))).toBe('2026-12-09')
    expect(formatearFecha('2026-12-10T15:30:00Z')).toMatch(/10-12-2026|10\/12\/2026|10-12-26/)
    expect(formatearFecha(null)).toBe('')
  })
})
