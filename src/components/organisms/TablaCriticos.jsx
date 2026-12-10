import { Badge, Table } from 'react-bootstrap'

// Organismo: lista de productos con stock bajo el umbral (datos de la API).
export default function TablaCriticos({ productos }) {
  if (!productos.length) return <p className="text-secondary">No hay productos bajo el umbral. El stock está al día.</p>
  return (
    <Table responsive size="sm">
      <thead><tr><th>Código</th><th>Producto</th><th>Categoría</th><th className="text-end">Stock</th></tr></thead>
      <tbody>{productos.map((p) => (
        <tr key={p.codigo}><td>{p.codigo}</td><td>{p.nombre}</td><td>{p.categoria}</td>
          <td className="text-end"><Badge bg={p.stock === 0 ? 'danger' : 'warning'} text={p.stock === 0 ? undefined : 'dark'}>{p.stock}</Badge></td></tr>))}
      </tbody>
    </Table>
  )
}
