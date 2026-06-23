import { useState } from 'react'

function MascotasPerdidas({ mascotas, onAvistamiento, onEncontrada, user, showToast }) {
  const [avistamientoActivo, setAvistamientoActivo] = useState(null)
  const [notaAvistamiento, setNotaAvistamiento] = useState('')
  const [cargandoAviso, setCargandoAviso] = useState(false)
  const [fotoActiva, setFotoActiva] = useState({})

  function handleAvistamiento(mascotaId) {
    setCargandoAviso(true)
    if (!navigator.geolocation) {
      showToast('Geolocalización no disponible', 'error')
      setCargandoAviso(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        let direccion = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=es`
          )
          const data = await res.json()
          direccion = data.display_name || direccion
        } catch {
          /* usar coordenadas */
        }
        onAvistamiento(mascotaId, {
          lat: latitude,
          lng: longitude,
          direccion,
          fecha: new Date().toISOString(),
          notas: notaAvistamiento
        })
        setAvistamientoActivo(null)
        setNotaAvistamiento('')
        setCargandoAviso(false)
      },
      () => {
        showToast('No se pudo obtener la ubicación', 'error')
        setCargandoAviso(false)
      },
      { enableHighAccuracy: true }
    )
  }

  function compartirAlerta(mascota) {
    const url = window.location.origin
    let texto = `🚨 MASCOTA PERDIDA 🚨\n\n`
    texto += `🐾 ${mascota.nombre}\n`
    if (mascota.especie) texto += `${mascota.especie}\n`
    if (mascota.raza) texto += `Raza: ${mascota.raza}\n`
    if (mascota.edad) texto += `Edad: ${mascota.edad}\n`
    if (mascota.caracteristicas) texto += `📝 ${mascota.caracteristicas}\n`
    if (mascota.perdidaInfo && mascota.perdidaInfo.direccion) {
      texto += `\n📍 ${mascota.perdidaInfo.direccion}\n`
      if (mascota.perdidaInfo.lat && mascota.perdidaInfo.lng) {
        texto += `🗺️ https://www.google.com/maps?q=${mascota.perdidaInfo.lat},${mascota.perdidaInfo.lng}\n`
      }
    }
    texto += `\n¡Comparte esta alerta! 🙏`
    texto += `\n${url}/perdidas`
    if (navigator.share) {
      navigator.share({ title: `🚨 ${mascota.nombre}`, text: texto }).catch(() => {})
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(texto)
      showToast('Link copiado', 'success')
    }
  }

  function cambiarFoto(mascotaId, index) {
    setFotoActiva(prev => ({ ...prev, [mascotaId]: index }))
  }

  const emojiMap = { Perro: '🐶', Gato: '🐱' }

  return (
    <div className="page">
      <div className="page-header">
        <h1>🚨 Mascotas Perdidas</h1>
        <p>Ayuda a la comunidad a encontrar a estas mascotas</p>
      </div>

      {mascotas.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🎉</div>
          <h3>No hay mascotas perdidas</h3>
          <p>¡Todas las mascotas están seguras!</p>
        </div>
      ) : (
        <div className="lost-pets-grid">
          {mascotas.map((mascota, index) => {
            const info = mascota.perdidaInfo || {}
            const esDueno = user && mascota.user_id === user.id
            const todasLasFotos = [mascota.foto, ...(mascota.fotosExtra || [])].filter(Boolean)
            const fotoActual = fotoActiva[mascota.id] || 0

            return (
              <div key={mascota.id} className="lost-pet-card animate-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="lost-pet-header">
                  <div className="lost-pet-badge">PERDIDA</div>
                  <div className="lost-pet-tiempo">
                    {info.fecha && tiempoTranscurrido(info.fecha)}
                  </div>
                </div>

                <div className="lost-pet-content">
                  <div className="lost-pet-fotos-container">
                    {todasLasFotos.length > 0 ? (
                      <img
                        src={todasLasFotos[fotoActual]}
                        alt={mascota.nombre}
                        className="lost-pet-foto"
                      />
                    ) : (
                      <div className="lost-pet-foto-placeholder">
                        {emojiMap[mascota.especie] || '🐾'}
                      </div>
                    )}
                    {todasLasFotos.length > 1 && (
                      <div className="lost-pet-fotos-extra">
                        {todasLasFotos.map((f, i) => (
                          <img
                            key={i}
                            src={f}
                            alt={`${mascota.nombre} ${i + 1}`}
                            className={`lost-pet-foto-mini ${i === fotoActual ? 'active' : ''}`}
                            onClick={() => cambiarFoto(mascota.id, i)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="lost-pet-info">
                    <h3>{mascota.nombre}</h3>
                    <div className="lost-pet-meta">
                      {[mascota.especie, mascota.raza, mascota.edad].filter(Boolean).join(' • ')}
                    </div>
                    {mascota.caracteristicas && (
                      <div className="lost-pet-caracteristicas">
                        📝 {mascota.caracteristicas}
                      </div>
                    )}
                  </div>
                </div>

                {info.direccion && (
                  <div className="lost-pet-ubicacion">
                    <span>📍</span>
                    <span className="lost-pet-direccion">{info.direccion}</span>
                    {info.lat && info.lng && (
                      <a
                        href={`https://www.google.com/maps?q=${info.lat},${info.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-glass btn-sm"
                      >
                        Ver mapa
                      </a>
                    )}
                  </div>
                )}

                {info.notas && (
                  <div className="lost-pet-notas">📝 {info.notas}</div>
                )}

                {mascota.avistamientos && mascota.avistamientos.length > 0 && (
                  <div className="avistamientos">
                    <h4>👁️ Avistamientos ({mascota.avistamientos.length})</h4>
                    {mascota.avistamientos.map((av) => (
                      <div key={av.id} className="avistamiento-item">
                        <span className="avistamiento-fecha">
                          {new Date(av.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {av.notas && <span className="avistamiento-notas">{av.notas}</span>}
                        <a
                          href={`https://www.google.com/maps?q=${av.lat},${av.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="avistamiento-link"
                        >
                          📍 Ver ubicación
                        </a>
                      </div>
                    ))}
                  </div>
                )}

                {avistamientoActivo === mascota.id ? (
                  <div className="avistamiento-form">
                    <textarea
                      className="form-input form-textarea"
                      placeholder="¿Dónde y cuándo la viste?"
                      value={notaAvistamiento}
                      onChange={e => setNotaAvistamiento(e.target.value)}
                      rows={2}
                    />
                    <div className="avistamiento-form-actions">
                      <button
                        className="btn btn-glass btn-sm"
                        onClick={() => { setAvistamientoActivo(null); setNotaAvistamiento('') }}
                      >
                        Cancelar
                      </button>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleAvistamiento(mascota.id)}
                        disabled={cargandoAviso}
                      >
                        {cargandoAviso ? 'Ubicando...' : '📍 Reportar'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="lost-pet-acciones">
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setAvistamientoActivo(mascota.id)}
                    >
                      👁️ Reportar Avistamiento
                    </button>
                    <button
                      className="btn btn-glass btn-sm"
                      onClick={() => compartirAlerta(mascota)}
                    >
                      📤 Compartir
                    </button>
                    {esDueno && (
                      <button
                        className="btn btn-accent btn-sm"
                        onClick={() => onEncontrada(mascota.id)}
                      >
                        ✅ Encontrada
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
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

export default MascotasPerdidas