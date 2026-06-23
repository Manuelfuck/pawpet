import { useState } from 'react'

function TarjetaMascota({
  id,
  nombre,
  especie,
  raza,
  edad,
  foto,
  fotosExtra,
  caracteristicas,
  perdida,
  onEliminar,
  onTogglePerdida,
  onAbrirAlerta,
  showToast
}) {
  const [fotoActiva, setFotoActiva] = useState(0)
  const [mostrarDetalles, setMostrarDetalles] = useState(false)

  const emoji = { Perro: '🐶', Gato: '🐱' }
  const todasLasFotos = [foto, ...(fotosExtra || [])].filter(Boolean)

  function handleEliminar() {
    if (confirm(`Eliminar a ${nombre}?`)) {
      onEliminar(id)
    }
  }

  return (
    <div className={`pet-card ${perdida ? 'is-lost' : ''}`}>
      <div className="pet-card-header">
        <div className="pet-avatar-wrapper">
          {todasLasFotos.length > 0 ? (
            <img src={todasLasFotos[fotoActiva]} alt={nombre} className="pet-avatar" />
          ) : (
            <div className="pet-avatar-placeholder">
              {emoji[especie] || '🐾'}
            </div>
          )}
          {todasLasFotos.length > 1 && (
            <div className="pet-fotos-dots">
              {todasLasFotos.map((_, i) => (
                <span
                  key={i}
                  className={`pet-foto-dot ${i === fotoActiva ? 'active' : ''}`}
                  onClick={(e) => { e.stopPropagation(); setFotoActiva(i) }}
                />
              ))}
            </div>
          )}
        </div>
        <div className="pet-info">
          <h3>{nombre}</h3>
          <span className={`pet-badge ${perdida ? 'lost' : 'safe'}`}>
            {perdida ? '🚨 Perdida' : '✅ Segura'}
          </span>
        </div>
      </div>

      <div className="pet-details">
        <div className="pet-detail">
          Especie
          <strong>{especie || '—'}</strong>
        </div>
        <div className="pet-detail">
          Raza
          <strong>{raza || '—'}</strong>
        </div>
        <div className="pet-detail">
          Edad
          <strong>{edad ? `${edad}` : '—'}</strong>
        </div>
      </div>

      {todasLasFotos.length > 1 && (
        <div className="pet-miniaturas">
          {todasLasFotos.map((f, i) => (
            <img
              key={i}
              src={f}
              alt={`Foto ${i + 1}`}
              className={`pet-miniatura ${i === fotoActiva ? 'active' : ''}`}
              onClick={() => setFotoActiva(i)}
            />
          ))}
        </div>
      )}

      {caracteristicas && (
        <div className="pet-caracteristicas">
          <button
            className="pet-caracteristicas-toggle"
            onClick={() => setMostrarDetalles(!mostrarDetalles)}
          >
            {mostrarDetalles ? '▼' : '▶'} Caracteristicas
          </button>
          {mostrarDetalles && (
            <p className="pet-caracteristicas-text">{caracteristicas}</p>
          )}
        </div>
      )}

      <div className="pet-actions">
        {perdida ? (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => onTogglePerdida(id)}
          >
            ✅ Encontrada
          </button>
        ) : (
          <button
            className="btn btn-warning btn-sm"
            onClick={() => onAbrirAlerta(id)}
          >
            🚨 Reportar Pérdida
          </button>
        )}
        <button
          className="btn btn-danger btn-sm"
          onClick={handleEliminar}
        >
          🗑 Eliminar
        </button>
      </div>
    </div>
  )
}

export default TarjetaMascota