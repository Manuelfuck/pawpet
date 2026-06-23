import { useState } from 'react'
import { supabase } from '../supabase'

function Login({ onLogin, showToast }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      let result
      if (isRegister) {
        result = await supabase.auth.signUp({ email, password })
      } else {
        result = await supabase.auth.signInWithPassword({ email, password })
      }

      if (result.error) {
        setError(result.error.message)
      } else if (result.data.user) {
        onLogin(result.data.user)
        showToast(isRegister ? 'Cuenta creada' : 'Bienvenido', 'success')
      }
    } catch (err) {
      setError('Error de conexion')
    }
    setLoading(false)
  }

  return (
    <div className="page">
      <div className="login-container">
        <div className="login-icon">🐾</div>
        <h1>{isRegister ? 'Crear cuenta' : 'Bienvenido'}</h1>
        <p className="login-subtitle">
          {isRegister
            ? 'Crea tu cuenta para registrar tus mascotas'
            : 'Inicia sesion para continuar'}
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              placeholder="tu@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Contrasena</label>
            <input
              type="password"
              className="form-input"
              placeholder="Minimo 6 caracteres"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          {error && <p className="form-error" style={{ marginBottom: 16 }}>{error}</p>}
          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
            {loading ? 'Cargando...' : isRegister ? 'Registrarse' : 'Entrar'}
          </button>
        </form>
        <div className="login-toggle">
          {isRegister ? 'Ya tienes cuenta?' : 'No tienes cuenta?'}{' '}
          <button onClick={() => { setIsRegister(!isRegister); setError('') }}>
            {isRegister ? 'Iniciar sesion' : 'Registrarse'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Login