import { useState, useEffect, useMemo } from 'react'
import { generateSalt, deriveKey, hashPassphrase } from '@data/crypto'
import { bridge } from '@data/store'

function strengthLevel(pw) {
  if (!pw || pw.length < 4) return 0
  let score = 0
  if (pw.length >= 8) score++
  if (pw.length >= 14) score++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  if (score <= 1) return 1
  if (score <= 2) return 2
  if (score <= 3) return 3
  return 4
}

const STRENGTH = ['', 'Weak', 'Fair', 'Strong', 'Vault']
const STRENGTH_COLOR = ['#2a2a3a', '#C44444', '#F59E0B', '#3DAA6A', '#C9A84C']

export default function LockScreen({ onUnlock }) {
  const [isFirst, setIsFirst] = useState(null)
  const [passphrase, setPassphrase] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [shaking, setShaking] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    bridge.getPassphrase().then(auth => {
      setIsFirst(auth === null)
    })
  }, [])

  const strength = useMemo(() => strengthLevel(passphrase), [passphrase])

  const stars = useMemo(() => {
    return Array.from({ length: 64 }, (_, i) => ({
      cx: `${(i * 73) % 90 + 5}%`,
      cy: `${(i * 47) % 94 + 3}%`,
      r: 1 + (i % 3) * 0.5,
      opacity: 0.05 + (i % 5) * 0.02
    }))
  }, [])

  function shake() {
    setShaking(true)
    setTimeout(() => setShaking(false), 500)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isFirst) {
        if (passphrase.length < 6) {
          setError('Passphrase must be at least 6 characters.')
          shake()
          setLoading(false)
          return
        }
        if (passphrase !== confirm) {
          setError('Passphrases do not match.')
          shake()
          setLoading(false)
          return
        }
        const salt = await generateSalt()
        const key = await deriveKey(passphrase, salt)
        const hash = await hashPassphrase(passphrase, salt)
        await bridge.setPassphrase({ hash, salt })
        onUnlock(key)
      } else {
        const auth = await bridge.getPassphrase()
        const candidate = await hashPassphrase(passphrase, auth.salt)
        if (candidate !== auth.hash) {
          setError('Invalid passphrase.')
          shake()
          setLoading(false)
          return
        }
        const key = await deriveKey(passphrase, auth.salt)
        onUnlock(key)
      }
    } catch (err) {
      setError('Authentication error. Please try again.')
      shake()
      setLoading(false)
    }
  }

  if (isFirst === null) {
    return (
      <div className="flex items-center justify-center w-screen h-screen bg-obsidian">
        <div className="text-gold font-display tracking-widest text-sm animate-pulse">
          INITIALIZING VAULT...
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex items-center justify-center w-screen h-screen bg-obsidian overflow-hidden">
      <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
        {stars.map((s, i) => (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill="#C9A84C" opacity={s.opacity} />
        ))}
      </svg>

      <div className={`relative z-10 w-full max-w-sm ${shaking ? 'animate-shake' : ''}`}>
        <div className="text-center mb-10">
          <div className="text-gold text-4xl mb-4">◈</div>
          <h1 className="font-display text-sm tracking-[0.5em] text-gold uppercase">
            Durwood Studios
          </h1>
          <p className="font-body text-marble-dim text-sm mt-2 italic">
            {isFirst ? 'Initialize your vault' : 'Enter passphrase to unlock'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-group">
            <label className="form-label">
              {isFirst ? 'Create Passphrase' : 'Passphrase'}
            </label>
            <input
              type="password"
              value={passphrase}
              onChange={e => setPassphrase(e.target.value)}
              className="vault-input"
              placeholder={isFirst ? 'Choose a strong passphrase...' : 'Enter passphrase...'}
              autoFocus
              autoComplete="off"
            />
          </div>

          {isFirst && (
            <>
              <div className="form-group">
                <label className="form-label">Confirm Passphrase</label>
                <input
                  type="password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  className="vault-input"
                  placeholder="Confirm passphrase..."
                  autoComplete="off"
                />
              </div>

              <div className="space-y-1">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map(level => (
                    <div
                      key={level}
                      className="h-1 flex-1 rounded-full transition-colors duration-300"
                      style={{
                        backgroundColor: strength >= level ? STRENGTH_COLOR[level] : '#2a2a3a'
                      }}
                    />
                  ))}
                </div>
                {strength > 0 && (
                  <div
                    className="font-mono text-[10px] tracking-wider"
                    style={{ color: STRENGTH_COLOR[strength] }}
                  >
                    {STRENGTH[strength]}
                  </div>
                )}
              </div>
            </>
          )}

          {error && (
            <div className="text-crimson-bright font-mono text-xs text-center py-1">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !passphrase}
            className="btn-gold w-full py-3"
          >
            {loading ? 'Deriving Key...' : isFirst ? '⦿ Initialize Vault' : '⦿ Unlock'}
          </button>
        </form>

        <p className="text-center font-mono text-[9px] text-marble-dim/40 mt-8 tracking-wider">
          AES-256-GCM · PBKDF2 310K · KEY IN MEMORY ONLY
        </p>
      </div>
    </div>
  )
}
