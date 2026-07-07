import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix iconos de Leaflet
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const iconoPerdida = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

const iconoAvistamiento = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

function CentrarMapa({ center }) {
  const map = useMap()
  useEffect(() => {
    if (center) {
      map.setView(center, 13)
    }
  }, [center, map])
  return null
}

function MapaAvistamientos({ mascotas }) {
  const [centro, setCentro] = useState([-33.4489, -70.6693])
  const [cargando, setCargando] = useState(true)
  const [filtro, setFiltro] = useState('todos')

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCentro([pos.coords.latitude, pos.coords.longitude])
          setCargando(false)
        },
        () => setCargando(false),
        { timeout: 5000 }
      )
    } else {
      setCargando(false)
    }
  }, [])

  // Filtrar mascotas perdidas que tengan coordenadas validas
  const mascotasPerdidas = mascotas.filter(m => {
    const info = m.perdidaInfo
    return m.perdida && info && info.lat && info.lng && info.lat !== 0 && info.lng !== 0
  })

  // Recolectar avistamientos
  const todosAvistamientos = []
  mascotas.forEach(m => {
    if (m.avistamientos && m.avistamientos.length > 0) {
      m.avistamientos.forEach(av => {
        if (av.lat && av.lng && av.lat !== 0 && av.lng !== 0) {
          todosAvistamientos.push({
            ...av,
            nombreMascota: m.nombre,
            especie: m.especie,
            foto: m.foto
          })
        }
      })
    }
  })

  const mostrarPerdidas = filtro === 'todos' || filtro === 'perdidas'
  const mostrarAvistamientos = filtro === 'todos' || filtro === 'avistamientos'

  const emojiMap = { Perro: '🐶', Gato: '🐱' }

  return (
    <div className="page">
      <div className="page-header">
        <h1>🗺️ Mapa de Mascotas</h1>
        <p>Visualiza mascotas perdidas y avistamientos reportados</p>
      </div>

      <div className="map-controls">
        <div className="filter-tabs">
          <button
            className={`filter-tab ${filtro === 'todos' ? 'active' : ''}`}
            onClick={() => setFiltro('todos')}
          >
            🗺️ Todos ({mascotasPerdidas.length + todosAvistamientos.length})
          </button>
          <button
            className={`filter-tab ${filtro === 'perdidas' ? 'active' : ''}`}
            onClick={() => setFiltro('perdidas')}
          >
            🚨 Perdidas ({mascotasPerdidas.length})
          </button>
          <button
            className={`filter-tab ${filtro === 'avistamientos' ? 'active' : ''}`}
            onClick={() => setFiltro('avistamientos')}
          >
            👁️ Avistamientos ({todosAvistamientos.length})
          </button>
        </div>
      </div>

      {mascotasPerdidas.length === 0 && todosAvistamientos.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🗺️</div>
          <h3>Sin datos en el mapa</h3>
          <p>Reporta mascotas perdidas o avistamientos para verlos aquí.</p>
        </div>
      ) : (
        <div className="map-wrapper">
          <MapContainer
            center={centro}
            zoom={13}
            className="mapa"
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <CentrarMapa center={centro} />

            {/* Marcadores de mascotas perdidas */}
            {mostrarPerdidas && mascotasPerdidas.map((mascota) => {
              const info = mascota.perdidaInfo
              return (
                <Marker
                  key={`perdida-${mascota.id}`}
                  position={[info.lat, info.lng]}
                  icon={iconoPerdida}
                >
                  <Popup>
                    <div className="map-popup">
                      <div className="map-popup-header perdida">
                        🚨 PERDIDA
                      </div>
                      <div className="map-popup-body">
                        {mascota.foto ? (
                          <img src={mascota.foto} alt={mascota.nombre} className="map-popup-foto" />
                        ) : (
                          <div className="map-popup-emoji">{emojiMap[mascota.especie] || '🐾'}</div>
                        )}
                        <div>
                          <strong>{mascota.nombre}</strong>
                          <div className="map-popup-meta">
                            {[mascota.especie, mascota.raza].filter(Boolean).join(' • ')}
                          </div>
                          {info.direccion && (
                            <div className="map-popup-addr">
                              📍 {info.direccion}
                            </div>
                          )}
                          {info.fecha && (
                            <div className="map-popup-fecha">
                              {tiempoTranscurrido(info.fecha)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              )
            })}

            {/* Marcadores de avistamientos */}
            {mostrarAvistamientos && todosAvistamientos.map((av) => (
              <Marker
                key={`av-${av.id}`}
                position={[av.lat, av.lng]}
                icon={iconoAvistamiento}
              >
                <Popup>
                  <div className="map-popup">
                    <div className="map-popup-header avistamiento">
                      👁️ AVISTAMIENTO
                    </div>
                    <div className="map-popup-body">
                      <div>
                        <strong>{av.nombreMascota}</strong>
                        <div className="map-popup-meta">
                          {av.especie && `${av.especie} • `}
                          {new Date(av.fecha).toLocaleDateString('es-ES', {
                            day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                          })}
                        </div>
                        {av.direccion && (
                          <div className="map-popup-addr">📍 {av.direccion}</div>
                        )}
                        {av.notas && (
                          <div className="map-popup-notas">"{av.notas}"</div>
                        )}
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          <div className="map-leyenda">
            <div className="leyenda-item">
              <span className="leyenda-dot rojo"></span>
              Mascota perdida
            </div>
            <div className="leyenda-item">
              <span className="leyenda-dot azul"></span>
              Avistamiento
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function tiempoTranscurrido(fecha) {
  const diff = Date.now() - new Date(fecha).getTime()
  const minutos = Math.floor(diff / 60000)
  const horas = Math.floor(diff / 3600000)
  const dias = Math.floor(diff / 86400000)
  if (minutos < 1) return 'Hace un momento'
  if (minutos < 60) return `Hace ${minutos} min`
  if (horas < 24) return `Hace ${horas}h`
  return `Hace ${dias} día${dias > 1 ? 's' : ''}`
}

export default MapaAvistamientos