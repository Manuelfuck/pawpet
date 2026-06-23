import { useState, useRef } from 'react'
import { extractFeatures, isModelReady, loadModel } from '../utils/noseRecognition'

function RegistrarMascota({ onRegistrar, showToast }) {
  const [nombre, setNombre] = useState('')
  const [especie, setEspecie] = useState('Perro')
  const [raza, setRaza] = useState('')
  const [edad, setEdad] = useState('')
  const [sexo, setSexo] = useState('Macho')
  const [foto, setFoto] = useState('')
  const [fotosExtra, setFotosExtra] = useState([])
  const [caracteristicas, setCaracteristicas] = useState('')
  const [fotoNariz, setFotoNariz] = useState('')
  const [noseFeatures, setNoseFeatures] = useState(null)
  const [extrayendo, setExtrayendo] = useState(false)
  const [narizError, setNarizError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [errors, setErrors] = useState({})
  const narizRef = useRef(null)
  const fotosExtraRef = useRef(null)

  function manejarFoto(e) {
    const archivo = e.target.files[0]
    if (archivo) {
      const reader = new FileReader()
      reader.onloadend = () => setFoto(reader.result)
      reader.readAsDataURL(archivo)
    }
  }

  function manejarFotosExtra(e) {
    const archivos = Array.from(e.target.files)
    if (archivos.length === 0) return

    const maximo = 3
    const disponibles = maximo - fotosExtra.length
    if (disponibles <= 0) {
      showToast('Maximo 3 fotos extra', 'error')
      return
    }

    const archivosValidos = archivos.slice(0, disponibles)

    archivosValidos.forEach(archivo => {
      const reader = new FileReader()
      reader.onloadend = () => {
        setFotosExtra(prev => {
          if (prev.length >= maximo) return prev
          return [...prev, reader.result]
        })
      }
      reader.readAsDataURL(archivo)
    })

    e.target.value = ''
  }

  function eliminarFotoExtra(index) {
    setFotosExtra(prev => prev.filter((_, i) => i !== index))
  }

  async function manejarFotoNariz(e) {
    const archivo = e.target.files[0]
    if (!archivo) return

    const reader = new FileReader()
    reader.onloadend = async () => {
      const imgSrc = reader.result
      setFotoNariz(imgSrc)
      setNoseFeatures(null)
      setNarizError('')
      setExtrayendo(true)

      try {
        if (!isModelReady()) {
          await loadModel()
        }
        const features = await extractFeatures(imgSrc)
        if (features && features.length > 0) {
          setNoseFeatures(features)
        } else {
          setNarizError('No se pudo extraer el patron')
        }
      } catch (err) {
        console.error('Error nariz:', err)
        setNarizError('Error al procesar la imagen')
      }
      setExtrayendo(false)
    }
    reader.readAsDataURL(archivo)
  }

  function limpiarNariz() {
    setFotoNariz('')
    setNoseFeatures(null)
    setNarizError('')
    setExtrayendo(false)
  }

  function validar() {
    const errs = {}
    if (!nombre.trim()) errs.nombre = 'El nombre es obligatorio'
    if (!especie) errs.especie = 'Selecciona una especie'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function redimensionarImagen(src, maxTamano) {
    return new Promise((resolve) => {
      if (!src) {
        resolve('')
        return
      }
      const img = new Image()
      img.onload = () => {
        let { width, height } = img
        if (width > maxTamano || height > maxTamano) {
          if (width > height) {
            height = Math.round(height * maxTamano / width)
            width = maxTamano
          } else {
            width = Math.round(width * maxTamano / height)
            height = maxTamano
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.6))
      }
      img.onerror = () => resolve('')
      img.src = src
    })
  }

  async function guardarMascota() {
    if (!validar()) return
    if (guardando) return
    setGuardando(true)

    const [fotoReducida, ...fotosExtraReducidas] = await Promise.all([
      redimensionarImagen(foto, 400),
      ...fotosExtra.map(f => redimensionarImagen(f, 400))
    ])

    const nueva = {
      nombre: nombre.trim(),
      especie,
      raza: raza.trim(),
      color: '',
      edad,
      sexo,
      foto: fotoReducida || null,
      fotosExtra: fotosExtraReducidas.filter(Boolean),
      caracteristicas: caracteristicas.trim(),
      noseFeatures: noseFeatures || []
    }

    const exito = await onRegistrar(nueva)
    setGuardando(false)

    if (exito) {
      setNombre('')
      setEspecie('Perro')
      setRaza('')
      setEdad('')
      setSexo('Macho')
      setFoto('')
      setFotosExtra([])
      setCaracteristicas('')
      setFotoNariz('')
      setNoseFeatures(null)
      setNarizError('')
      setErrors({})
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Registrar Mascota</h1>
        <p>Guarda la informacion de tu mascota</p>
      </div>

      <div className="form-card">
        {/* Foto principal */}
        <div className="photo-upload">
          <label htmlFor="foto-input" className="photo-preview">
            {foto ? (
              <img src={foto} alt="Preview" />
            ) : (
              <span className="photo-placeholder">📷</span>
            )}
          </label>
          <input
            id="foto-input"
            type="file"
            accept="image/*"
            onChange={manejarFoto}
            style={{ display: 'none' }}
          />
          <label htmlFor="foto-input" className="photo-upload-label">
            {foto ? 'Cambiar foto principal' : 'Foto principal de tu mascota'}
          </label>
        </div>

        {/* Fotos extra */}
        <div className="fotos-extra-section">
          <label className="form-label">Fotos adicionales (maximo 3)</label>
          <p className="fotos-extra-desc">Mas fotos ayudan a identificar mejor a tu mascota</p>
          <div className="fotos-extra-grid">
            {fotosExtra.map((fotoX, i) => (
              <div key={i} className="foto-extra-item">
                <img src={fotoX} alt={`Extra ${i + 1}`} />
                <button
                  type="button"
                  className="foto-extra-remove"
                  onClick={() => eliminarFotoExtra(i)}
                >
                  ✕
                </button>
              </div>
            ))}
            {fotosExtra.length < 3 && (
              <div
                className="foto-extra-add"
                onClick={() => fotosExtraRef.current?.click()}
              >
                <span>+</span>
                <small>Agregar</small>
              </div>
            )}
          </div>
          <input
            ref={fotosExtraRef}
            type="file"
            accept="image/*"
            multiple
            onChange={manejarFotosExtra}
            style={{ display: 'none' }}
          />
        </div>

        {/* Nombre */}
        <div className="form-group">
          <label className="form-label">Nombre *</label>
          <input
            className="form-input"
            type="text"
            placeholder="Ej: Luna, Max, Michi..."
            value={nombre}
            onChange={e => setNombre(e.target.value)}
          />
          {errors.nombre && <p className="form-error">{errors.nombre}</p>}
        </div>

        {/* Especie + Sexo */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Especie *</label>
            <select
              className="form-select"
              value={especie}
              onChange={e => setEspecie(e.target.value)}
            >
              <option value="Perro">🐕 Perro</option>
              <option value="Gato">🐈 Gato</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Sexo</label>
            <select
              className="form-select"
              value={sexo}
              onChange={e => setSexo(e.target.value)}
            >
              <option value="Macho">Macho</option>
              <option value="Hembra">Hembra</option>
            </select>
          </div>
        </div>

        {/* Raza + Edad */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Raza</label>
            <input
              className="form-input"
              type="text"
              placeholder="Ej: Labrador, Siames..."
              value={raza}
              onChange={e => setRaza(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Edad</label>
            <input
              className="form-input"
              type="text"
              placeholder="Ej: 3 anos"
              value={edad}
              onChange={e => setEdad(e.target.value)}
            />
          </div>
        </div>

        {/* Caracteristicas */}
        <div className="form-group">
          <label className="form-label">Caracteristicas</label>
          <textarea
            className="form-input form-textarea"
            placeholder="Ej: Tiene una mancha blanca en el pecho, cojea de la pata trasera izquierda, tiene un lunar en la nariz, es muy nervioso con extraños..."
            value={caracteristicas}
            onChange={e => setCaracteristicas(e.target.value)}
            rows={3}
          />
        </div>

        {/* Nariz IA */}
        <div className="nose-section">
          <div className="nose-section-header">
            <label className="form-label" style={{ margin: 0 }}>
              Huella nasal (opcional)
            </label>
            <span className="nose-badge">IA</span>
          </div>
          <p className="nose-desc">
            Foto close-up de la nariz para identificacion con inteligencia artificial.
          </p>

          <div className="nose-upload-area">
            <div
              className="nose-preview"
              onClick={() => narizRef.current?.click()}
            >
              {fotoNariz ? (
                <img src={fotoNariz} alt="Nariz" />
              ) : (
                <span className="nose-placeholder">👃</span>
              )}
            </div>

            <input
              ref={narizRef}
              type="file"
              accept="image/*"
              onChange={manejarFotoNariz}
              style={{ display: 'none' }}
            />

            <div className="nose-status">
              {!fotoNariz && (
                <span className="nose-status-text">Sin foto de nariz</span>
              )}
              {fotoNariz && extrayendo && (
                <span className="nose-status-text extracting">
                  <span className="spinner" style={{
                    width: 12, height: 12,
                    borderTopColor: 'var(--primary)'
                  }}></span>
                  Extrayendo patron...
                </span>
              )}
              {fotoNariz && !extrayendo && noseFeatures && (
                <span className="nose-status-text ready">
                  Patron extraido ✓
                </span>
              )}
              {fotoNariz && !extrayendo && narizError && (
                <span className="nose-status-text error">{narizError}</span>
              )}
              {fotoNariz && (
                <button
                  className="btn btn-glass btn-sm"
                  style={{ marginTop: 8 }}
                  onClick={limpiarNariz}
                >
                  Quitar foto
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Boton guardar */}
        <button
          className="btn btn-primary btn-block btn-lg"
          onClick={guardarMascota}
          disabled={guardando}
        >
          {guardando ? 'Guardando...' : 'Guardar Mascota'}
        </button>
      </div>
    </div>
  )
}

export default RegistrarMascota