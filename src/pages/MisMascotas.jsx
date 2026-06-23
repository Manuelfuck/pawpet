import { useState } from 'react'
import TarjetaMascota from '../components/TarjetaMascota'
import AlertaPerdidaModal from '../components/AlertaPerdidaModal'

function MisMascotas({ mascotas, onEliminar, onTogglePerdida, showToast }) {
  const [filtro, setFiltro] = useState('todas')
  const [mascotaAlerta, setMascotaAlerta] = useState(null)

  const mascotasFiltradas =
    filtro === 'perdidas'
      ? mascotas.filter(m => m.perdida)
      : filtro === 'seguras'
        ? mascotas.filter(m => !m.perdida)
        : mascotas

  const totalPerdidas = mascotas.filter(m => m.perdida).length
  const totalSeguras = mascotas.filter(m => !m.perdida).length

  function abrirAlerta(id) {
    const mascota = mascotas.find(m => m.id === id)
    if (mascota) {
      setMascotaAlerta(mascota)
    }
  }

  function cerrarAlerta() {
    setMascotaAlerta(null)
  }

  function confirmarPerdida(ubicacion, notas) {
    if (!mascotaAlerta) return
    const info = {
      lat: ubicacion?.lat || 0,
      lng: ubicacion?.lng || 0,
      direccion: ubicacion?.direccion || '',
      notas: notas || '',
      fecha: new Date().toISOString()
    }
    onTogglePerdida(mascotaAlerta.id, info)
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Mis Mascotas</h1>
        <p>Gestiona y monitorea a todas tus mascotas registradas</p>
      </div>

      {mascotas.length > 0 && (
        <div className="filter-bar">
          <div className="filter-tabs">
            <button className={`filter-tab ${filtro === 'todas' ? 'active' : ''}`} onClick={() => setFiltro('todas')}>
              Todas ({mascotas.length})
            </button>
            <button className={`filter-tab ${filtro === 'seguras' ? 'active' : ''}`} onClick={() => setFiltro('seguras')}>
              ✅ Seguras ({totalSeguras})
            </button>
            <button className={`filter-tab ${filtro === 'perdidas' ? 'active' : ''}`} onClick={() => setFiltro('perdidas')}>
              🚨 Perdidas ({totalPerdidas})
            </button>
          </div>
        </div>
      )}

      {mascotas.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🐾</div>
          <h3>No tienes mascotas registradas</h3>
          <p>Registra a tu primera mascota para comenzar a protegerla.</p>
        </div>
      ) : mascotasFiltradas.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">{filtro === 'perdidas' ? '🎉' : '🚨'}</div>
          <h3>{filtro === 'perdidas' ? '¡Ninguna mascota perdida!' : 'Todas están perdidas'}</h3>
          <p>{filtro === 'perdidas' ? 'Todas tus mascotas están seguras.' : 'Revisa la sección de mascotas perdidas.'}</p>
        </div>
      ) : (
        <div className="pets-grid">
          {mascotasFiltradas.map((mascota) => (
            <TarjetaMascota
              key={mascota.id}
              id={mascota.id}
              nombre={mascota.nombre}
              especie={mascota.especie}
              raza={mascota.raza}
              edad={mascota.edad}
              foto={mascota.foto}
              perdida={mascota.perdida}
              onEliminar={onEliminar}
              onTogglePerdida={onTogglePerdida}
              onAbrirAlerta={abrirAlerta}
              showToast={showToast}
            />
          ))}
        </div>
      )}

      {/* Modal de alerta de perdida */}
      {mascotaAlerta && (
        <AlertaPerdidaModal
          mascota={mascotaAlerta}
          onCerrar={cerrarAlerta}
          onConfirmar={confirmarPerdida}
        />
      )}
    </div>
  )
}

export default MisMascotas