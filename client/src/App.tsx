import { useEffect, useMemo, useState } from 'react'
import './App.css'
import type { CompanyProfile, ProviderConnection, SyncResponse } from './api'
import type { SyncJob } from './api'
import { fetchConnections, fetchProfiles, triggerSync, upsertConnection, upsertProfile, deleteConnection, fetchSyncJobs } from './api'
import LookupPage from './LookupPage'

function App() {
  const [, setProfiles] = useState<CompanyProfile[]>([])
  const [connections, setConnections] = useState<ProviderConnection[]>([])
  const [current, setCurrent] = useState<CompanyProfile>({ id: 'default', name: '' })
  const [syncResult, setSyncResult] = useState<SyncResponse | null>(null)
  const connectedProviders = useMemo(() => new Set(connections.map(c => c.provider)), [connections])
  const [saving, setSaving] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null)
  const [errors, setErrors] = useState<{ name?: string; websiteUrl?: string }>({})
  const [activeTab, setActiveTab] = useState<'profile' | 'connections' | 'sync'>('profile')
  const profileValid = useMemo(() => {
    if (!current.name || !current.name.trim()) return false
    if (current.websiteUrl && current.websiteUrl.trim()) {
      try { new URL(current.websiteUrl) } catch { return false }
    }
    return true
  }, [current])
  const hasSyncProvider = useMemo(() => connectedProviders.has('google') || connectedProviders.has('facebook'), [connectedProviders])
  const [jobs, setJobs] = useState<SyncJob[]>([])
  const [route, setRoute] = useState<'home' | 'lookup'>(() => (location.hash === '#/lookup' ? 'lookup' : 'home'))

  useEffect(() => {
    ;(async () => {
      const [p, c] = await Promise.all([fetchProfiles(), fetchConnections()])
      setProfiles(p)
      setConnections(c)
      const existing = p.find(x => x.id === 'default')
      if (existing) setCurrent(existing)
    })()
  }, [])

  useEffect(() => {
    if (activeTab === 'sync') {
      fetchSyncJobs().then(setJobs).catch(() => {})
    }
  }, [activeTab])

  useEffect(() => {
    const onHash = () => setRoute(location.hash === '#/lookup' ? 'lookup' : 'home')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  async function saveProfile() {
    if (!validate(current)) return
    setSaving(true)
    setMessage(null)
    try {
      const saved = await upsertProfile(current)
      setProfiles(prev => {
        const idx = prev.findIndex(x => x.id === saved.id)
        if (idx === -1) return [...prev, saved]
        const copy = prev.slice()
        copy[idx] = saved
        return copy
      })
      setMessage({ type: 'success', text: 'Profil enregistré.' })
    } catch {
      setMessage({ type: 'error', text: 'Erreur lors de l\'enregistrement.' })
    } finally {
      setSaving(false)
    }
  }

  async function connect(provider: ProviderConnection['provider']) {
    const conn: ProviderConnection = { id: provider, provider }
    const saved = await upsertConnection(conn)
    setConnections(prev => {
      const idx = prev.findIndex(x => x.id === saved.id)
      if (idx === -1) return [...prev, saved]
      const copy = prev.slice()
      copy[idx] = saved
      return copy
    })
  }

  async function disconnect(provider: ProviderConnection['provider']) {
    await deleteConnection(provider)
    setConnections(prev => prev.filter(c => c.id !== provider))
  }

  async function doSync() {
    const providers = Array.from(connectedProviders).filter(p => p === 'google' || p === 'facebook')
    setSyncing(true)
    setMessage(null)
    try {
      const res = await triggerSync(current.id, providers)
      setSyncResult(res)
      setMessage({ type: 'success', text: 'Synchronisation lancée.' })
      const j = await fetchSyncJobs()
      setJobs(j)
    } catch {
      setMessage({ type: 'error', text: 'Erreur lors de la synchronisation.' })
    } finally {
      setSyncing(false)
    }
  }

  function validate(profile: CompanyProfile) {
    const next: { name?: string; websiteUrl?: string } = {}
    if (!profile.name.trim()) next.name = 'Le nom est requis.'
    if (profile.websiteUrl && profile.websiteUrl.trim()) {
      try {
        new URL(profile.websiteUrl)
      } catch {
        next.websiteUrl = 'URL invalide.'
      }
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  return (
    <div className="container">
      <div className="app-header">
        <div>
          <h1 className="app-title">OmniSN</h1>
          <p className="app-subtitle">Synchronisez votre profil vers Google et Facebook</p>
        </div>
        <div className="row" style={{gap: '0.5rem'}}>
          <a className="btn" href="#/lookup">Version gratuite</a>
          <button className="btn btn-accent" onClick={() => setActiveTab('sync')} disabled={!(profileValid && hasSyncProvider)}>Aller à Sync</button>
        </div>
      </div>
      {message && (
        <div className="card" style={{borderColor: message.type === 'error' ? '#EF4444' : message.type === 'success' ? '#16A34A' : '#3B82F6', background: '#FFFFFF'}}>
          <strong style={{marginRight: '0.5rem'}}>{message.type === 'error' ? 'Erreur' : message.type === 'success' ? 'Succès' : 'Info'}:</strong>
          <span>{message.text}</span>
        </div>
      )}
      {route === 'lookup' && <LookupPage />}

      {route === 'home' && (
      <div className="tabs">
        <button className={`tab ${activeTab === 'profile' ? 'tab-active' : ''}`} onClick={() => setActiveTab('profile')}>1. Profil</button>
        <button className={`tab ${activeTab === 'connections' ? 'tab-active' : ''} ${!profileValid ? 'tab-disabled' : ''}`} disabled={!profileValid} onClick={() => profileValid && setActiveTab('connections')}>2. Connexions</button>
        <button className={`tab ${activeTab === 'sync' ? 'tab-active' : ''} ${!(profileValid && hasSyncProvider) ? 'tab-disabled' : ''}`} disabled={!(profileValid && hasSyncProvider)} onClick={() => (profileValid && hasSyncProvider) && setActiveTab('sync')}>3. Sync</button>
      </div>
      )}

      {route === 'home' && activeTab === 'profile' && (
        <div className="card accent-card">
          <h2 className="section-title accent-text">Profil Entreprise</h2>
          <label>
            Name
            <input value={current.name} onChange={e => setCurrent({ ...current, name: e.target.value })} />
          </label>
          {errors.name && <div className="badge badge-warn" style={{marginBottom: '0.5rem'}}>{errors.name}</div>}
          <label>
            Description
            <textarea value={current.description ?? ''} onChange={e => setCurrent({ ...current, description: e.target.value })} />
          </label>
          <label>
            Website
            <input value={current.websiteUrl ?? ''} onChange={e => setCurrent({ ...current, websiteUrl: e.target.value })} />
          </label>
          {errors.websiteUrl && <div className="badge badge-warn" style={{marginBottom: '0.5rem'}}>{errors.websiteUrl}</div>}
        </div>
      )}

      {route === 'home' && activeTab === 'connections' && (
        <div className="card accent-card">
          <h2 className="section-title accent-text">Connexions</h2>
          <div className="row" style={{flexWrap: 'wrap'}}>
            {connectedProviders.has('google') ? (
              <button className="btn" onClick={() => disconnect('google')}>Disconnect Google</button>
            ) : (
              <button className="btn" onClick={() => connect('google')}>Connect Google</button>
            )}
            {connectedProviders.has('facebook') ? (
              <button className="btn" onClick={() => disconnect('facebook')}>Disconnect Facebook</button>
            ) : (
              <button className="btn" onClick={() => connect('facebook')}>Connect Facebook</button>
            )}
            {connectedProviders.has('instagram') ? (
              <button className="btn" onClick={() => disconnect('instagram')}>Disconnect Instagram</button>
            ) : (
              <button className="btn" onClick={() => connect('instagram')}>Connect Instagram</button>
            )}
            {connectedProviders.has('linkedin') ? (
              <button className="btn" onClick={() => disconnect('linkedin')}>Disconnect LinkedIn</button>
            ) : (
              <button className="btn" onClick={() => connect('linkedin')}>Connect LinkedIn</button>
            )}
            {connectedProviders.has('waze') ? (
              <button className="btn" onClick={() => disconnect('waze')}>Disconnect Waze</button>
            ) : (
              <button className="btn" onClick={() => connect('waze')}>Connect Waze</button>
            )}
          </div>
          <p style={{marginTop: '0.75rem'}}>Google et Facebook permettent la synchronisation du profil. Instagram/LinkedIn/Waze: à venir.</p>
        </div>
      )}

      {route === 'home' && activeTab === 'sync' && (
        <div className="card accent-card">
          <h2 className="section-title accent-text">Résultat</h2>
          {syncResult && (
            <pre>{JSON.stringify(syncResult, null, 2)}</pre>
          )}
          <h3 className="section-title" style={{borderBottom: 'none'}}>Historique</h3>
          <div>
            {jobs.length === 0 ? (
              <div className="badge">Aucun job</div>
            ) : (
              <ul style={{listStyle: 'none', padding: 0, margin: 0}}>
                {jobs.map((j) => (
                  <li key={j.id} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #E5E7EB'}}>
                    <span><strong className="accent-text">{j.provider}</strong> — {j.status}</span>
                    <span style={{opacity: 0.7, fontSize: '0.85rem'}}>{new Date(j.createdAt).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
      {route === 'home' && (
      <div className="action-bar">
        {activeTab === 'profile' && (
          <button className="btn btn-primary" onClick={saveProfile} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
        )}
        {activeTab === 'connections' && (
          <button className="btn" onClick={() => setActiveTab('sync')} disabled={!(profileValid && hasSyncProvider)}>Continuer vers Sync</button>
        )}
        {activeTab === 'sync' && (
          <button className="btn btn-accent" onClick={doSync} disabled={(!connectedProviders.has('google') && !connectedProviders.has('facebook')) || syncing}>{syncing ? 'Syncing...' : 'Sync Now'}</button>
        )}
      </div>
      )}
    </div>
  )
}

export default App
