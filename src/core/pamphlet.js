import QRCode from 'qrcode'
import { formatRupiah } from './qris'

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Gagal memuat gambar: ${src}`))
    img.src = src
  })
}

function wrapTextLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/)
  const lines = []
  let current = ''
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate
    } else {
      if (current) lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
}

async function createQrCanvas(text, size, errorCorrectionLevel = 'M') {
  const canvas = document.createElement('canvas')
  await QRCode.toCanvas(canvas, text, {
    width: size,
    margin: 2,
    errorCorrectionLevel,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
  })
  return canvas
}

/**
 * Renders a high-resolution (1080x1528, A4 portrait ratio) Cemal Cemil
 * menu pamphlet onto the provided canvas element.
 */
export async function renderPamphletCanvas(canvas, options) {
  const {
    menuData,
    qrisData,
    menuUrl = 'https://ordercemilan.github.io/',
    includeQris = true,
    onlyAvailable = true,
  } = options

  const W = 1080
  const H = 1528
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')

  // Wait for Google Fonts if loaded
  if (document.fonts?.ready) {
    await document.fonts.ready
  }

  // 1. Cream paper background + outer cocoa border
  ctx.fillStyle = '#FFFDF7'
  ctx.fillRect(0, 0, W, H)

  roundRectPath(ctx, 24, 24, W - 48, H - 48, 36)
  ctx.fillStyle = '#FFFDF7'
  ctx.fill()
  ctx.lineWidth = 8
  ctx.strokeStyle = '#4B2810'
  ctx.stroke()

  // 2. Top Green Header Band (clipped inside rounded frame)
  ctx.save()
  roundRectPath(ctx, 28, 28, W - 56, H - 56, 32)
  ctx.clip()

  ctx.fillStyle = '#3B7D2A'
  ctx.fillRect(28, 28, W - 56, 250)

  // Golden accent stripe at bottom of header
  ctx.fillStyle = '#F5C742'
  ctx.fillRect(28, 278, W - 56, 16)
  ctx.fillStyle = '#4B2810'
  ctx.fillRect(28, 294, W - 56, 6)
  ctx.restore()

  // 3. Logo inside white badge in header
  let logoImg = null
  try {
    logoImg = await loadImage('./images/logo/cemal-cemil-logo.png')
    ctx.save()
    ctx.beginPath()
    ctx.arc(164, 154, 92, 0, Math.PI * 2)
    ctx.fillStyle = '#FFFFFF'
    ctx.fill()
    ctx.lineWidth = 6
    ctx.strokeStyle = '#4B2810'
    ctx.stroke()
    ctx.drawImage(logoImg, 84, 74, 160, 160)
    ctx.restore()
  } catch {
    // Continue even if logo fails
  }

  // Header typography (logo already displays "Cemal Cemil")
  ctx.textAlign = 'left'
  ctx.fillStyle = '#FFFFFF'
  ctx.font = '700 56px "Fredoka", "Plus Jakarta Sans", sans-serif'
  ctx.fillText('Daftar Menu & Harga', 288, 154)

  ctx.fillStyle = '#F5C742'
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif'
  ctx.fillText('Snack Ringan  •  Minuman Saset  •  Mie Seduh', 290, 204)

  // 4. Menu List grouped by category
  const allItems = (menuData?.items || []).filter(
    (item) => !onlyAvailable || item.available !== false
  )
  const categories = (menuData?.categories || [])
    .map((cat) => ({
      ...cat,
      items: allItems.filter((item) => item.category === cat.id),
    }))
    .filter((cat) => cat.items.length > 0)

  const listX = 68
  const listW = W - 136
  const startY = 322
  const maxMenuBottom = 896
  const availableH = maxMenuBottom - startY

  if (categories.length === 0) {
    ctx.fillStyle = '#5E3B22'
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('Belum ada menu tersedia.', W / 2, 560)
  } else {
    const totalCategories = categories.length
    const totalItems = categories.reduce((sum, cat) => sum + cat.items.length, 0)

    // Auto-scale vertical spacing and font sizes so all categories & items fit above the QR section
    const baseTotalH =
      totalCategories * 92 + totalItems * 60 + Math.max(0, totalCategories - 1) * 20
    const scale = Math.min(1, Math.max(0.52, availableH / Math.max(1, baseTotalH)))
    const fontScale = 0.35 + 0.65 * scale

    const catPillH = Math.max(30, Math.round(50 * scale))
    const catFontSize = Math.max(18, Math.round(28 * fontScale))
    const itemFontSize = Math.max(18, Math.round(29 * fontScale))
    const priceFontSize = Math.max(19, Math.round(30 * fontScale))
    const badgeFontSize = Math.max(12, Math.round(17 * fontScale))
    const badgeH = Math.max(20, Math.round(28 * fontScale))
    const catHeaderStep = Math.max(Math.round(92 * scale), catPillH + itemFontSize + 8)
    const itemStep = Math.max(Math.round(60 * scale), itemFontSize + 14)
    const catGap = Math.max(10, Math.round(20 * scale))

    let cursorY = startY

    for (let catIdx = 0; catIdx < categories.length; catIdx++) {
      const cat = categories[catIdx]
      if (cursorY + catPillH > maxMenuBottom) break

      // Category pill header
      roundRectPath(ctx, listX, cursorY, listW, catPillH, Math.round(14 * scale))
      ctx.fillStyle = '#FAF3E3'
      ctx.fill()
      ctx.lineWidth = 3
      ctx.strokeStyle = '#4B2810'
      ctx.stroke()

      // Left accent tag
      roundRectPath(
        ctx,
        listX + 12,
        cursorY + Math.round(catPillH * 0.18),
        14,
        Math.round(catPillH * 0.64),
        6
      )
      ctx.fillStyle = '#3B7D2A'
      ctx.fill()

      ctx.textAlign = 'left'
      ctx.fillStyle = '#4B2810'
      ctx.font = `700 ${catFontSize}px "Fredoka", "Plus Jakarta Sans", sans-serif`
      ctx.fillText(cat.name, listX + 40, cursorY + Math.round(catPillH * 0.7))

      // Breathing room below category pill before first item
      cursorY += catHeaderStep

      for (const item of cat.items) {
        if (cursorY > maxMenuBottom) break

        const priceStr = formatRupiah(item.price)

        // Item name
        ctx.textAlign = 'left'
        ctx.fillStyle = '#4B2810'
        ctx.font = `700 ${itemFontSize}px "Plus Jakarta Sans", sans-serif`
        ctx.fillText(item.name, listX + 16, cursorY)
        const nameWidth = ctx.measureText(item.name).width

        // Optional Best Seller / Promo pill next to name
        let badgeEnd = listX + 16 + nameWidth
        const label = item.promoLabel || (item.bestSeller ? 'Best Seller' : '')
        if (label) {
          ctx.font = `800 ${badgeFontSize}px "Plus Jakarta Sans", sans-serif`
          const bTextW = ctx.measureText(label).width
          const bx = badgeEnd + 14
          const bw = bTextW + 20
          const badgeY = cursorY - Math.round(badgeH * 0.85)
          roundRectPath(ctx, bx, badgeY, bw, badgeH, 8)
          ctx.fillStyle = '#F5C742'
          ctx.fill()
          ctx.lineWidth = 2
          ctx.strokeStyle = '#4B2810'
          ctx.stroke()
          ctx.fillStyle = '#4B2810'
          ctx.fillText(label, bx + 10, badgeY + Math.round(badgeH * 0.72))
          badgeEnd = bx + bw
        }

        // Price right-aligned
        ctx.textAlign = 'right'
        ctx.fillStyle = '#4B2810'
        ctx.font = `800 ${priceFontSize}px "Plus Jakarta Sans", sans-serif`
        ctx.fillText(priceStr, listX + listW - 16, cursorY)
        const priceWidth = ctx.measureText(priceStr).width

        // Dotted leader line between name/badge and price
        const dotStart = badgeEnd + 18
        const dotEnd = listX + listW - 16 - priceWidth - 18
        if (dotEnd > dotStart + 24) {
          ctx.save()
          ctx.beginPath()
          ctx.setLineDash([4, 8])
          ctx.moveTo(dotStart, cursorY - Math.round(itemFontSize * 0.28))
          ctx.lineTo(dotEnd, cursorY - Math.round(itemFontSize * 0.28))
          ctx.strokeStyle = '#C7B596'
          ctx.lineWidth = 3
          ctx.stroke()
          ctx.restore()
        }

        cursorY += itemStep
      }

      if (catIdx < categories.length - 1) {
        cursorY += catGap
      }
    }
  }

  // 5. Info callout block below menu list
  const infoBoxY = 910
  const infoBoxH = 82
  roundRectPath(ctx, listX, infoBoxY, listW, infoBoxH, 16)
  ctx.fillStyle = '#FFF8DF'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = '#4B2810'
  ctx.stroke()

  roundRectPath(ctx, listX + 14, infoBoxY + 14, 10, infoBoxH - 28, 5)
  ctx.fillStyle = '#F5C742'
  ctx.fill()

  const noticeText =
    'Jika makanan/minuman tidak ada di daftar menu, silakan scan QR code menu di bawah ini menggunakan handphone atau buka link untuk melihat harga menu.'
  ctx.textAlign = 'left'
  ctx.fillStyle = '#4B2810'
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif'
  const noticeX = listX + 38
  const noticeMaxW = listW - 56
  const noticeLines = wrapTextLines(ctx, noticeText, noticeMaxW)
  const lineHeight = 27
  const firstLineY =
    infoBoxY + Math.round((infoBoxH - (noticeLines.length - 1) * lineHeight) / 2) + 7
  noticeLines.forEach((line, idx) => {
    ctx.fillText(line, noticeX, firstLineY + idx * lineHeight)
  })

  // 6. Divider line before QR section
  const qrSectionTop = 1014
  ctx.beginPath()
  ctx.moveTo(68, qrSectionTop)
  ctx.lineTo(W - 68, qrSectionTop)
  ctx.strokeStyle = '#E2D4BA'
  ctx.lineWidth = 4
  ctx.stroke()

  // 7. QR Section (Scan Menu + Optional QRIS Pembayaran)
  const cardY = qrSectionTop + 22
  const cardH = 408
  const cleanUrl = (menuUrl || 'https://ordercemilan.github.io/').trim()
  const displayUrl = cleanUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '')

  const showBoth = includeQris && Boolean(qrisData?.staticQrisString)

  if (showBoth) {
    const gap = 32
    const cardW = (listW - gap) / 2

    // Left Card: SCAN MENU (Website URL QR)
    await drawQrCard(ctx, {
      x: listX,
      y: cardY,
      w: cardW,
      h: cardH,
      headerBg: '#3B7D2A',
      headerText: '#FFFFFF',
      title: 'SCAN MENU',
      qrValue: cleanUrl,
      qrSize: 248,
      centerLogo: logoImg,
      captionLine1: 'Lihat menu & pesan langsung',
      captionLine2: displayUrl,
    })

    // Right Card: BAYAR QRIS (Static QRIS Payload)
    await drawQrCard(ctx, {
      x: listX + cardW + gap,
      y: cardY,
      w: cardW,
      h: cardH,
      headerBg: '#F5C742',
      headerText: '#4B2810',
      title: 'BAYAR QRIS',
      qrValue: qrisData.staticQrisString,
      qrSize: 248,
      captionLine1: qrisData.merchantName || 'CEMAL CEMIL',
      captionLine2: qrisData.nmid ? `NMID: ${qrisData.nmid}` : 'QRIS Nasional',
    })
  } else {
    // Subtle decorative Cemal Cemil logo watermark overlay in bottom-right area
    if (logoImg) {
      ctx.save()
      roundRectPath(ctx, 28, 28, W - 56, H - 56, 32)
      ctx.clip()
      ctx.globalAlpha = 0.14
      ctx.drawImage(logoImg, W - 268, H - 296, 260, 260)
      ctx.restore()
    }

    // Centered Single Card: SCAN MENU (compact width proportional to QR)
    const cardW = 396
    const cardX = (W - cardW) / 2
    await drawQrCard(ctx, {
      x: cardX,
      y: cardY,
      w: cardW,
      h: 400,
      headerBg: '#3B7D2A',
      headerText: '#FFFFFF',
      title: 'SCAN MENU',
      qrValue: cleanUrl,
      qrSize: 264,
      centerLogo: logoImg,
      captionLine2: displayUrl,
    })
  }

  // 7. Bottom Footer Note
  ctx.textAlign = 'center'
  ctx.fillStyle = '#5E3B22'
  ctx.font = '600 21px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(
    showBoth
      ? 'Terima pembayaran QRIS via GoPay, OVO, DANA, ShopeePay & Mobile Banking'
      : 'Scan QR di atas untuk melihat daftar menu terbaru dan pesan langsung',
    W / 2,
    H - 48
  )
}

async function drawQrCard(ctx, cfg) {
  const {
    x,
    y,
    w,
    h,
    headerBg,
    headerText,
    title,
    qrValue,
    qrSize = 248,
    centerLogo = null,
    captionLine1,
    captionLine2,
  } = cfg

  // Card container
  roundRectPath(ctx, x, y, w, h, 24)
  ctx.fillStyle = '#FFFFFF'
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = '#4B2810'
  ctx.stroke()

  // Card top header
  ctx.save()
  roundRectPath(ctx, x + 2, y + 2, w - 4, h - 4, 22)
  ctx.clip()
  ctx.fillStyle = headerBg
  ctx.fillRect(x, y, w, 64)
  ctx.fillStyle = '#4B2810'
  ctx.fillRect(x, y + 64, w, 4)
  ctx.restore()

  ctx.textAlign = 'center'
  ctx.fillStyle = headerText
  ctx.font = '700 28px "Fredoka", "Plus Jakarta Sans", sans-serif'
  ctx.fillText(title, x + w / 2, y + 43)

  // QR Code centered
  const qrCanvas = await createQrCanvas(qrValue, qrSize, centerLogo ? 'H' : 'M')
  const qrX = x + (w - qrSize) / 2
  const qrY = y + 76
  ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize)

  // Optional Cemal Cemil circular logo overlay in center of QR
  if (centerLogo) {
    const cx = qrX + qrSize / 2
    const cy = qrY + qrSize / 2
    const badgeRadius = Math.round(qrSize * 0.115)
    const imgSize = Math.round(badgeRadius * 1.72)

    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, badgeRadius, 0, Math.PI * 2)
    ctx.fillStyle = '#FFFFFF'
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = '#4B2810'
    ctx.stroke()
    ctx.drawImage(centerLogo, cx - imgSize / 2, cy - imgSize / 2, imgSize, imgSize)
    ctx.restore()
  }

  // Captions
  if (captionLine1) {
    ctx.fillStyle = '#4B2810'
    ctx.font = '700 21px "Plus Jakarta Sans", sans-serif'
    ctx.fillText(captionLine1, x + w / 2, y + h - 48)

    if (captionLine2) {
      ctx.fillStyle = '#5E3B22'
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif'
      ctx.fillText(captionLine2, x + w / 2, y + h - 20)
    }
  } else if (captionLine2) {
    ctx.fillStyle = '#4B2810'
    ctx.font = '700 21px "Plus Jakarta Sans", sans-serif'
    ctx.fillText(captionLine2, x + w / 2, qrY + qrSize + 32)
  }
}
