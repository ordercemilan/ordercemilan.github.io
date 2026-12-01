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

async function createQrCanvas(text, size) {
  const canvas = document.createElement('canvas')
  await QRCode.toCanvas(canvas, text, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'M',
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
  try {
    const logoImg = await loadImage('./images/logo/cemal-cemil-logo.png')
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

  // Header typography
  ctx.textAlign = 'left'
  ctx.fillStyle = '#FFFFFF'
  ctx.font = '700 68px "Fredoka", "Plus Jakarta Sans", sans-serif'
  ctx.fillText(menuData?.storeName || 'Cemal Cemil', 288, 146)

  ctx.fillStyle = '#F5C742'
  ctx.font = '800 30px "Plus Jakarta Sans", sans-serif'
  ctx.fillText('DAFTAR MENU & HARGA', 290, 198)

  ctx.fillStyle = '#EBF7E7'
  ctx.font = '500 23px "Plus Jakarta Sans", sans-serif'
  ctx.fillText('Snack Ringan  •  Minuman Saset  •  Mie Seduh', 290, 240)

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
  let cursorY = 332
  const maxMenuBottom = 975

  if (categories.length === 0) {
    ctx.fillStyle = '#5E3B22'
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('Belum ada menu tersedia.', W / 2, 560)
  } else {
    for (const cat of categories) {
      if (cursorY > maxMenuBottom - 90) break

      // Category pill header
      roundRectPath(ctx, listX, cursorY, listW, 50, 14)
      ctx.fillStyle = '#FAF3E3'
      ctx.fill()
      ctx.lineWidth = 3
      ctx.strokeStyle = '#4B2810'
      ctx.stroke()

      // Left accent tag
      roundRectPath(ctx, listX + 12, cursorY + 9, 14, 32, 6)
      ctx.fillStyle = '#3B7D2A'
      ctx.fill()

      ctx.textAlign = 'left'
      ctx.fillStyle = '#4B2810'
      ctx.font = '700 28px "Fredoka", "Plus Jakarta Sans", sans-serif'
      ctx.fillText(cat.name, listX + 40, cursorY + 35)

      // Generous breathing room below category pill before first item
      cursorY += 96

      for (const item of cat.items) {
        if (cursorY > maxMenuBottom) break

        const priceStr = formatRupiah(item.price)

        // Item name
        ctx.textAlign = 'left'
        ctx.fillStyle = '#4B2810'
        ctx.font = '700 29px "Plus Jakarta Sans", sans-serif'
        ctx.fillText(item.name, listX + 16, cursorY)
        const nameWidth = ctx.measureText(item.name).width

        // Optional Best Seller / Promo pill next to name
        let badgeEnd = listX + 16 + nameWidth
        const label = item.promoLabel || (item.bestSeller ? 'Best Seller' : '')
        if (label) {
          ctx.font = '800 17px "Plus Jakarta Sans", sans-serif'
          const bTextW = ctx.measureText(label).width
          const bx = badgeEnd + 14
          const bw = bTextW + 22
          roundRectPath(ctx, bx, cursorY - 24, bw, 28, 8)
          ctx.fillStyle = '#F5C742'
          ctx.fill()
          ctx.lineWidth = 2
          ctx.strokeStyle = '#4B2810'
          ctx.stroke()
          ctx.fillStyle = '#4B2810'
          ctx.fillText(label, bx + 11, cursorY - 4)
          badgeEnd = bx + bw
        }

        // Price right-aligned
        ctx.textAlign = 'right'
        ctx.fillStyle = '#4B2810'
        ctx.font = '800 30px "Plus Jakarta Sans", sans-serif'
        ctx.fillText(priceStr, listX + listW - 16, cursorY)
        const priceWidth = ctx.measureText(priceStr).width

        // Dotted leader line between name/badge and price
        const dotStart = badgeEnd + 18
        const dotEnd = listX + listW - 16 - priceWidth - 18
        if (dotEnd > dotStart + 24) {
          ctx.save()
          ctx.beginPath()
          ctx.setLineDash([4, 8])
          ctx.moveTo(dotStart, cursorY - 8)
          ctx.lineTo(dotEnd, cursorY - 8)
          ctx.strokeStyle = '#C7B596'
          ctx.lineWidth = 3
          ctx.stroke()
          ctx.restore()
        }

        cursorY += 62
      }

      cursorY += 22
    }
  }

  // 5. Divider line before QR section
  const qrSectionTop = 1004
  ctx.beginPath()
  ctx.moveTo(68, qrSectionTop)
  ctx.lineTo(W - 68, qrSectionTop)
  ctx.strokeStyle = '#E2D4BA'
  ctx.lineWidth = 4
  ctx.stroke()

  // 6. QR Section (Scan Menu + Optional QRIS Pembayaran)
  const cardY = qrSectionTop + 26
  const cardH = 416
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
      captionLine1: qrisData.merchantName || 'CEMAL CEMIL',
      captionLine2: qrisData.nmid ? `NMID: ${qrisData.nmid}` : 'QRIS Nasional',
    })
  } else {
    // Centered Single Card: SCAN MENU
    const cardW = 540
    const cardX = (W - cardW) / 2
    await drawQrCard(ctx, {
      x: cardX,
      y: cardY,
      w: cardW,
      h: cardH,
      headerBg: '#3B7D2A',
      headerText: '#FFFFFF',
      title: 'SCAN MENU',
      qrValue: cleanUrl,
      captionLine1: 'Scan untuk melihat daftar menu & order online',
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
  const { x, y, w, h, headerBg, headerText, title, qrValue, captionLine1, captionLine2 } = cfg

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
  const qrSize = 248
  const qrCanvas = await createQrCanvas(qrValue, qrSize)
  const qrX = x + (w - qrSize) / 2
  const qrY = y + 84
  ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize)

  // Captions
  ctx.fillStyle = '#4B2810'
  ctx.font = '700 21px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(captionLine1, x + w / 2, y + h - 46)

  ctx.fillStyle = '#5E3B22'
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(captionLine2, x + w / 2, y + h - 18)
}
