export function generarAfiche(mascota, ubicacion, direccion, notas) {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const W = 800
    const todasLasFotos = [mascota.foto, ...(mascota.fotosExtra || [])].filter(Boolean)
    const tieneExtras = todasLasFotos.length > 1
    const H = tieneExtras ? 1400 : 1200
    canvas.width = W
    canvas.height = H

    function roundRect(x, y, w, h, r) {
      ctx.beginPath()
      ctx.moveTo(x + r, y)
      ctx.lineTo(x + w - r, y)
      ctx.quadraticCurveTo(x + w, y, x + w, y + r)
      ctx.lineTo(x + w, y + h - r)
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
      ctx.lineTo(x + r, y + h)
      ctx.quadraticCurveTo(x, y + h, x, y + h - r)
      ctx.lineTo(x, y + r)
      ctx.quadraticCurveTo(x, y, x + r, y)
      ctx.closePath()
    }

    // ---- FONDO ----
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#fef9f3')
    bg.addColorStop(0.5, '#f5f9ff')
    bg.addColorStop(1, '#eef4ff')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    // Patitas decorativas
    ctx.globalAlpha = 0.025
    ctx.font = '70px sans-serif'
    for (let row = 0; row < Math.ceil(H / 160); row++) {
      for (let col = 0; col < 5; col++) {
        ctx.fillText('🐾', col * 180 + (row % 2) * 90, row * 160 + 100)
      }
    }
    ctx.globalAlpha = 1

    // ---- BANNER ROJO ----
    const bannerGrad = ctx.createLinearGradient(0, 0, W, 0)
    bannerGrad.addColorStop(0, '#dc2626')
    bannerGrad.addColorStop(0.5, '#ea580c')
    bannerGrad.addColorStop(1, '#dc2626')
    ctx.fillStyle = bannerGrad
    ctx.fillRect(0, 0, W, 120)

    ctx.fillStyle = '#f97316'
    ctx.fillRect(0, 120, W, 4)

    ctx.fillStyle = 'white'
    ctx.font = 'bold 44px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('🚨 MASCOTA PERDIDA 🚨', W / 2, 62)

    // ---- FOTO PRINCIPAL GRANDE ----
    const photoCx = W / 2
    const photoCy = 310
    const photoR = 140

    ctx.shadowColor = 'rgba(0,0,0,0.15)'
    ctx.shadowBlur = 30
    ctx.shadowOffsetY = 8

    ctx.beginPath()
    ctx.arc(photoCx, photoCy, photoR + 6, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(220, 38, 38, 0.3)'
    ctx.fill()

    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0

    function drawRest(fotoPrincipalCargada) {
      let y = photoCy + photoR + 55

      // ---- NOMBRE ----
      ctx.fillStyle = '#0f172a'
      ctx.font = 'bold 54px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.fillText(mascota.nombre, W / 2, y)
      y += 75

      // ---- DETALLES ----
      const details = [
        mascota.especie,
        mascota.raza,
        mascota.edad ? mascota.edad + '' : null
      ].filter(Boolean).join('  •  ')

      if (details) {
        ctx.fillStyle = '#475569'
        ctx.font = '24px sans-serif'
        ctx.fillText(details, W / 2, y)
        y += 50
      }

      // ---- FOTOS EXTRA ----
      if (tieneExtras && todasLasFotos.length > 1) {
        ctx.strokeStyle = '#e2e8f0'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(80, y)
        ctx.lineTo(W - 80, y)
        ctx.stroke()
        y += 20

        ctx.fillStyle = '#94a3b8'
        ctx.font = 'bold 16px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText('FOTOS ADICIONALES', W / 2, y)
        y += 30

        const fotosParaMostrar = todasLasFotos.slice(1)
        const fotoSize = 130
        const gap = 20
        const totalWidth = fotosParaMostrar.length * fotoSize + (fotosParaMostrar.length - 1) * gap
        let startX = (W - totalWidth) / 2

        let fotosCargadas = 0
        const totalFotosExtra = fotosParaMostrar.length

        if (totalFotosExtra === 0) {
          y += 10
          drawRestContinuation(y)
        } else {
          fotosParaMostrar.forEach((fotoSrc, i) => {
            const fx = startX + i * (fotoSize + gap)
            const fy = y

            // Borde
            ctx.strokeStyle = 'rgba(220, 38, 38, 0.2)'
            ctx.lineWidth = 2
            roundRect(fx - 2, fy - 2, fotoSize + 4, fotoSize + 4, 16)
            ctx.stroke()

            // Sombra
            ctx.shadowColor = 'rgba(0,0,0,0.1)'
            ctx.shadowBlur = 10
            ctx.shadowOffsetY = 4

            const img = new Image()
            img.crossOrigin = 'anonymous'
            img.onload = () => {
              ctx.shadowColor = 'transparent'
              ctx.shadowBlur = 0
              ctx.shadowOffsetY = 0

              ctx.save()
              roundRect(fx, fy, fotoSize, fotoSize, 14)
              ctx.clip()

              const aspect = img.width / img.height
              let dw, dh, dx, dy
              if (aspect > 1) {
                dh = fotoSize
                dw = dh * aspect
                dx = fx + (fotoSize - dw) / 2
                dy = fy
              } else {
                dw = fotoSize
                dh = dw / aspect
                dx = fx
                dy = fy + (fotoSize - dh) / 2
              }
              ctx.drawImage(img, dx, dy, dw, dh)
              ctx.restore()

              fotosCargadas++
              if (fotosCargadas >= totalFotosExtra) {
                drawRestContinuation(y + fotoSize + 25)
              }
            }
            img.onerror = () => {
              ctx.shadowColor = 'transparent'
              ctx.shadowBlur = 0
              ctx.shadowOffsetY = 0

              ctx.save()
              roundRect(fx, fy, fotoSize, fotoSize, 14)
              ctx.clip()
              ctx.fillStyle = '#e0f2fe'
              ctx.fillRect(fx, fy, fotoSize, fotoSize)
              ctx.font = '50px sans-serif'
              ctx.textAlign = 'center'
              ctx.textBaseline = 'middle'
              const emojiMap = { Perro: '🐶', Gato: '🐱' }
              ctx.fillText(emojiMap[mascota.especie] || '🐾', fx + fotoSize / 2, fy + fotoSize / 2)
              ctx.restore()

              fotosCargadas++
              if (fotosCargadas >= totalFotosExtra) {
                drawRestContinuation(y + fotoSize + 25)
              }
            }
            img.src = fotoSrc
          })
        }
      } else {
        drawRestContinuation(y)
      }

      function drawRestContinuation(y) {
        // ---- SEPARADOR ----
        ctx.strokeStyle = '#e2e8f0'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(80, y)
        ctx.lineTo(W - 80, y)
        ctx.stroke()
        y += 30

        // ---- CARACTERISTICAS ----
        if (mascota.caracteristicas) {
          ctx.fillStyle = '#f0fdf4'
          roundRect(60, y, W - 120, 70, 16)
          ctx.fill()
          ctx.strokeStyle = '#86efac'
          ctx.lineWidth = 1
          roundRect(60, y, W - 120, 70, 16)
          ctx.stroke()

          ctx.fillStyle = '#166534'
          ctx.font = 'bold 16px sans-serif'
          ctx.textAlign = 'left'
          ctx.fillText('CARACTERISTICAS:', 90, y + 28)

          ctx.fillStyle = '#15803d'
          ctx.font = '15px sans-serif'
          const carText = mascota.caracteristicas.length > 60
            ? mascota.caracteristicas.substring(0, 60) + '...'
            : mascota.caracteristicas
          ctx.fillText(carText, 90, y + 55)

          y += 90
        }

        // ---- UBICACION ----
        if (direccion) {
          ctx.fillStyle = '#f1f5f9'
          roundRect(60, y, W - 120, 95, 16)
          ctx.fill()
          ctx.strokeStyle = '#e2e8f0'
          ctx.lineWidth = 1
          roundRect(60, y, W - 120, 95, 16)
          ctx.stroke()

          ctx.fillStyle = '#dc2626'
          ctx.font = 'bold 18px sans-serif'
          ctx.textAlign = 'left'
          ctx.fillText('UBICACION:', 90, y + 32)

          ctx.fillStyle = '#334155'
          ctx.font = '16px sans-serif'
          const addr = direccion.length > 55
            ? direccion.substring(0, 55) + '...'
            : direccion
          ctx.fillText(addr, 90, y + 62)

          ctx.fillStyle = '#dc2626'
          ctx.beginPath()
          ctx.arc(W - 90, y + 47, 14, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = 'white'
          ctx.font = 'bold 16px sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText('!', W - 90, y + 52)

          y += 115
        }

        // ---- NOTAS ----
        if (notas) {
          ctx.fillStyle = '#fffbeb'
          roundRect(60, y, W - 120, 75, 16)
          ctx.fill()
          ctx.strokeStyle = '#fde68a'
          ctx.lineWidth = 1
          roundRect(60, y, W - 120, 75, 16)
          ctx.stroke()

          ctx.fillStyle = '#92400e'
          ctx.font = 'bold 16px sans-serif'
          ctx.textAlign = 'left'
          ctx.fillText('NOTAS:', 90, y + 28)

          ctx.fillStyle = '#78350f'
          ctx.font = '15px sans-serif'
          const noteText = notas.length > 60
            ? notas.substring(0, 60) + '...'
            : notas
          ctx.fillText(noteText, 90, y + 55)

          y += 95
        }

        // ---- FECHA ----
        y += 25
        ctx.fillStyle = '#94a3b8'
        ctx.font = '20px sans-serif'
        ctx.textAlign = 'center'
        const fecha = new Date().toLocaleDateString('es-ES', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })
        ctx.fillText(fecha, W / 2, y)
        y += 55

        // ---- CTA ----
        ctx.fillStyle = '#dc2626'
        ctx.font = 'bold 26px sans-serif'
        ctx.fillText('¡Si la has visto, contacta al dueño!', W / 2, y)
        y += 70

        // ---- SEPARADOR FOOTER ----
        ctx.strokeStyle = '#e2e8f0'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(80, y)
        ctx.lineTo(W - 80, y)
        ctx.stroke()
        y += 28

        // ---- FOOTER ----
        ctx.fillStyle = '#94a3b8'
        ctx.font = '16px sans-serif'
        ctx.fillText('Generado con PawPet', W / 2, y)

        ctx.strokeStyle = 'rgba(0,0,0,0.05)'
        ctx.lineWidth = 2
        ctx.strokeRect(1, 1, W - 2, H - 2)

        resolve(canvas)
      }
    }

    // Dibujar foto principal o placeholder
    if (todasLasFotos.length > 0) {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        ctx.save()
        ctx.beginPath()
        ctx.arc(photoCx, photoCy, photoR, 0, Math.PI * 2)
        ctx.clip()

        const aspect = img.width / img.height
        let dw, dh, dx, dy
        if (aspect > 1) {
          dh = photoR * 2
          dw = dh * aspect
          dx = photoCx - dw / 2
          dy = photoCy - photoR
        } else {
          dw = photoR * 2
          dh = dw / aspect
          dx = photoCx - photoR
          dy = photoCy - dh / 2
        }
        ctx.drawImage(img, dx, dy, dw, dh)
        ctx.restore()
        drawRest(true)
      }
      img.onerror = () => {
        drawPlaceholder(photoCx, photoCy, photoR)
        drawRest(false)
      }
      img.src = todasLasFotos[0]
    } else {
      drawPlaceholder(photoCx, photoCy, photoR)
      drawRest(false)
    }

    function drawPlaceholder(cx, cy, r) {
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fillStyle = '#e0f2fe'
      ctx.fill()
      ctx.font = '100px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const emojiMap = { Perro: '🐶', Gato: '🐱' }
      ctx.fillText(emojiMap[mascota.especie] || '🐾', cx, cy)
    }
  })
}