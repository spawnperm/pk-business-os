'use client'
import { useState } from 'react'

const TENANTS = [
  { key: 'lit_house', name: 'Литературный дом', domain: 'litdom.ru', status: 'active', plugins: 3 },
  { key: 'school_portal', name: 'Школьный портал', domain: 'school.litdom.ru', status: 'trial', plugins: 1 },
]

export default function TenantsPage() {
  const [tenants, setTenants] = useState(TENANTS)
  const [showForm, setShowForm] = useState(false)
  const [newTenant, setNewTenant] = useState({ name: '', key: '', domain: '' })

  const addTenant = async () => {
    if (!newTenant.name || !newTenant.key) return
    try {
      const res = await fetch('/api/admin/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Tenant': 'lit_house' },
        body: JSON.stringify({ key: newTenant.key, name: newTenant.name, domain: newTenant.domain || undefined, schema: newTenant.key + '_data' }),
      })
      if (res.ok) {
        setTenants(prev => [...prev, { ...newTenant, status: 'active', plugins: 0 }])
      }
    } catch (err) {
      console.error('Failed to create tenant via API:', err)
    } // fallback: add locally
    setTenants(prev => {
      if (prev.find(t => t.key === newTenant.key)) return prev
      return [...prev, { ...newTenant, status: 'active', plugins: 0 }]
    })
    setNewTenant({ name: '', key: '', domain: '' })
    setShowForm(false)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Федерация музеев</h1>
          <p className="text-sm text-muted-foreground mt-1">Управление порталами-участниками</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition">
          {showForm ? 'Отмена' : '+ Новый портал'}
        </button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-xl p-5 mb-6 space-y-3">
          <h2 className="font-semibold text-foreground">Создать портал</h2>
          <input value={newTenant.name} onChange={e => setNewTenant(p => ({ ...p, name: e.target.value }))}
            placeholder="Название музея" className="w-full p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none" />
          <input value={newTenant.key} onChange={e => setNewTenant(p => ({ ...p, key: e.target.value }))}
            placeholder="Ключ (например: perm_museum)" className="w-full p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none" />
          <input value={newTenant.domain} onChange={e => setNewTenant(p => ({ ...p, domain: e.target.value }))}
            placeholder="Домен (необязательно)" className="w-full p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none" />
          <button onClick={addTenant} className="px-6 py-2 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition">
            Создать
          </button>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left px-5 py-3 font-medium text-foreground">Портал</th>
                <th className="text-left px-5 py-3 font-medium text-foreground hidden md:table-cell">Домен</th>
                <th className="text-left px-5 py-3 font-medium text-foreground">Статус</th>
                <th className="text-left px-5 py-3 font-medium text-foreground hidden md:table-cell">Плагины</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map(t => (
                <tr key={t.key} className="border-b border-border last:border-0 hover:bg-muted/30 transition">
                  <td className="px-5 py-4">
                    <div className="font-medium text-foreground">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.key}</div>
                  </td>
                  <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">{t.domain}</td>
                  <td className="px-5 py-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${t.status === 'active' ? 'bg-green-500/10 text-green-600' : 'bg-yellow-500/10 text-yellow-600'}`}>
                      {t.status === 'active' ? 'Активен' : 'Триал'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">{t.plugins}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 bg-card border border-border rounded-xl p-5">
        <h2 className="font-semibold text-foreground mb-2">API endpoints</h2>
        <div className="text-xs text-muted-foreground font-mono space-y-1">
          <div>POST /api/v1/admin/tenants — создать портал</div>
          <div>GET /api/v1/admin/tenants — список порталов</div>
          <div>POST /api/v1/admin/plugins/register — установить плагины</div>
          <div>POST /api/v1/admin/plugins/activate — активировать плагин для портала</div>
        </div>
      </div>
    </div>
  )
}
