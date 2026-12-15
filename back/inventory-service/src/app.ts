import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { resolve } from 'node:path'
import { handleErrors } from './modules/assets/asset.controller.js'
import { assetRouter } from './modules/assets/asset.routes.js'

export const app = express()
const allowedOrigins = (process.env.FRONTEND_URLS ?? process.env.FRONTEND_URL ?? 'http://localhost:5173')
  .split(',').map((origin) => origin.trim()).filter(Boolean)
app.use(cors({ origin: allowedOrigins }))
app.use(express.json())
app.use('/uploads', express.static(resolve(process.cwd(), 'uploads')))
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'inventory-service' }))
app.use('/api/assets', assetRouter)
app.use(handleErrors)
