import { mkdirSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { resolve } from 'node:path'
import multer from 'multer'

const uploadDirectory = resolve(process.cwd(), 'uploads')
mkdirSync(uploadDirectory, { recursive: true })

const extensions: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
}

export const qrImageUpload = multer({
  storage: multer.diskStorage({
    destination: uploadDirectory,
    filename: (_req, file, callback) => callback(null, `${randomUUID()}${extensions[file.mimetype] ?? ''}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!extensions[file.mimetype]) return callback(new Error('Solo se permiten imágenes PNG, JPG o WEBP.'))
    callback(null, true)
  },
})
