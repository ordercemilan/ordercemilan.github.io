/**
 * Obfuscated WhatsApp contact helper so the raw phone number never appears
 * in static HTML, DOM text, or href attributes indexed by search engines.
 */

const CONTACT_KEY = 73
// XOR-encoded international digits for Fadhiil Rachman
const ENCODED_DIGITS = [127, 123, 113, 120, 123, 113, 126, 120, 126, 123, 112, 127, 112]

export const CONTACT_NAME = 'Fadhiil Rachman'

function decodeContactDigits() {
  return ENCODED_DIGITS.map((code) => String.fromCharCode(code ^ CONTACT_KEY)).join('')
}

export function openWhatsAppPreOrder(message) {
  const digits = decodeContactDigits()
  const encodedText = encodeURIComponent(message)
  const url = `https://wa.me/${digits}?text=${encodedText}`
  window.open(url, '_blank', 'noopener,noreferrer')
}
