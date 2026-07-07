import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabase, subirFoto } from './supabase'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import RegistrarMascota from './pages/RegistrarMascota'
import MisMascotas from './pages/MisMascotas'
import MascotasPerdidas from './pages/MascotasPerdidas'
import MapaAvistamientos from './components/MapaAvistamientos'
import Login from './pages/Login'
import Escanear from './pages/Escanear'
import Toast from './components/Toast'
import './App.css'

function transformMascota(m) {
  return {
    id: m.id,
    user_id: m.user_id,
    nombre: m.nombre,
    especie: m.especie || 'Perro',
    raza: m.raza || '',
    color: m.color || '',
    edad: m.edad || '',
    sexo: m.sexo || 'Macho',
    foto: m.foto_url || null,
    fotosExtra: m.fotos_extra || [],
    caracteristicas: m.caracteristicas || '',
    noseFeatures: m.nose_features || [],
    perdida: m.perdida || false,
    perdidaInfo: m.perdida ? {
      lat: m.perdida_lat,
      lng: m.perdida_lng,
      direccion: m.perdida_direccion || '',
      notas: m.perdida_notas || '',
      fecha: m.perdida_fecha || ''
    } : null,
    avistamientos: (m.avistamientos || []).map(a => ({
      id: a.id,
      lat: a.lat,
      lng: a.lng,
      direccion: a.direccion || '',
      notas: a.notas || '',
      fecha: a.fecha
    }))
  }
}

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mascotas, setMascotas] = useState([])
  const [todasPerdidas, setTodasPerdidas] = useState([])
  const [toasts, setToasts] = useState([])

  function showToast(mensaje, tipo = 'info') {
    const id = Date.now() + Math.random()
    setToasts(prev => [...prev, { id, mensaje, tipo }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3000)
  }

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      await cargarTodasPerdidas()
      if (session?.user) {
        await cargarMascotasUser(session.user.id)
      }
      setLoading(false)
    }
    init()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const newUser = session?.user ?? null
      setUser(newUser)
      if (newUser) {
        await cargarMascotasUser(newUser.id)
      } else {
        setMascotas([])
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function cargarMascotasUser(userId) {
    const { data, error } = await supabase
      .from('mascotas')
      .select('*, avistamientos(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (!error && data) {
      setMascotas(data.map(transformMascota))
    }
  }

  async function cargarMascotas() {
    if (!user) return
    await cargarMascotasUser(user.id)
  }

  async function cargarTodasPerdidas() {
    const { data, error } = await supabase
      .from('mascotas')
      .select('*, avistamientos(*)')
      .eq('perdida', true)
      .order('perdida_fecha', { ascending: false })

    if (!error && data) {
      setTodasPerdidas(data.map(transformMascota))
    }
  }

  async function agregarMascota(mascota) {
    if (!user) {
      showToast('Debes iniciar sesion', 'error')
      return false
    }

    let fotoUrl = ''
    if (mascota.foto) {
      try {
        const res = await fetch(mascota.foto)
        const blob = await res.blob()
        const file = new File([blob], `mascota-${Date.now()}.jpg`, { type: 'image/jpeg' })
        fotoUrl = await subirFoto(file) || ''
      } catch (err) {
        console.error('Error subiendo foto:', err)
      }
    }

    const fotosExtraUrls = []
    if (mascota.fotosExtra && mascota.fotosExtra.length > 0) {
      for (const fotoX of mascota.fotosExtra) {
        try {
          const res = await fetch(fotoX)
          const blob = await res.blob()
          const file = new File([blob], `extra-${Date.now()}-${Math.random()}.jpg`, { type: 'image/jpeg' })
          const url = await subirFoto(file)
          if (url) fotosExtraUrls.push(url)
        } catch (err) {
          console.error('Error subiendo foto extra:', err)
        }
      }
    }

    const { data, error } = await supabase
      .from('mascotas')
      .insert({
        user_id: user.id,
        nombre: mascota.nombre,
        especie: mascota.especie,
        raza: mascota.raza,
        color: mascota.color || '',
        edad: mascota.edad,
        sexo: mascota.sexo || 'Macho',
        foto_url: fotoUrl,
        fotos_extra: fotosExtraUrls,
        caracteristicas: mascota.caracteristicas || '',
        nose_features: mascota.noseFeatures || [],
        perdida: false
      })
      .select()

    if (error) {
      console.error('Error guardando mascota:', error)
      showToast('Error al guardar: ' + error.message, 'error')
      return false
    }

        // Agregar al estado local instantaneamente
    if (data && data.length > 0) {
      const nueva = transformMascota(data[0])
      nueva.avistamientos = []
      setMascotas(prev => [nueva, ...prev])
    }

    // Refrescar perdidas en background
    cargarTodasPerdidas()

    showToast(`${mascota.nombre} registrado`, 'success')
    return true
  
  }

  async function eliminarMascota(id) {
    const { error } = await supabase.from('mascotas').delete().eq('id', id)
    if (!error) {
      await cargarMascotas()
      await cargarTodasPerdidas()
      showToast('Mascota eliminada', 'info')
    }
  }

  async function togglePerdida(id, info) {
    const mascota = mascotas.find(m => m.id === id)
    if (!mascota) return

    if (mascota.perdida) {
      const { error } = await supabase
        .from('mascotas')
        .update({
          perdida: false,
          perdida_lat: null,
          perdida_lng: null,
          perdida_direccion: '',
          perdida_notas: '',
          perdida_fecha: ''
        })
        .eq('id', id)

      if (!error) {
        await supabase.from('avistamientos').delete().eq('mascota_id', id)
        await cargarMascotas()
        await cargarTodasPerdidas()
        showToast(`${mascota.nombre} encontrada`, 'success')
      }
    } else {
      const { error } = await supabase
        .from('mascotas')
        .update({
          perdida: true,
          perdida_lat: info.lat,
          perdida_lng: info.lng,
          perdida_direccion: info.direccion,
          perdida_notas: info.notas,
          perdida_fecha: info.fecha
        })
        .eq('id', id)

      if (!error) {
        await cargarMascotas()
        await cargarTodasPerdidas()
        showToast(`Alerta: ${mascota.nombre} perdida`, 'error')
      }
    }
  }

  async function agregarAvistamiento(mascotaId, avistamiento) {
    const { id, ...data } = avistamiento
    const { error } = await supabase
      .from('avistamientos')
      .insert({ mascota_id: mascotaId, ...data })

    if (!error) {
      await cargarMascotas()
      await cargarTodasPerdidas()
      showToast('Avistamiento reportado', 'success')
    }
  }

  async function marcarEncontrada(mascotaId) {
    const mascota = todasPerdidas.find(m => m.id === mascotaId)
    if (!mascota) return

    if (!user || mascota.user_id !== user.id) {
      showToast('Solo el dueno puede marcar como encontrada', 'error')
      return
    }

    const { error } = await supabase
      .from('mascotas')
      .update({
        perdida: false,
        perdida_lat: null,
        perdida_lng: null,
        perdida_direccion: '',
        perdida_notas: '',
        perdida_fecha: ''
      })
      .eq('id', mascotaId)

    if (!error) {
      await supabase.from('avistamientos').delete().eq('mascota_id', mascotaId)
      await cargarMascotas()
      await cargarTodasPerdidas()
      showToast(`${mascota.nombre} fue encontrada`, 'success')
    }
  }

  async function cerrarSesion() {
    await supabase.auth.signOut()
    setMascotas([])
    showToast('Sesion cerrada', 'info')
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Cargando PawPet...</p>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Navbar user={user} onLogout={cerrarSesion} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login onLogin={setUser} showToast={showToast} />} />
        <Route path="/registrar" element={user ? <RegistrarMascota onRegistrar={agregarMascota} showToast={showToast} /> : <Navigate to="/login" />} />
        <Route path="/mismascotas" element={user ? <MisMascotas mascotas={mascotas} onEliminar={eliminarMascota} onTogglePerdida={togglePerdida} showToast={showToast} /> : <Navigate to="/login" />} />
        <Route path="/perdidas" element={<MascotasPerdidas mascotas={todasPerdidas} onAvistamiento={agregarAvistamiento} onEncontrada={marcarEncontrada} user={user} showToast={showToast} />} />
        <Route path="/mapa" element={<MapaAvistamientos mascotas={todasPerdidas} />} />
        <Route path="/escanear" element={<Escanear mascotas={todasPerdidas} />} />
      </Routes>
      <Toast toasts={toasts} />
    </BrowserRouter>
  )
}

export default App