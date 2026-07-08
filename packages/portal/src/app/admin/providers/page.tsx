'use client'
import { useState } from 'react'

const PROVIDER_LOGOS: Record<string, string> = {
  openai: '🤖', anthropic: '🧠', ollama: '🦙',
}

const DEFAULT_MODELS: Record<string, string> = {
  openai: 'gpt-4o', anthropic: 'claude-3-opus', ollama: 'llama3',
}

export default function ProvidersPage() {
  const [providers, setProviders] = useState([
    { name: 'openai', apiKey: '', baseUrl: '', model: 'gpt-4o', isActive: false, priority: 1 },
    { name: 'anthropic', apiKey: '', baseUrl: '', model: 'claude-3-opus', isActive: false, priority: 2 },
    { name: 'ollama', apiKey: '', baseUrl: 'http://localhost:11434', model: 'llama3', isActive: false, priority: 3 },
  ])

  const toggle = (name: string) => {
    setProviders(prev => prev.map(p => p.name === name ? { ...p, isActive: !p.isActive } : p))
  }

  const update = (name: string, field: string, value: string | number) => {
    setProviders(prev => prev.map(p => p.name === name ? { ...p, [field]: value } : p))
  }

  const save = async () => {
    const active = providers.filter(p => p.isActive)
    for (const p of active) {
      try {
        await fetch('/api/admin/plugins/activate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Tenant': 'lit_house' },
          body: JSON.stringify({ tenant: 'lit_house', plugins: ['ai'] }),
        })
      } catch (err) {
        console.error('Failed to activate provider plugin:', err)
      }
    }
    alert('Настройки сохранены (локально)')
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-bold text-foreground mb-2">AI-провайдеры</h1>
      <p className="text-sm text-muted-foreground mb-6">Подключите один или несколько LLM-провайдеров</p>

      <div className="space-y-4">
        {providers.map(p => (
          <div key={p.name} className={`bg-card border rounded-xl p-5 transition ${p.isActive ? 'border-amber-accent' : 'border-border opacity-60'}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{PROVIDER_LOGOS[p.name]}</span>
                <div>
                  <h3 className="font-semibold text-foreground capitalize">{p.name}</h3>
                  <p className="text-xs text-muted-foreground">{p.name === 'openai' ? 'api.openai.com' : p.name === 'anthropic' ? 'api.anthropic.com' : 'localhost:11434'}</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={p.isActive} onChange={() => toggle(p.name)} className="sr-only peer" />
                <div className="w-9 h-5 bg-muted rounded-full peer peer-checked:bg-amber-accent after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
              </label>
            </div>

            {p.isActive && (
              <div className="space-y-3">
                {p.name !== 'ollama' && (
                  <input value={p.apiKey} onChange={e => update(p.name, 'apiKey', e.target.value)}
                    placeholder={`${p.name === 'openai' ? 'sk-...' : 'sk-ant-...'}`}
                    className="w-full p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none focus:ring-1 focus:ring-amber-accent" />
                )}
                {p.name === 'ollama' && (
                  <input value={p.baseUrl} onChange={e => update(p.name, 'baseUrl', e.target.value)}
                    placeholder="http://localhost:11434"
                    className="w-full p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none focus:ring-1 focus:ring-amber-accent" />
                )}
                <input value={p.model} onChange={e => update(p.name, 'model', e.target.value)}
                  placeholder={DEFAULT_MODELS[p.name]}
                  className="w-full p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none focus:ring-1 focus:ring-amber-accent" />
              </div>
            )}
          </div>
        ))}
      </div>

      <button onClick={save}
        className="mt-6 w-full py-3 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition">
        Сохранить настройки
      </button>
    </div>
  )
}
