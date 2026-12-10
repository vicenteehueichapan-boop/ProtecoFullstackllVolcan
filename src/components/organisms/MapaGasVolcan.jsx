import { useEffect } from 'react'
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

// Organismo de mapa interactivo (Leaflet + OpenStreetMap). Solo dibuja lo que recibe por props:
// no conoce la API. Si recibe alElegir, un clic en el mapa entrega el punto elegido.
function Recentrar({ centro }) {
  const mapa = useMap()
  useEffect(() => { mapa.setView([centro.lat, centro.lng]) }, [mapa, centro.lat, centro.lng])
  return null
}

function ElegirPunto({ alElegir }) {
  useMapEvents({ click: (evento) => alElegir({ lat: Number(evento.latlng.lat.toFixed(6)), lng: Number(evento.latlng.lng.toFixed(6)) }) })
  return null
}

export default function MapaGasVolcan({ centro, zoom = 13, marcadores = [], alElegir, altura = 340, etiqueta }) {
  return (
    <div className="mapa-volcan" role="region" aria-label={etiqueta} style={{ height: altura }}>
      <MapContainer center={[centro.lat, centro.lng]} zoom={zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Recentrar centro={centro} />
        {alElegir && <ElegirPunto alElegir={alElegir} />}
        {marcadores.map((marcador) => (
          <CircleMarker key={marcador.id} center={[marcador.lat, marcador.lng]} radius={marcador.radio ?? 10}
            pathOptions={{ color: marcador.color, fillColor: marcador.color, fillOpacity: 0.75, weight: 2 }}>
            <Tooltip permanent={marcador.permanente}>{marcador.etiqueta}</Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  )
}
