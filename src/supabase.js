import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://stqoxzedlyanbfntjblw.supabase.co'
const supabaseKey = 'sb_publishable_wdinCmJIu5ZOfiKyMRo3Jg_M_H8gvyA'

export const supabase = createClient(supabaseUrl, supabaseKey)

// Funcion para subir foto al storage
export async function subirFoto(file) {
  const nombre = `${Date.now()}-${file.name}`
  const { data, error } = await supabase.storage
    .from('fotos')
    .upload(nombre, file)

  if (error) {
    console.error('Error subiendo foto:', error)
    return null
  }

  const { data: urlData } = supabase.storage
    .from('fotos')
    .getPublicUrl(nombre)

  return urlData.publicUrl
}