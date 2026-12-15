import { useEffect, useState, type FormEvent } from 'react'
import type { Asset, AssetInput, AssetStatus } from './types'
import { assetImageUrl } from './api'

type Props = { asset?: Asset | null; onClose: () => void; onSave: (data: AssetInput, qrImage?: File) => Promise<void> }
const initial: AssetInput = { inventoryCode: '', name: '', category: '', responsible: '', location: '', status: 'ACTIVE' }

export function AssetFormModal({ asset, onClose, onSave }: Props) {
  const [form, setForm] = useState<AssetInput>(initial)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [qrImage, setQrImage] = useState<File>()
  const [preview, setPreview] = useState('')
  useEffect(() => {
    if (asset) setForm({ inventoryCode: asset.inventoryCode, name: asset.name, category: asset.category, responsible: asset.responsible, location: asset.location, status: asset.status })
    else setForm(initial)
    setQrImage(undefined)
    setPreview(asset?.qrImagePath ? assetImageUrl(asset.qrImagePath) : '')
  }, [asset])
  useEffect(() => {
    if (!qrImage) return
    const imageUrl = URL.createObjectURL(qrImage)
    setPreview(imageUrl)
    return () => URL.revokeObjectURL(imageUrl)
  }, [qrImage])
  const change = (field: keyof AssetInput, value: string) => setForm((current) => ({ ...current, [field]: value }))
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setSaving(true)
    try { await onSave(form, qrImage); onClose() } catch (reason) { setError(reason instanceof Error ? reason.message : 'No se pudo guardar.'); } finally { setSaving(false) }
  }
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="detail-modal form-modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
    <div className="modal-top"><span className="eyebrow">INVENTARIO INSTITUCIONAL</span><button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar">×</button></div>
    <h2 id="form-title">{asset ? 'Editar bien' : 'Agregar bien'}</h2><p className="form-intro">Completa los datos y selecciona la imagen del código QR que ya tienes.</p>
    <form className="asset-form" onSubmit={submit}>
      <label>Código del bien<input required maxLength={80} value={form.inventoryCode} onChange={(e) => change('inventoryCode', e.target.value)} placeholder="Ej. IND-2026-001"/></label>
      <label>Nombre del bien<input required maxLength={180} value={form.name} onChange={(e) => change('name', e.target.value)} placeholder="Ej. Portátil Lenovo"/></label>
      <label>Categoría<input required maxLength={100} value={form.category} onChange={(e) => change('category', e.target.value)} placeholder="Ej. Tecnología"/></label>
      <label className="full-field">Imagen del código QR<input required={!asset?.qrImagePath} type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setQrImage(e.target.files?.[0])}/><small className="field-hint">PNG, JPG o WEBP · máximo 5 MB{asset?.qrImagePath && ' · deja vacío para conservar la imagen actual'}</small>{preview && <img className="qr-upload-preview" src={preview} alt="Vista previa del código QR seleccionado"/>}</label>
      <label>Responsable<input required maxLength={160} value={form.responsible} onChange={(e) => change('responsible', e.target.value)} placeholder="Nombre de la persona responsable"/></label>
      <label>Ubicación<input required maxLength={180} value={form.location} onChange={(e) => change('location', e.target.value)} placeholder="Ej. Oficina administrativa"/></label>
      <label className="full-field">Estado<select value={form.status} onChange={(e) => change('status', e.target.value as AssetStatus)}><option value="ACTIVE">En servicio</option><option value="MAINTENANCE">En mantenimiento</option><option value="RETIRED">Dado de baja</option></select></label>
      {error && <p className="form-error full-field" role="alert">{error}</p>}
      <div className="modal-actions full-field"><button type="button" className="secondary-button" onClick={onClose}>Cancelar</button><button className="primary-button" disabled={saving}>{saving ? 'Guardando…' : asset ? 'Guardar cambios' : 'Guardar bien'}</button></div>
    </form>
  </section></div>
}
