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
    // Redondear a 2 decimales para ahorrar espacio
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

export async function findMatches(scanSrc, mascotas) {
  const scanFeatures = await extractFeatures(scanSrc)
  const results = []

  for (const mascota of mascotas) {
    if (mascota.noseFeatures && mascota.noseFeatures.length > 0) {
      const similarity = cosineSimilarity(scanFeatures, mascota.noseFeatures)
      const porcentaje = Math.round(similarity * 100)
      if (porcentaje >= 20) {
        results.push({ ...mascota, porcentaje })
      }
    }
  }

  return results.sort((a, b) => b.porcentaje - a.porcentaje)
}