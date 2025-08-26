import { useEffect, useState } from 'react'
import { lookupPublic } from './api'
import type { LookupResult } from './api'

export default function LookupPage() {
  const [freeName, setFreeName] = useState('')
  const [freeAddressInput, setFreeAddressInput] = useState('')
  const [addressSuggestions, setAddressSuggestions] = useState<Array<{ display_name: string }>>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [lookupLoading, setLookupLoading] = useState(false)
  const [lookupError, setLookupError] = useState<string | null>(null)
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const q = freeAddressInput.trim()
    if (!q) {
      setAddressSuggestions([])
      return
    }
    const t = setTimeout(async () => {
      try {
        const url = new URL('https://nominatim.openstreetmap.org/search')
        url.searchParams.set('format', 'json')
        url.searchParams.set('limit', '5')
        url.searchParams.set('q', q)
        const res = await fetch(url.toString(), {
          headers: { 'Accept': 'application/json' },
          signal: controller.signal,
        })
        if (!res.ok) throw new Error('nominatim error')
        const data = await res.json()
        setAddressSuggestions(Array.isArray(data) ? data : [])
        setShowSuggestions(true)
      } catch {
        // ignore typing errors
      }
    }, 300)
    return () => {
      controller.abort()
      clearTimeout(t)
    }
  }, [freeAddressInput])

  async function runLookup() {
    setLookupError(null)
    setLookupResult(null)
    if (!freeName.trim()) {
      setLookupError('Le nom d\'établissement est requis.')
      return
    }
    setLookupLoading(true)
    try {
      const result = await lookupPublic(freeName.trim(), freeAddressInput.trim() || undefined)
      setLookupResult(result)
    } catch {
      setLookupError('Erreur lors de la recherche.')
    } finally {
      setLookupLoading(false)
    }
  }

  return (
    <div className="card" style={{marginTop: '0.5rem'}}>
      <h2 className="section-title">Version gratuite: vérifiez vos fiches</h2>
      <div className="row" style={{gap: '0.75rem', alignItems: 'flex-start', flexWrap: 'wrap'}}>
        <label style={{flex: '1 1 220px'}}>
          Nom de l'établissement
          <input value={freeName} onChange={e => setFreeName(e.target.value)} placeholder="Ex: Boulangerie Dupont" />
        </label>
        <div style={{flex: '2 1 320px', position: 'relative'}}>
          <label>
            Adresse (autocomplete)
            <input value={freeAddressInput} onChange={e => setFreeAddressInput(e.target.value)} onFocus={() => setShowSuggestions(true)} placeholder="Numéro et rue, ville" />
          </label>
          {showSuggestions && addressSuggestions.length > 0 && (
            <div className="card" style={{position: 'absolute', zIndex: 10, width: '100%', maxHeight: '200px', overflowY: 'auto'}}>
              {addressSuggestions.map((s, i) => (
                <div key={i} style={{padding: '0.5rem', cursor: 'pointer'}} onClick={() => { setFreeAddressInput(s.display_name); setShowSuggestions(false); }}>
                  {s.display_name}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="row" style={{alignSelf: 'flex-end'}}>
          <button className="btn btn-accent" onClick={runLookup} disabled={lookupLoading}>{lookupLoading ? 'Recherche...' : 'Rechercher'}</button>
        </div>
      </div>
      {lookupError && <div className="badge badge-warn" style={{marginTop: '0.5rem'}}>{lookupError}</div>}
      {lookupResult && (
        <div style={{marginTop: '0.75rem'}}>
          <div className="row" style={{gap: '0.75rem', flexWrap: 'wrap'}}>
            <div className="card accent-card" style={{flex: '1 1 280px'}}>
              <h3 className="section-title" style={{borderBottom: 'none'}}>Google Business</h3>
              <div className="badge" style={{marginBottom: '0.5rem'}}>{lookupResult.google.exists ? 'Fiche trouvée' : 'Aucune fiche'}</div>
              {lookupResult.google.url && <a className="link" href={lookupResult.google.url} target="_blank" rel="noreferrer">Voir sur Google</a>}
              <div style={{marginTop: '0.5rem'}}>
                <div><strong>Nom:</strong> {lookupResult.google.name ?? '—'}</div>
                <div><strong>Adresse:</strong> {lookupResult.google.address ?? '—'}</div>
                <div><strong>Téléphone:</strong> {lookupResult.google.phone ?? '—'}</div>
              </div>
            </div>
            <div className="card accent-card" style={{flex: '1 1 280px'}}>
              <h3 className="section-title" style={{borderBottom: 'none'}}>Facebook</h3>
              <div className="badge" style={{marginBottom: '0.5rem'}}>{lookupResult.facebook.exists ? 'Fiche trouvée' : 'Aucune fiche'}</div>
              {lookupResult.facebook.url && <a className="link" href={lookupResult.facebook.url} target="_blank" rel="noreferrer">Voir sur Facebook</a>}
              <div style={{marginTop: '0.5rem'}}>
                <div><strong>Nom:</strong> {lookupResult.facebook.name ?? '—'}</div>
                <div><strong>Adresse:</strong> {lookupResult.facebook.address ?? '—'}</div>
                <div><strong>Téléphone:</strong> {lookupResult.facebook.phone ?? '—'}</div>
              </div>
            </div>
          </div>
          <div className="card" style={{marginTop: '0.75rem'}}>
            <h3 className="section-title" style={{borderBottom: 'none'}}>Différences détectées</h3>
            {lookupResult.differences.length === 0 ? (
              <div className="badge">Aucune différence détectée</div>
            ) : (
              <ul style={{listStyle: 'none', padding: 0, margin: 0}}>
                {lookupResult.differences.map((d, i) => (
                  <li key={i} style={{padding: '0.5rem 0', borderBottom: '1px solid #E5E7EB'}}>
                    <strong className="accent-text">{d.field}</strong>: Google = {d.google ?? '—'} | Facebook = {d.facebook ?? '—'}
                  </li>
                ))}
              </ul>
            )}
            <p style={{marginTop: '0.5rem'}}>S'il existe des différences ou une fiche manquante, une synchronisation est recommandée.</p>
          </div>
        </div>
      )}
    </div>
  )
}


