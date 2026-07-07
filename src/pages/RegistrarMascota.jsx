import { useState, useRef, useEffect } from 'react'
import { extractFeatures, isModelReady, loadModel, extraerColorDominante, nombreColor } from '../utils/noseRecognition'

function RegistrarMascota({ onRegistrar, showToast }) {
  const [nombre, setNombre] = useState('')
  const [especie, setEspecie] = useState('Perro')
  const [raza, setRaza] = useState('')
  const [edad, setEdad] = useState('')
  const [sexo, setSexo] = useState('Macho')
  const [foto, setFoto] = useState('')
  const [fotosExtra, setFotosExtra] = useState([])
  const [caracteristicas, setCaracteristicas] = useState('')
  const [noseFeatures, setNoseFeatures] = useState(null)
  const [extrayendo, setExtrayendo] = useState(false)
  const [colorDetectado, setColorDetectado] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [errors, setErrors] = useState({})
  const fotosExtraRef = useRef(null)
  const modeloCargado = useRef(false)

  // Precargar modelo al abrir la pagina
  useEffect(() => {
    async function precargar() {
      try {
        if (!isModelReady()) {
          await loadModel()
        }
        modeloCargado.current = true
      } catch (err) {
        console.log('Modelo se cargara al subir foto')
      }
    }
    precargar()
  }, [])

  function manejarFoto(e) {
    const archivo = e.target.files[0]
    if (archivo) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setFoto(reader.result)
        extraerFeaturesAutomatico(reader.result)
      }
      reader.readAsDataURL(archivo)
    }
  }

  async function extraerFeaturesAutomatico(imgSrc) {
    setExtrayendo(true)
    setNoseFeatures(null)
    setColorDetectado('')

    try {
      if (!isModelReady()) {
        await loadModel()
      }

      const features = await extractFeatures(imgSrc)
      if (features && features.length > 0) {
        setNoseFeatures(features)
      }

      const color = await extraerColorDominante(imgSrc)
      setColorDetectado(nombreColor(color.r, color.g, color.b))
    } catch (err) {
      console.error('Error extrayendo features:', err)
    }
    setExtrayendo(false)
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
      color: colorDetectado || '',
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
      setNoseFeatures(null)
      setColorDetectado('')
      setExtrayendo(false)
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

          {/* Estado de extraccion */}
          {foto && (
            <div className="foto-analisis">
              {extrayendo ? (
                <span className="foto-analisis-text extracting">
                  <span className="spinner" style={{
                    width: 12, height: 12,
                    borderTopColor: 'var(--primary)'
                  }}></span>
                  Analizando imagen con IA...
                </span>
              ) : noseFeatures ? (
                <span className="foto-analisis-text ready">
                  ✅ Patron visual extraido
                  {colorDetectado && ` · Color: ${colorDetectado}`}
                </span>
              ) : (
                <span className="foto-analisis-text">
                  Sube una foto para activar la identificacion
                </span>
              )}
            </div>
          )}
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

        {/* Info IA */}
        <div className="ia-info-section">
          <div className="ia-info-header">
            <span className="ia-badge">IA</span>
            <span className="ia-info-title">Identificacion visual automatica</span>
          </div>
          <p className="ia-info-desc">
            Al subir la foto, la IA extrae el patron visual y color de tu mascota
            automaticamente. Esto permite comparar con mascotas perdidas.
          </p>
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