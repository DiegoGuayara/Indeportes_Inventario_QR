import { z } from 'zod'

export const assetInput = z.object({
  inventoryCode: z.string().trim().min(1, 'El código del bien es obligatorio').max(80),
  name: z.string().trim().min(1, 'El nombre del bien es obligatorio').max(180),
  category: z.string().trim().min(1, 'La categoría es obligatoria').max(100),
  responsible: z.string().trim().min(1, 'El responsable es obligatorio').max(160),
  location: z.string().trim().min(1, 'La ubicación es obligatoria').max(180),
  status: z.enum(['ACTIVE', 'MAINTENANCE', 'RETIRED']),
})
