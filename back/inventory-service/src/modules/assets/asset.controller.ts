import type { NextFunction, Request, Response } from 'express'
import { basename, resolve } from 'node:path'
import { unlink } from 'node:fs/promises'
import { Prisma } from '../../generated/prisma/client.js'
import { prisma } from '../../config/database.js'
import { assetInput } from './asset.schema.js'

const uploadDirectory = resolve(process.cwd(), 'uploads')

async function removeImage(imagePath?: string) {
  if (!imagePath?.startsWith('/uploads/')) return
  await unlink(resolve(uploadDirectory, basename(imagePath))).catch(() => undefined)
}

export async function listAssets(_req: Request, res: Response, next: NextFunction) {
  try {
    const assets = await prisma.asset.findMany({ orderBy: { createdAt: 'desc' } })
    res.json(assets)
  } catch (error) { next(error) }
}

export async function createAsset(req: Request, res: Response, next: NextFunction) {
  const parsed = assetInput.safeParse(req.body)
  if (!parsed.success) {
    if (req.file) await removeImage(`/uploads/${req.file.filename}`)
    return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Datos inválidos' })
  }
  if (!req.file) return res.status(400).json({ message: 'Selecciona la imagen del código QR.' })
  try {
    const asset = await prisma.asset.create({ data: { ...parsed.data, qrImagePath: `/uploads/${req.file.filename}` } })
    return res.status(201).json(asset)
  } catch (error) { await removeImage(`/uploads/${req.file.filename}`); return next(error) }
}

export async function updateAsset(req: Request, res: Response, next: NextFunction) {
  const id = req.params.id
  if (typeof id !== 'string') return res.status(400).json({ message: 'Identificador inválido.' })
  const parsed = assetInput.safeParse(req.body)
  if (!parsed.success) {
    if (req.file) await removeImage(`/uploads/${req.file.filename}`)
    return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Datos inválidos' })
  }
  try {
    const previous = await prisma.asset.findUnique({ where: { id } })
    if (!previous) return res.status(404).json({ message: 'No se encontró el bien solicitado.' })
    const asset = await prisma.asset.update({ where: { id }, data: { ...parsed.data, ...(req.file ? { qrImagePath: `/uploads/${req.file.filename}` } : {}) } })
    if (req.file) await removeImage(previous.qrImagePath)
    return res.json(asset)
  } catch (error) { if (req.file) await removeImage(`/uploads/${req.file.filename}`); return next(error) }
}

export async function deleteAsset(req: Request, res: Response, next: NextFunction) {
  const id = req.params.id
  if (typeof id !== 'string') return res.status(400).json({ message: 'Identificador inválido.' })
  try {
    const asset = await prisma.asset.delete({ where: { id } })
    await removeImage(asset.qrImagePath)
    return res.status(204).end()
  } catch (error) { return next(error) }
}

export function handleErrors(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof Error && error.name === 'MulterError') return res.status(400).json({ message: error.message })
  if (error instanceof Error && error.message === 'Solo se permiten imágenes PNG, JPG o WEBP.') return res.status(400).json({ message: error.message })
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    return res.status(409).json({ message: 'El código del bien ya está registrado.' })
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
    return res.status(404).json({ message: 'No se encontró el bien solicitado.' })
  }
  console.error(error)
  return res.status(500).json({ message: 'Ocurrió un error al procesar la solicitud.' })
}
