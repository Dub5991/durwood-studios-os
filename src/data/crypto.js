const ALG = { name: 'AES-GCM', length: 256 }
const ITER = 310_000

function bufToB64(buf) {
  const bytes = new Uint8Array(buf)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary)
}

function b64ToBuf(b64) {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes.buffer
}

export async function generateSalt() {
  const salt = crypto.getRandomValues(new Uint8Array(32))
  return bufToB64(salt.buffer)
}

export async function deriveKey(passphrase, saltB64) {
  const enc = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']
  )
  const salt = new Uint8Array(b64ToBuf(saltB64))
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
    keyMaterial,
    ALG,
    false,
    ['encrypt', 'decrypt']
  )
}

export async function hashPassphrase(passphrase, saltB64) {
  const enc = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveBits']
  )
  const salt = new Uint8Array(b64ToBuf(saltB64))
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
    keyMaterial,
    256
  )
  return bufToB64(bits)
}

export async function encrypt(data, key) {
  const enc = new TextEncoder()
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const plaintext = enc.encode(JSON.stringify(data))
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plaintext
  )
  return { iv: bufToB64(iv.buffer), ct: bufToB64(ciphertext) }
}

export async function decrypt(payload, key) {
  const dec = new TextDecoder()
  const iv = new Uint8Array(b64ToBuf(payload.iv))
  const ciphertext = b64ToBuf(payload.ct)
  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  )
  return JSON.parse(dec.decode(plaintext))
}

export async function encryptBuffer(arrayBuffer, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    arrayBuffer
  )
  return { iv: bufToB64(iv.buffer), ct: bufToB64(ciphertext) }
}

export async function decryptBuffer(payload, key) {
  const iv = new Uint8Array(b64ToBuf(payload.iv))
  const ciphertext = b64ToBuf(payload.ct)
  return crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  )
}
