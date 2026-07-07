import { useState, useRef } from 'react'
import { findMatches, loadModel, isModelReady } from '../utils/noseRecognition'

function Escanear({ mascotas }) {
  const [foto, setFoto] = useState('')
  const [cargando, setCargando] = useState(false)
  const [buscando, setBuscando] = useState(false)
  const [resultados, setResultados] = useState([])
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  async function manejarFoto(e) {
    const archivo = e.target.files[0]
    if (!archivo) return

    const reader = new FileReader()
    reader.onloadend = async () => {
      const imgSrc = reader.result
      setFoto(imgSrc)
      setResultados([])
      setError('')
      setBuscando(true)

      try {
        if (!isModelReady()) {
          setCargando(true)
          await loadModel()
          setCargando(false)
        }

        const mascotasConFeatures = mascotas.filter(
          m => m.noseFeatures && m.noseFeatures.length > 0
        )

        if (mascotasConFeatures.length === 0) {
          setError('No hay mascotas registradas con patron visual todavia')
          setBuscando(false)
          return
        }

        const matches = await findMatches(imgSrc, mascotasConFeatures)
        setResultados(matches)

        if (matches.length === 0) {
          setError('No se encontraron coincidencias')
        }
      } catch (err) {
        console.error('Error escaneando:', err)
        setError('Error al procesar la imagen')
      }
      setBuscando(false)
    }
    reader.readAsDataURL(archivo)
  }

  function limpiar() {
    setFoto('')
    setResultados([])
    setError('')
    setBuscando(false)
    setCargando(false)
  }

  const mascotasConFeatures = mascotas.filter(
    m => m.noseFeatures && m.noseFeatures.length > 0
  )

  return (
    <div className="page">
      <div className="page-header">
        <h1>Identificar Mascota</h1>
        <p>Toma una foto y la IA buscara coincidencias con mascotas perdidas</p>
      </div>

      {/* Info */}
      {!foto && (
        <div className="scanner-info">
          <div className="scanner-info-icon">📸</div>
          <h3>Identificacion por foto</h3>
          <p>
            Toma una foto clara de la mascota. La IA analizara el color,
            forma y apariencia visual para buscar coincidencias con
            {mascotasConFeatures.length} mascota{mascotasConFeatures.length !== 1 ? 's' : ''} registrada{mascotasConFeatures.length !== 1 ? 's' : ''}.
          </p>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => inputRef.current?.click()}
          >
            📷 Tomar foto
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={manejarFoto}
        style={{ display: 'none' }}
      />

      {/* Cargando modelo */}
      {cargando && (
        <div className="scanner-loading">
          <div className="scanner-spinner"></div>
          <h3>Cargando IA...</h3>
          <p>Descargando el modelo de reconocimiento (primera vez puede demorar)</p>
          <div className="scanner-progress">
            <div className="scanner-progress-bar"></div>
          </div>
        </div>
      )}

      {/* Buscando */}
      {buscando && !cargando && (
        <div className="scanner-loading">
          <div className="scanner-spinner"></div>
          <h3>Analizando imagen...</h3>
          <p>Comparando con mascotas registradas</p>
          <div className="scanner-progress">
            <div className="scanner-progress-bar"></div>
          </div>
        </div>
      )}

      {/* Foto escaneada */}
      {foto && !buscando && (
        <div className="scanner-card">
          <div className="scanner-preview">
            <img src={foto} alt="Mascota escaneada" className="scanner-img" />
          </div>
          <div className="scanner-actions">
            <button
              className="btn btn-primary"
              onClick={() => inputRef.current?.click()}
            >
              📷 Escanear otra
            </button>
            <button className="btn btn-glass" onClick={limpiar}>
              Limpiar
            </button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && !buscando && (
        <div className="scanner-error">{error}</div>
      )}

      {/* Resultados */}
      {resultados.length > 0 && (
        <div className="scan-results">
          <h2>{resultados.length} coincidencia{resultados.length !== 1 ? 's' : ''}</h2>
          <div className="scan-results-grid">
            {resultados.map(r => (
              <div key={r.id} className="scan-result-card">
                <div className="scan-result-header">
                  {r.foto ? (
                    <img src={r.foto} alt={r.nombre} className="scan-result-foto" />
                  ) : (
                    <div className="scan-result-emoji">
                      {r.especie === 'Perro' ? '🐕' : r.especie === 'Gato' ? '🐈' : '🐾'}
                    </div>
                  )}
                  <div className="scan-result-info">
                    <h3>{r.nombre}</h3>
                    <p>{r.especie} {r.raza ? `· ${r.raza}` : ''}</p>
                    {r.colorDetectado && (
                      <p className="scan-color-info">Color detectado: {r.colorDetectado}</p>
                    )}
                  </div>
                  <div className={`scan-match-badge ${r.porcentaje >= 70 ? 'high' : r.porcentaje >= 40 ? 'medium' : 'low'}`}>
                    {r.porcentaje}%
                  </div>
                </div>

                <div className="scan-compare">
                  <div className="scan-compare-item">
                    <span className="scan-compare-label">Escaneada</span>
                    {foto ? (
                      <img src={foto} alt="Escaneada" className="scan-compare-img" />
                    ) : (
                      <div className="scan-compare-placeholder">Sin foto</div>
                    )}
                  </div>
                  <div className="scan-compare-divider">→</div>
                  <div className="scan-compare-item">
                    <span className="scan-compare-label">Registrada</span>
                    {r.foto ? (
                      <img src={r.foto} alt={r.nombre} className="scan-compare-img" />
                    ) : (
                      <div className="scan-compare-placeholder">Sin foto</div>
                    )}
                  </div>
                </div>

                <div className="scan-match-bar">
                  <div
                    className={`scan-match-fill ${r.porcentaje >= 70 ? 'high' : r.porcentaje >= 40 ? 'medium' : 'low'}`}
                    style={{ width: `${r.porcentaje}%` }}
                  />
                </div>

                <div className={`scan-status ${r.perdida ? 'perdida' : 'segura'}`}>
                  {r.perdida ? '🚨 PERDIDA' : '✅ Segura'}
                </div>

                {r.caracteristicas && (
                  <div className="scan-caracteristicas">
                    📝 {r.caracteristicas}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Escanear