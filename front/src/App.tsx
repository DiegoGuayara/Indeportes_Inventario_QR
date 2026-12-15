import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'
import { assetApi } from './features/assets/api'
import { AssetDetailsModal } from './features/assets/AssetDetailsModal'
import { AssetFormModal } from './features/assets/AssetFormModal'
import type { Asset, AssetInput } from './features/assets/types'
import { statusLabel } from './features/assets/types'

function App() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Todos')
  const [selected, setSelected] = useState<Asset | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Asset | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    try { setAssets(await assetApi.list()); setError('') }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'No se pudo conectar con el servicio de inventario.') }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { void refresh() }, [refresh])

  const filtered = useMemo(() => assets.filter((asset) => {
    const term = query.toLocaleLowerCase('es')
    return (filter === 'Todos' || statusLabel[asset.status] === filter) && `${asset.name} ${asset.inventoryCode} ${asset.responsible} ${asset.category} ${asset.location}`.toLocaleLowerCase('es').includes(term)
  }), [assets, query, filter])

  async function save(input: AssetInput, qrImage?: File) {
    if (editing) await assetApi.update(editing.id, input, qrImage)
    else {
      if (!qrImage) throw new Error('Selecciona la imagen del código QR.')
      await assetApi.create(input, qrImage)
    }
    setEditing(null)
    await refresh()
  }
  async function remove(asset: Asset) {
    if (!window.confirm(`¿Eliminar ${asset.name} (${asset.inventoryCode})?`)) return
    try { await assetApi.remove(asset.id); setSelected(null); await refresh() }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'No se pudo eliminar el bien.') }
  }

  const active = assets.filter((asset) => asset.status === 'ACTIVE').length
  const assigned = assets.filter((asset) => asset.responsible.trim()).length

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#inventario"><span className="brand-mark">⌗</span><span className="brand-name">INDEPORTES <small>GESTIÓN DE ACTIVOS</small></span></a>
      <div className="workspace-label">GESTIÓN</div>
      <nav className="main-nav" aria-label="Navegación principal"><span className="nav-item active">▦ &nbsp; Inventario <span className="nav-count">{assets.length}</span></span></nav>
      <div className="sidebar-bottom"><div className="sidebar-help"><span className="help-badge">?</span><div><strong>Inventario QR</strong><small>Bienes y responsables</small></div></div><div className="profile"><span className="profile-avatar">AD</span><span className="profile-text"><strong>Administrador</strong><small>Gestión de activos</small></span></div></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">Gestión <span>›</span><strong>Inventario</strong></div><div className="topbar-actions"><span className="service-label"><i/> CONECTADO AL SERVICIO</span><span className="top-avatar">AD</span></div></header>
      <section className="page-content">
        <div className="page-heading"><div><div className="eyebrow">PATRIMONIO INSTITUCIONAL</div><h1>Inventario de bienes</h1><p className="subtitle">Registra y consulta los bienes, sus códigos QR y responsables.</p></div><button className="primary-button" onClick={() => { setEditing(null); setShowForm(true) }}>＋ Agregar bien</button></div>

        {error && <div className="connection-error" role="alert"><strong>No se pudo cargar el inventario.</strong><span>{error}</span><button onClick={() => void refresh()}>Reintentar</button></div>}
        <div className="metrics-grid">
          <div className="metric-card"><div className="metric-top"><span>Total de bienes</span><span className="metric-icon blue-icon">▱</span></div><strong>{assets.length}</strong><small>Registrados en el inventario</small></div>
          <div className="metric-card"><div className="metric-top"><span>En servicio</span><span className="metric-icon green-icon">✓</span></div><strong>{active}</strong><small>De {assets.length} bienes registrados</small></div>
          <div className="metric-card"><div className="metric-top"><span>Con responsable</span><span className="metric-icon violet-icon">♙</span></div><strong>{assigned}</strong><small>{assets.length - assigned} sin responsable</small></div>
          <div className="metric-card"><div className="metric-top"><span>Con imagen QR</span><span className="metric-icon amber-icon">⌗</span></div><strong>{assets.filter((asset) => asset.qrImagePath).length}</strong><small>Imagen guardada por bien</small></div>
        </div>

        <section className="inventory-panel">
          <div className="panel-heading"><div><h2>Bienes registrados</h2><p>Los datos se guardan en la base de datos MySQL del servicio.</p></div></div>
          <div className="toolbar"><label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nombre, código o responsable..." aria-label="Buscar bienes"/></label><div className="filter-wrap"><span>Estado:</span><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filtrar por estado"><option>Todos</option><option>En servicio</option><option>En mantenimiento</option><option>Dado de baja</option></select></div></div>
          <div className="table-scroll"><table><thead><tr><th>BIEN</th><th>CÓDIGO</th><th>RESPONSABLE</th><th>UBICACIÓN</th><th>ESTADO</th><th>QR</th><th/></tr></thead><tbody>
            {filtered.map((asset, index) => <tr key={asset.id} onClick={() => setSelected(asset)} tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter') setSelected(asset) }}><td><div className="item-cell"><span className={`item-icon ${['blue','violet','green','amber'][index % 4]}`}>▱</span><span><strong>{asset.name}</strong><small>{asset.category}</small></span></div></td><td><span className="code-text">{asset.inventoryCode}</span></td><td>{asset.responsible}</td><td className="location-cell">{asset.location}</td><td><span className={`status-pill ${asset.status === 'ACTIVE' ? 'status-service' : asset.status === 'MAINTENANCE' ? 'status-maintenance' : 'status-retired'}`}><i/>{statusLabel[asset.status]}</span></td><td><button className="qr-link" onClick={(event) => { event.stopPropagation(); setSelected(asset) }}>Ver QR</button></td><td><button className="row-more" aria-label={`Editar ${asset.name}`} onClick={(event) => { event.stopPropagation(); setEditing(asset); setShowForm(true) }}>•••</button></td></tr>)}
          </tbody></table></div>
          {loading && <div className="empty-state">Cargando bienes…</div>}
          {!loading && !error && filtered.length === 0 && <div className="empty-state"><strong>{assets.length ? 'No encontramos bienes' : 'Aún no has agregado bienes'}</strong><span>{assets.length ? 'Prueba otra búsqueda o cambia el filtro.' : 'Usa “Agregar bien” para registrar el primero.'}</span></div>}
          <div className="table-footer"><span>Mostrando <strong>{filtered.length}</strong> de <strong>{assets.length}</strong> bienes</span></div>
        </section>
        <footer className="page-footer"><span>Indeportes · Sistema de gestión de activos</span><span><i/> Servicio de inventario</span></footer>
      </section>
    </main>
    {showForm && <AssetFormModal asset={editing} onClose={() => { setShowForm(false); setEditing(null) }} onSave={save}/>}
    {selected && <AssetDetailsModal asset={selected} onClose={() => setSelected(null)} onEdit={() => { setEditing(selected); setSelected(null); setShowForm(true) }} onDelete={() => void remove(selected)}/>}
  </div>
}

export default App
