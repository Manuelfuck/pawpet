import { Link } from 'react-router-dom'
import { useEffect, useState, useRef } from 'react'

function useVisible(threshold = 0.3) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [threshold])
  return [ref, visible]
}

function generarLuciernagas(cantidad) {
  return Array.from({ length: cantidad }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: 2 + Math.random() * 4,
    duracion: 3 + Math.random() * 5,
    delay: Math.random() * 6,
    driftX: -20 + Math.random() * 40,
    driftY: -30 + Math.random() * -20,
    glow: 8 + Math.random() * 16
  }))
}

const luciernagas = generarLuciernagas(20)

const datosCuriosos = [
  { emoji: '👃', titulo: 'Nariz unica', texto: 'La nariz de un perro es tan unica como la huella digital humana. Ningun patron de nariz se repite entre dos perros diferentes.' },
  { emoji: '👀', titulo: 'Vision felina', texto: 'Los gatos pueden ver con solo una sexta parte de la luz que necesitan los humanos. Sus ojos tienen una capa reflectante llamada tapetum lucidum.' },
  { emoji: '💤', titulo: 'Sueno profundo', texto: 'Los gatos duermen entre 12 y 16 horas al dia. Los gatitos y los gatos mayores pueden dormir hasta 20 horas diarias.' },
  { emoji: '🫀', titulo: 'Latidos acelerados', texto: 'El corazon de un perro late entre 60 y 140 veces por minuto, mientras que el de un cachorro puede llegar a 220 latidos por minuto.' },
  { emoji: '🌡️', titulo: 'Temperatura corporal', texto: 'La temperatura normal de un perro oscila entre 38°C y 39.2°C. Si supera los 40°C es una emergencia veterinaria.' },
  { emoji: '🦷', titulo: 'Dientes de leche', texto: 'Los cachorros tienen 28 dientes de leche que cambian a 42 dientes permanentes alrededor de los 4 meses de edad.' },
  { emoji: '🦴', titulo: 'Fracturas comunes', texto: 'Las razas pequenas como chihuahuas y yorkshire son mas propensas a fracturas. El salto desde el sofa puede ser peligroso para ellos.' },
  { emoji: '🍫', titulo: 'Peligro chocolate', texto: 'El chocolate contiene teobromina, toxica para perros y gatos. Incluso pequenas cantidades pueden causar vomitos y problemas cardiacos.' },
  { emoji: '🧄', titulo: 'Cebolla y ajo', texto: 'La cebolla, el ajo y el puerro son toxicos para perros y gatos. Destruyen los globulos rojos y pueden causar anemia grave.' },
  { emoji: '💐', titulo: 'Lirios peligrosos', texto: 'Los lirios son extremadamente toxicos para los gatos. Incluso beber el agua del florero puede causar insuficiencia renal.' },
  { emoji: '🧠', titulo: 'Memoria olfativa', texto: 'Los perros tienen mas de 300 millones de receptores olfativos. Pueden recordar olores durante anos y detectar enfermedades como cancer y diabetes.' },
  { emoji: '💧', titulo: 'Deshidratacion', texto: 'Un perro puede deshidratarse en pocas horas con calor extremo. Las senas incluyen encias secas, ojos hundidos y letargo.' },
  { emoji: '🐾', titulo: 'Huella digital', texto: 'La huella de la pata de un perro es unica. Cada perro tiene un patron diferente en sus almohadillas, igual que los humanos con sus dedos.' },
  { emoji: '🦻', titulo: 'Oido selectivo', texto: 'Los perros pueden escuchar sonidos a frecuencias de hasta 65,000 Hz, mientras que los humanos solo llegan a 20,000 Hz.' },
  { emoji: '🐈', titulo: 'Ronroneo curativo', texto: 'El ronroneo del gato vibra entre 25 y 150 Hz. Estas frecuencias han demostrado ayudar a la cicatrizacion de huesos y reducir el estres.' },
  { emoji: '🫁', titulo: 'Golpe de calor', texto: 'Los perros no sudan por la piel. Regulan su temperatura jadeando. En verano, el asfalto caliente puede quemar sus almohadillas en segundos.' },
  { emoji: '💊', titulo: 'Ibuprofeno mortal', texto: 'El ibuprofeno y el paracetamol son extremadamente toxicos para perros y gatos. Nunca les des medicamentos humanos sin indicacion veterinaria.' },
  { emoji: '👁️', titulo: 'Tercer parpado', texto: 'Los gatos tienen un tercer parpado llamado membrana nictitante. Protege sus ojos y mantiene la humedad, especialmente al cazar.' },
  { emoji: '🏃', titulo: 'Ejercicio diario', texto: 'Un perro necesita entre 30 minutos y 2 horas de ejercicio diario segun su raza. La falta de ejercicio causa ansiedad y comportamiento destructivo.' },
  { emoji: '🍇', titulo: 'Uvas toxicas', texto: 'Las uvas y las pasas pueden causar insuficiencia renal aguda en perros. Incluso una pequena cantidad puede ser mortal.' },
  { emoji: '🪥', titulo: 'Salud dental', texto: 'El 80% de los perros mayores de 3 anos tiene enfermedad dental. La limpieza regular previene infecciones que pueden afectar corazon e higado.' },
  { emoji: '💉', titulo: 'Vacunas esenciales', texto: 'La vacuna contra el moquillo y la parvovirus son vitales para cachorros. Estas enfermedades tienen alta mortalidad sin vacunacion.' },
  { emoji: '🩺', titulo: 'Senales de dolor', texto: 'Los gatos ocultan el dolor instintivamente. Si tu gato deja de asearse, come menos o se esconde mas de lo normal, puede estar sufriendo.' },
  { emoji: '🌊', titulo: 'Agua fresca siempre', texto: 'Un perro necesita entre 50 y 100 ml de agua por kilo de peso al dia. Siempre debe tener acceso a agua fresca y limpia.' }
]

