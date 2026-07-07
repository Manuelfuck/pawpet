let model = null
let modelLoading = false
let modelReady = false
let modelError = false

export async function loadModel() {
  if (modelReady) return model
  if (modelError) throw new Error('Modelo fallo anteriormente')
  if (modelLoading) {
    while (modelLoading) {
      await new Promise(r => setTimeout(r, 200))
    }
    if (modelReady) return model
    throw new Error('Modelo no se pudo cargar')
  }

  modelLoading = true
  try {
    const tf = await import('@tensorflow/tfjs')
    await tf.ready()
    const mobilenet = await import('@tensorflow-models/mobilenet')
    model = await mobilenet.load({ version: 2, alpha: 1.0 })
    modelReady = true
    modelError = false
  } catch (err) {
    console.error('Error cargando modelo:', err)
    modelError = true
    throw err
  } finally {
    modelLoading = false
  }
  return model
}

export function isModelReady() { return modelReady }
export function isModelError() { return modelError }

export async function extractFeatures(imageSrc) {
  const net = await loadModel()
  const img = await loadImage(imageSrc)
  try {
    const embedding = net.infer(img, true)
    const data = await embedding.data()
    const features = Array.from(data).map(v => Math.round(v * 100) / 100)
    embedding.dispose()
    return features
  } catch (err) {
    console.error('Error extrayendo features:', err)
    throw err
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('No se pudo cargar la imagen'))
    img.src = src
  })
}

export function cosineSimilarity(a, b) {
  if (!a || !b) return 0
  const len = Math.min(a.length, b.length)
  if (len === 0) return 0
  let dot = 0, normA = 0, normB = 0
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB)
  return denom === 0 ? 0 : dot / denom
}

export function extraerColorDominante(imageSrc) {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const size = 50
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, size, size)

      const data = ctx.getImageData(0, 0, size, size).data
      let r = 0, g = 0, b = 0, total = 0

      for (let i = 0; i < data.length; i += 4) {
        const pr = data[i]
        const pg = data[i + 1]
        const pb = data[i + 2]
        const brillo = (pr + pg + pb) / 3
        if (brillo > 20 && brillo < 240) {
          r += pr
          g += pg
          b += pb
          total++
        }
      }

      if (total === 0) {
        resolve({ r: 128, g: 128, b: 128, hex: '#808080' })
        return
      }

      r = Math.round(r / total)
      g = Math.round(g / total)
      b = Math.round(b / total)
      const hex = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')

      resolve({ r, g, b, hex })
    }
    img.onerror = () => resolve({ r: 128, g: 128, b: 128, hex: '#808080' })
    img.src = imageSrc
  })
}

export function nombreColor(r, g, b) {
  const colores = [
    { nombre: 'Negro', r: 30, g: 30, b: 30 },
    { nombre: 'Muy oscuro', r: 60, g: 50, b: 45 },
    { nombre: 'Marron oscuro', r: 100, g: 65, b: 40 },
    { nombre: 'Marron', r: 140, g: 95, b: 60 },
    { nombre: 'Marron claro', r: 180, g: 140, b: 100 },
    { nombre: 'Dorado', r: 210, g: 180, b: 120 },
    { nombre: 'Crema', r: 230, g: 210, b: 180 },
    { nombre: 'Blanco', r: 235, g: 230, b: 225 },
    { nombre: 'Gris claro', r: 190, g: 190, b: 190 },
    { nombre: 'Gris', r: 140, g: 140, b: 140 },
    { nombre: 'Gris oscuro', r: 80, g: 80, b: 85 },
    { nombre: 'Naranja', r: 210, g: 140, b: 60 },
    { nombre: 'Rojizo', r: 180, g: 90, b: 60 },
    { nombre: 'Tricolor', r: 160, g: 140, b: 120 }
  ]

  let masCercano = colores[0]
  let menorDist = Infinity

  for (const c of colores) {
    const dist = Math.sqrt(
      Math.pow(r - c.r, 2) +
      Math.pow(g - c.g, 2) +
      Math.pow(b - c.b, 2)
    )
    if (dist < menorDist) {
      menorDist = dist
      masCercano = c
    }
  }

  return masCercano.nombre
}

export async function findMatches(scanSrc, mascotas) {
  const scanFeatures = await extractFeatures(scanSrc)
  const scanColor = await extraerColorDominante(scanSrc)
  const results = []

  for (const mascota of mascotas) {
    if (mascota.noseFeatures && mascota.noseFeatures.length > 0) {
      const similitudVisual = cosineSimilarity(scanFeatures, mascota.noseFeatures)
      let porcentaje = Math.round(similitudVisual * 100)

      if (mascota.colorRGB) {
        const distColor = Math.sqrt(
          Math.pow(scanColor.r - mascota.colorRGB.r, 2) +
          Math.pow(scanColor.g - mascota.colorRGB.g, 2) +
          Math.pow(scanColor.b - mascota.colorRGB.b, 2)
        )
        const similitudColor = Math.max(0, 100 - distColor / 4.4)
        porcentaje = Math.round(porcentaje * 0.7 + similitudColor * 0.3)
      }

      if (porcentaje >= 15) {
        results.push({
          ...mascota,
          porcentaje,
          colorDetectado: nombreColor(scanColor.r, scanColor.g, scanColor.b)
        })
      }
    }
  }

  return results.sort((a, b) => b.porcentaje - a.porcentaje)
}