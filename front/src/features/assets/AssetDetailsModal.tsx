import { assetImageUrl } from './api'
import type { Asset } from './types'
import { statusLabel } from './types'

export function AssetDetailsModal({ asset, onClose, onEdit, onDelete }: { asset: Asset; onClose: () => void; onEdit: () => void; onDelete: () => void }) {
  const statusClass = asset.status === 'ACTIVE' ? 'status-service' : asset.status === 'MAINTENANCE' ? 'status-maintenance' : 'status-retired'
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title">
    <div className="modal-top"><span className="eyebrow">FICHA DEL BIEN</span><button className="modal-close" onClick={onClose} aria-label="Cerrar">×</button></div>
    <span className="code-text">{asset.inventoryCode}</span><h2 id="detail-title">{asset.name}</h2><span className="category-tag">{asset.category}</span>
    <div className="qr-card">{asset.qrImagePath ? <img className="qr-image" src={assetImageUrl(asset.qrImagePath)} alt={`Código QR para ${asset.name}`}/> : <span className="empty-qr">No hay imagen QR cargada</span>}<span>Código QR registrado</span></div>
    <div className="detail-fields"><div><small>RESPONSABLE</small><strong>{asset.responsible}</strong></div><div><small>UBICACIÓN</small><strong>{asset.location}</strong></div><div><small>ESTADO</small><span className={`status-pill ${statusClass}`}><i/>{statusLabel[asset.status]}</span></div><div><small>CATEGORÍA</small><strong>{asset.category}</strong></div></div>
    <div className="modal-actions"><button className="secondary-button danger-button" onClick={onDelete}>Eliminar</button><button className="secondary-button" onClick={() => window.print()}>Imprimir ficha</button><button className="primary-button" onClick={onEdit}>Editar</button></div>
  </section></div>
}