function Home() {
  const [featuresRef, featuresVisible] = useVisible(0.1)
  const [datoActual, setDatoActual] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setDatoActual(prev => (prev + 1) % datosCuriosos.length)
    }, 7000)
    return () => clearInterval(timer)
  }, [])

  function siguienteDato() {
    setDatoActual(prev => (prev + 1) % datosCuriosos.length)
  }

  const dato = datosCuriosos[datoActual]

  return (
    <>
      <section className="hero">
        <div className="hero-orb-center"></div>

        <div className="fireflies">
          {luciernagas.map(l => (
            <div
              key={l.id}
              className="firefly"
              style={{
                left: `${l.x}%`,
                top: `${l.y}%`,
                width: `${l.size}px`,
                height: `${l.size}px`,
                '--drift-x': `${l.driftX}px`,
                '--drift-y': `${l.driftY}px`,
                '--glow': `${l.glow}px`,
                animationDuration: `${l.duracion}s`,
                animationDelay: `${l.delay}s`
              }}
            />
          ))}
        </div>

        <div className="hero-content">
          <div className="hero-badge animate-fade">
            <span className="badge-dot"></span>
            Protege a tu mejor amigo
          </div>
          <h1 className="animate-in hero-title-shine">
            Tu mascota segura,<br />
            <span className="highlight">siempre cerca de ti</span>
          </h1>
          <p className="hero-subtitle animate-in delay-1">
            Registra a tus mascotas, reporta incidentes al instante
            y mantén a tus peluditos protegidos con PawPet.
          </p>

          <div className="dato-curioso animate-in delay-2" onClick={siguienteDato}>
            <span className="dato-emoji">{dato.emoji}</span>
            <span className="dato-titulo">{dato.titulo}</span>
            <span className="dato-sep">—</span>
            <span className="dato-texto">{dato.texto}</span>
            <div className="dato-dots">
              {datosCuriosos.map((_, i) => (
                <span
                  key={i}
                  className={`dato-dot ${i === datoActual ? 'active' : ''}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section ref={featuresRef} className="features">
        <div className="features-grid features-grid-4">
          {[
            { to: '/registrar', icon: '📝', color: 'green', title: 'Registrar Mascota', desc: 'Guarda foto, datos y toda la información de tus mascotas.' },
            { to: '/mismascotas', icon: '📋', color: 'pink', title: 'Mis Mascotas', desc: 'Revisa y gestiona el perfil de cada una de tus mascotas.' },
            { to: '/perdidas', icon: '🚨', color: 'blue', title: 'Mascotas Perdidas', desc: 'Alerta de emergencia y avistamientos para encontrar mascotas.' },
            { to: '/mapa', icon: '🗺️', color: 'amber', title: 'Mapa en Vivo', desc: 'Visualiza mascotas perdidas y avistamientos en el mapa.' }
          ].map((card, i) => (
            <Link
              key={card.to}
              to={card.to}
              className={`feature-card ${featuresVisible ? 'feature-reveal' : ''}`}
              style={{ animationDelay: `${i * 0.12}s` }}
            >
              <div className={`feature-icon ${card.color}`}>{card.icon}</div>
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

export default Home