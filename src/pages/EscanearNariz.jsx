import { useState, useRef } from 'react'
import { loadModel, findMatches, isModelReady, isModelError } from '../utils/noseRecognition'

function EscanearNariz({ mascotas }) {
  const [foto, setFoto] = useState('')
  const [cargandoModelo, setCargandoModelo] = useState(false)
  const [modeloListo, setModeloListo] = useState(isModelReady())
  const [modeloConError, setModeloConError] = useState(false)
  const [analizando, setAnalizando] = useState(false)
  const [resultados, setResultados] = useState(null)
  const [error, setError] = useState('')
  const fileRef = useRef(null)

  function manejarFoto(e) {
    const archivo = e.target.files[0]
    if (archivo) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setFoto(reader.result)
        setResultados(null)
        setError('')
      }
      reader.readAsDataURL(archivo)
    }
  }

  async function iniciarModelo() {
    setCargandoModelo(true)
    setError('')
    setModeloConError(false)
    try {
      await loadModel()
      setModeloListo(true)
    } catch (err) {
      console.error('Error cargando modelo:', err)
      setError('No se pudo cargar el modelo de IA. Verifica tu conexion e intenta de nuevo.')
      setModeloConError(true)
    }
    setCargandoModelo(false)
  }

  async function analizar() {
    if (!foto) {
      setError('Primero toma una foto de la nariz')
      return
    }

    const mascotasConNariz = mascotas.filter(
      m => m.noseFeatures && m.noseFeatures.length > 0
    )

    if (mascotasConNariz.length === 0) {
      setError('No hay mascotas con nariz registrada. Registra una mascota primero con foto de su nariz.')
      return
    }

    setAnalizando(true)
    setError('')
    setResultados(null)

    try {
      if (!modeloListo) {
        await loadModel()
        setModeloListo(true)
      }
      const matches = await findMatches(foto, mascotas)
      setResultados(matches)
    } catch (err) {
      console.error('Error analizando:', err)
      setError('Error al analizar. Intenta con otra foto mas clara de la nariz.')
    }

    setAnalizando(false)
  }

  const mascotasConNariz = mascotas.filter(
    m => m.noseFeatures && m.noseFeatures.length > 0
  )

  return (
    <div className="page">
      <div className="page-header">
        <h1>Identificar por Nariz</h1>
        <p>Fotografia la nariz de una mascota para buscar coincidencias con IA</p>
      </div>

      {/* Info del modelo */}
      {!modeloListo && !cargandoModelo && !modeloConError && (
        <div className="scanner-info">
          <div className="scanner-info-icon">🤖</div>
          <h3>IA de Reconocimiento</h3>
          <p>Se necesita cargar el modelo de inteligencia artificial la primera vez (~15MB).</p>
          <button className="btn btn-primary" onClick={iniciarModelo}>
            Cargar Modelo de IA
          </button>
        </div>
      )}

      {modeloConError && (
        <div className="scanner-info">
          <div className="scanner-info-icon">⚠️</div>
          <h3>Error al cargar IA</h3>
          <p>No se pudo descargar el modelo. Verifica tu conexion a internet.</p>
          <button className="btn btn-primary" onClick={iniciarModelo}>
            Reintentar
          </button>
        </div>
      )}

      {cargandoModelo && (
        <div className="scanner-loading">
          <div className="scanner-spinner"></div>
          <h3>Cargando modelo de IA...</h3>
          <p>Esto puede tomar unos segundos la primera vez</p>
          <div className="scanner-progress">
            <div className="scanner-progress-bar"></div>
          </div>
        </div>
      )}

      {/* Scanner */}
      <div className="scanner-card">
        <div
          className="scanner-preview"
          onClick={() => fileRef.current?.click()}
        >
          {foto ? (
            <img src={foto} alt="Nariz" className="scanner-img" />
          ) : (
            <div className="scanner-placeholder">
              <div className="scanner-crosshair">
                <div className="crosshair-corner tl"></div>
                <div className="crosshair-corner tr"></div>
                <div className="crosshair-corner bl"></div>
                <div className="crosshair-corner br"></div>
                <div className="crosshair-center">📷</div>
              </div>
              <p>Toca para tomar foto de la nariz</p>
            </div>
          )}
          {analizando && <div className="scan-line"></div>}
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={manejarFoto}
          style={{ display: 'none' }}
        />

        <div className="scanner-actions">
          <button
            className="btn btn-glass"
            onClick={() => fileRef.current?.click()}
          >
            {foto ? 'Nueva foto' : 'Tomar foto'}
          </button>
          <button
            className="btn btn-primary btn-lg"
            onClick={analizar}
            disabled={!foto || analizando || cargandoModelo}
          >
            {analizando ? 'Analizando...' : 'Identificar Mascota'}
          </button>
        </div>

        {error && <div className="scanner-error">{error}</div>}

        <div className="scanner-meta">
          {mascotasConNariz.length} mascota{mascotasConNariz.length !== 1 ? 's' : ''} con nariz registrada
          {modeloListo && <span className="scanner-ready"> • IA lista ✓</span>}
        </div>
      </div>

      {/* Resultados */}
      {resultados && resultados.length > 0 && (
        <div className="scan-results">
          <h2>Coincidencias ({resultados.length})</h2>
          <div className="scan-results-grid">
            {resultados.map((m, i) => (
              <div
                key={m.nombre + i}
                className="scan-result-card animate-in"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="scan-result-header">
                  {m.foto ? (
                    <img src={m.foto} alt={m.nombre} className="scan-result-foto" />
                  ) : (
                    <div className="scan-result-emoji">🐾</div>
                  )}
                  <div className="scan-result-info">
                    <h3>{m.nombre}</h3>
                    <p>{[m.especie, m.raza].filter(Boolean).join(' • ')}</p>
                  </div>
                  <div className={`scan-match-badge ${m.porcentaje >= 60 ? 'high' : m.porcentaje >= 40 ? 'medium' : 'low'}`}>
                    {m.porcentaje}%
                  </div>
                </div>

                <div className="scan-compare">
                  <div className="scan-compare-item">
                    <span className="scan-compare-label">Registrada</span>
                    {m.fotoNariz ? (
                      <img src={m.fotoNariz} alt="Nariz registrada" className="scan-compare-img" />
                    ) : (
                      <div className="scan-compare-placeholder">Sin foto</div>
                    )}
                  </div>
                  <div className="scan-compare-divider">⟷</div>
                  <div className="scan-compare-item">
                    <span className="scan-compare-label">Escaneada</span>
                    <img src={foto} alt="Nariz escaneada" className="scan-compare-img" />
                  </div>
                </div>

                <div className="scan-match-bar">
                  <div
                    className={`scan-match-fill ${m.porcentaje >= 60 ? 'high' : m.porcentaje >= 40 ? 'medium' : 'low'}`}
                    style={{ width: `${m.porcentaje}%` }}
                  />
                </div>

                <div className={`scan-status ${m.perdida ? 'perdida' : 'segura'}`}>
                  {m.perdida ? '🚨 Reportada como perdida' : '✅ Mascota segura'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {resultados && resultados.length === 0 && !error && (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <h3>Sin coincidencias</h3>
          <p>Esta mascota no esta registrada en la base de datos.</p>
        </div>
      )}
    </div>
  )
}

export default EscanearNariz