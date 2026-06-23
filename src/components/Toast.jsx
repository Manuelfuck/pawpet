function Toast({ toasts }) {
  if (!toasts || toasts.length === 0) return null

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.tipo}`}>
          <span className="toast-icon">
            {t.tipo === 'success' ? '✅' : t.tipo === 'error' ? '❌' : 'ℹ️'}
          </span>
          {t.mensaje}
        </div>
      ))}
    </div>
  )
}

export default Toast