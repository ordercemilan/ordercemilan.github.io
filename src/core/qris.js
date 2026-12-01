/**
 * Dynamic QRIS Converter & Parser
 * Based on EMVCo QR Code Specification & https://github.com/verssache/qris-dinamis
 *
 * Converts a static QRIS payload (Tag 01 = "11") into a dynamic QRIS payload
 * (Tag 01 = "12") with an embedded transaction amount (Tag 54), optional
 * convenience fee (Tag 55/56/57), and recalculated CRC16-CCITT checksum (Tag 63).
 */

export function crc16(input) {
  let crc = 0xffff
  for (let i = 0; i < input.length; i++) {
    crc ^= input.charCodeAt(i) << 8
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff
      } else {
        crc = (crc << 1) & 0xffff
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

export function parseTlv(raw) {
  const tags = []
  let index = 0
  while (index + 4 <= raw.length) {
    const tag = raw.slice(index, index + 2)
    const lenStr = raw.slice(index + 2, index + 4)
    const length = Number.parseInt(lenStr, 10)
    if (Number.isNaN(length) || length < 0 || index + 4 + length > raw.length) {
      break
    }
    const value = raw.slice(index + 4, index + 4 + length)
    tags.push({ tag, length, value })
    index += 4 + length
  }
  return tags
}

function formatTlv(tag, value) {
  const str = String(value)
  const len = String(str.length).padStart(2, '0')
  return `${tag}${len}${str}`
}

export function validateQris(qrisString) {
  if (!qrisString || typeof qrisString !== 'string') {
    return { valid: false, error: 'String QRIS kosong.' }
  }
  const trimmed = qrisString.trim()
  if (trimmed.length < 20 || !trimmed.startsWith('000201')) {
    return { valid: false, error: 'Format header QRIS tidak valid.' }
  }
  const crcTagIndex = trimmed.lastIndexOf('6304')
  if (crcTagIndex === -1 || crcTagIndex + 8 !== trimmed.length) {
    return { valid: false, error: 'Tag checksum CRC (6304) tidak ditemukan.' }
  }
  const payloadWithoutCrc = trimmed.slice(0, crcTagIndex + 4)
  const providedCrc = trimmed.slice(crcTagIndex + 4).toUpperCase()
  const expectedCrc = crc16(payloadWithoutCrc)
  if (providedCrc !== expectedCrc) {
    return {
      valid: false,
      error: `Checksum CRC tidak cocok (tertera ${providedCrc}, seharusnya ${expectedCrc}).`,
    }
  }
  return { valid: true, error: null }
}

export function parseQris(qrisString) {
  const validation = validateQris(qrisString)
  const trimmed = (qrisString || '').trim()
  const tags = parseTlv(trimmed)
  const byTag = new Map(tags.map((item) => [item.tag, item.value]))

  let nmid = ''
  for (const tagKey of ['51', '26', '27']) {
    if (byTag.has(tagKey)) {
      const subTags = parseTlv(byTag.get(tagKey))
      const sub02 = subTags.find((s) => s.tag === '02')
      if (sub02 && sub02.value.startsWith('ID')) {
        nmid = sub02.value
        break
      }
    }
  }

  return {
    valid: validation.valid,
    error: validation.error,
    type: byTag.get('01') === '12' ? 'Dinamis' : 'Statis',
    merchantName: byTag.get('59') || 'CEMAL CEMIL',
    merchantCity: byTag.get('60') || '',
    postalCode: byTag.get('61') || '',
    countryCode: byTag.get('58') || 'ID',
    currency: byTag.get('53') || '360',
    amount: byTag.has('54') ? Number(byTag.get('54')) : null,
    nmid,
    crc: byTag.get('63') || '',
    tags,
  }
}

export const MAX_QRIS_AMOUNT = 10000000

export function convertStaticToDynamic(staticQris, options = {}) {
  const { amount, feeType = 'none', feeValue = 0 } = options

  const validation = validateQris(staticQris)
  if (!validation.valid) {
    throw new Error(validation.error)
  }

  const numericAmount = Math.round(Number(amount))
  if (!Number.isFinite(numericAmount) || numericAmount < 100) {
    throw new Error('Nominal pembayaran minimal Rp 100.')
  }
  if (numericAmount > MAX_QRIS_AMOUNT) {
    throw new Error('Nominal pembayaran melebihi batas transaksi QRIS Rp 10.000.000.')
  }

  const rawFee = feeType === 'none' ? 0 : Number(feeValue)
  if (!Number.isFinite(rawFee) || rawFee < 0) {
    throw new Error('Nilai biaya tambahan tidak boleh negatif.')
  }
  if (feeType === 'percentage' && rawFee > 100) {
    throw new Error('Persentase biaya tambahan maksimal 100%.')
  }

  const computedFee =
    feeType === 'fixed'
      ? Math.round(rawFee)
      : feeType === 'percentage'
        ? Math.round((numericAmount * rawFee) / 100)
        : 0

  if (numericAmount + computedFee > MAX_QRIS_AMOUNT) {
    throw new Error(
      'Total pembayaran termasuk biaya tambahan melebihi batas transaksi QRIS Rp 10.000.000.'
    )
  }

  const trimmed = staticQris.trim()
  const tags = parseTlv(trimmed).filter(
    (item) => !['54', '55', '56', '57', '63'].includes(item.tag)
  )

  const outputParts = []
  let insertedAmount = false

  for (const item of tags) {
    if (item.tag === '01') {
      outputParts.push(formatTlv('01', '12'))
      continue
    }

    if (!insertedAmount && Number.parseInt(item.tag, 10) >= 58) {
      outputParts.push(formatTlv('54', String(numericAmount)))
      if (feeType === 'fixed' && Number(feeValue) > 0) {
        outputParts.push(formatTlv('55', '02'))
        outputParts.push(formatTlv('56', String(Math.round(Number(feeValue)))))
      } else if (feeType === 'percentage' && Number(feeValue) > 0) {
        outputParts.push(formatTlv('55', '03'))
        outputParts.push(formatTlv('57', String(feeValue)))
      }
      insertedAmount = true
    }

    outputParts.push(formatTlv(item.tag, item.value))
  }

  if (!insertedAmount) {
    outputParts.push(formatTlv('54', String(numericAmount)))
  }

  const payloadWithoutCrc = `${outputParts.join('')}6304`
  const checksum = crc16(payloadWithoutCrc)
  return `${payloadWithoutCrc}${checksum}`
}

export function formatRupiah(value) {
  const num = Number(value) || 0
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num)
}
