export type AssetStatus = 'ACTIVE' | 'MAINTENANCE' | 'RETIRED'

export type Asset = {
  id: string
  inventoryCode: string
  name: string
  category: string
  qrImagePath: string
  responsible: string
  location: string
  status: AssetStatus
  createdAt: string
  updatedAt: string
}

export type AssetInput = Pick<Asset, 'inventoryCode' | 'name' | 'category' | 'responsible' | 'location' | 'status'>

export const statusLabel: Record<AssetStatus, string> = {
  ACTIVE: 'En servicio',
  MAINTENANCE: 'En mantenimiento',
  RETIRED: 'Dado de baja',
}
