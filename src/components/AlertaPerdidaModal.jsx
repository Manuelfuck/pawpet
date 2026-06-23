import { useState, useEffect } from 'react'
import { generarAfiche } from '../utils/generarAfiche'

function AlertaPerdidaModal({ mascota, onCerrar, onConfirmar }) {
  const [ubicacion, setUbicacion] = useState(null)
  const [cargandoGeo, setCargandoGeo] = useState(true)
  const [errorGeo, setErrorGeo] = useState('')
  const [direccion, setDireccion] = useState('')
  const [notas, setNotas] = useState('')
  const [reportado, setReportado] = useState(false)
  const [posterUrl, setPosterUrl] = useState(null)
  const [posterBlob, setPosterBlob] = useState(null)
  const [generandoPoster, setGenerandoPoster] = useState(false)
  const [compartido, setCompartido] = useState(false)

  // Geolocalizacion
  useEffect(() => {
    if (!navigator.geolocation) {
      setErrorGeo('Geolocalización no disponible')
      setCargandoGeo(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        setUbicacion({ lat: latitude, lng: longitude })
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=es`
          )
          const data = await res.json()
          setDireccion(data.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`)
        } catch {
          setDireccion(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`)
        }
        setCargandoGeo(false)
      },
      () => {
        setErrorGeo('No se pudo obtener la ubicación')
        setCargandoGeo(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    )
  }, [])

  useEffect(() => {
    function handleKey(e) { if (e.key === 'Escape') onCerrar() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onCerrar])

  // Generar afiche cuando se reporta
  useEffect(() => {
    if (reportado && !posterUrl) {
      setGenerandoPoster(true)
      generarAfiche(mascota, ubicacion, direccion, notas).then(canvas => {
        const url = canvas.toDataURL('image/png')
        setPosterUrl(url)
        canvas.toBlob((blob) => {
          setPosterBlob(blob)
          setGenerandoPoster(false)
        }, 'image/png')
      })
    }
  }, [reportado])

  function generarTexto() {
    let texto = `🚨 MASCOTA PERDIDA 🚨\n\n`
    texto += `🐾 Nombre: ${mascota.nombre}\n`
    if (mascota.especie) texto += `Especie: ${mascota.especie}\n`
    if (mascota.raza) texto += `Raza: ${mascota.raza}\n`
    if (mascota.edad) texto += `Edad: ${mascota.edad} años\n`
    if (ubicacion) {
      texto += `\n📍 Última vez vista: ${direccion}\n`
      texto += `🗺️ https://www.google.com/maps?q=${ubicacion.lat},${ubicacion.lng}\n`
    }
    if (notas) texto += `\n📝 ${notas}\n`
    texto += `\nSi la ves, ¡comparte esta alerta! 🙏`
    return texto
  }

  function handleConfirmar() {
    const ubicacionData = ubicacion ? { ...ubicacion, direccion } : null
    onConfirmar(ubicacionData, notas)
    setReportado(true)
  }

  // === COMPARTIR IMAGEN NATIVO (CELULAR + PC) ===
  async function compartirAficheCompleto() {
    if (!posterBlob) {
      descargarAfiche()
      return
    }

    const file = new File(
      [posterBlob],
      `${mascota.nombre}-perdida.png`,
      { type: 'image/png' }
    )

    // Intentar compartir IMAGEN + TEXTO via Share API nativo
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: `🚨 ${mascota.nombre} - Mascota Perdida`,
          text: generarTexto(),
          files: [file]
        })
        setCompartido(true)
        return
      } catch (err) {
        if (err.name === 'AbortError') return // usuario cancelo
      }
    }

    // Fallback: descargar imagen + copiar texto
    descargarAfiche()
    try {
      await navigator.clipboard.writeText(generarTexto())
    } catch { /* ignore */ }
  }

  // === COMPARTIR A PLATAFORMA ESPECIFICA ===
  async function compartirConImagen(plataforma) {
    if (!posterBlob) {
      compartirTexto(plataforma)
      return
    }

    const file = new File(
      [posterBlob],
      `${mascota.nombre}-perdida.png`,
      { type: 'image/png' }
    )

    // Intentar share nativo con imagen
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: `🚨 ${mascota.nombre} - Mascota Perdida`,
          text: generarTexto(),
          files: [file]
        })
        setCompartido(true)
        return
      } catch (err) {
        if (err.name === 'AbortError') return
      }
    }

    // Fallback: abrir plataforma con texto + descargar imagen
    descargarAfiche()
    compartirTexto(plataforma)
  }

  function compartirTexto(plataforma) {
    const texto = encodeURIComponent(generarTexto())
    const urls = {
      whatsapp: `https://wa.me/?text=${texto}`,
      telegram: `https://t.me/share/url?url=&text=${texto}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?quote=${texto}`,
      twitter: `https://twitter.com/intent/tweet?text=${texto}`
    }
    if (urls[plataforma]) {
      window.open(urls[plataforma], '_blank')
    }
  }

  function descargarAfiche() {
    if (!posterUrl) return
    const link = document.createElement('a')
    link.download = `${mascota.nombre}-perdida.png`
    link.href = posterUrl
    link.click()
  }

  function shareCopiar() {
    navigator.clipboard.writeText(generarTexto()).then(() => {
      setCompartido(true)
    }).catch(() => {})
  }

  const emojiMap = { Perro: '🐶', Gato: '🐱', Ave: '🐦', Reptil: '🦎', Pez: '🐟', Otro: '🐾' }

  // =====================
  // PANTALLA 2: Compartir
  // =====================
  if (reportado) {
    return (
      <div className="modal-overlay" onClick={onCerrar}>
        <div className="modal modal-wide" onClick={e => e.stopPropagation()}>
          <div className="share-screen">
            <div className="share-success-icon">🚨</div>
            <h2>¡{mascota.nombre} reportada!</h2>
            <p>Comparte el afiche con tu comunidad</p>

            {/* Preview del afiche */}
            <div className="poster-preview-container">
              {generandoPoster ? (
                <div className="poster-loading">
                  <div className="spinner"></div>
                  <span>Generando afiche...</span>
                </div>
              ) : posterUrl ? (
                <img src={posterUrl} alt="Afiche mascota perdida" className="poster-preview-img" />
              ) : null}
            </div>

            {/* Boton principal: compartir afiche completo */}
            {posterUrl && (
              <button
                className="btn btn-accent btn-lg btn-block"
                onClick={compartirAficheCompleto}
              >
                {compartido ? '✅ ¡Compartido!' : '📤 Compartir Afiche con Imagen'}
              </button>
            )}

            {/* Compartir por plataforma con imagen */}
            <div className="share-divider">
              <span>O comparte por</span>
            </div>

            <div className="share-buttons">
              <button className="btn share-whatsapp" onClick={() => compartirConImagen('whatsapp')}>
                <span className="share-btn-icon">💬</span> WhatsApp
              </button>
              <button className="btn share-telegram" onClick={() => compartirConImagen('telegram')}>
                <span className="share-btn-icon">✈️</span> Telegram
              </button>
              <button className="btn share-facebook" onClick={() => compartirConImagen('facebook')}>
                <span className="share-btn-icon">📘</span> Facebook
              </button>
              <button className="btn share-twitter" onClick={() => compartirConImagen('twitter')}>
                <span className="share-btn-icon">𝕏</span> Twitter / X
              </button>
            </div>

            <div className="share-divider">
              <span>Otras opciones</span>
            </div>

            <div className="share-buttons-secondary">
              {posterUrl && (
                <button className="btn btn-glass btn-sm" onClick={descargarAfiche}>
                  📥 Descargar imagen
                </button>
              )}
              <button className="btn btn-glass btn-sm" onClick={shareCopiar}>
                📋 Copiar mensaje
              </button>
            </div>

            <button className="btn btn-glass" onClick={onCerrar} style={{ marginTop: '20px' }}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    )
  }

  // =====================
  // PANTALLA 1: Preview
  // =====================
  return (
    <div className="modal-overlay" onClick={onCerrar}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🚨 Reportar Mascota Perdida</h2>
          <button className="modal-close" onClick={onCerrar}>✕</button>
        </div>

        <div className="poster">
          <div className="poster-banner">
            <span>🚨</span> MASCOTA PERDIDA <span>🚨</span>
          </div>
          <div className="poster-body">
            {mascota.foto ? (
              <img src={mascota.foto} alt={mascota.nombre} className="poster-foto" />
            ) : (
              <div className="poster-foto-placeholder">
                {emojiMap[mascota.especie] || '🐾'}
              </div>
            )}
            <h3 className="poster-nombre">{mascota.nombre}</h3>
            <div className="poster-detalles">
              {[mascota.especie, mascota.raza, mascota.edad ? `${mascota.edad} años` : null]
                .filter(Boolean).join(' • ')}
            </div>
            <div className="poster-ubicacion">
              {cargandoGeo ? (
                <div className="ubicacion-status loading">
                  <div className="spinner"></div> Obteniendo ubicación...
                </div>
              ) : ubicacion ? (
                <div className="ubicacion-status ok">
                  <span className="ubicacion-pin">📍</span>
                  <div>
                    <div className="ubicacion-direccion">{direccion}</div>
                    <a
                      href={`https://www.google.com/maps?q=${ubicacion.lat},${ubicacion.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ubicacion-maps"
                    >
                      Ver en Google Maps ↗
                    </a>
                  </div>
                </div>
              ) : (
                <div className="ubicacion-status error">⚠️ {errorGeo}</div>
              )}
            </div>
            <div className="poster-fecha">
              📅 {new Date().toLocaleDateString('es-ES', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
              })}
            </div>
          </div>
        </div>

        <div className="modal-notas">
          <label className="form-label">Información adicional</label>
          <textarea
            className="form-input form-textarea"
            placeholder="Ej: Se escapó del parque, llevaba collar rojo..."
            value={notas}
            onChange={e => setNotas(e.target.value)}
            rows={3}
          />
        </div>

        <div className="modal-actions">
          <button className="btn btn-glass" onClick={onCerrar}>Cancelar</button>
          <button className="btn btn-accent btn-lg" onClick={handleConfirmar}>
            🚨 Reportar Pérdida
          </button>
        </div>
      </div>
    </div>
  )
}

export default AlertaPerdidaModal