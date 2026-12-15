import 'dotenv/config'
import { PrismaMariaDb } from '@prisma/adapter-mariadb'
import { PrismaClient } from '../generated/prisma/client.js'

const connectionUrl = new URL(process.env.DATABASE_URL ?? 'mysql://inventario:inventario@localhost:3307/inventario')

const adapter = new PrismaMariaDb({
  host: connectionUrl.hostname,
  port: Number(connectionUrl.port || 3306),
  user: decodeURIComponent(connectionUrl.username),
  password: decodeURIComponent(connectionUrl.password),
  database: decodeURIComponent(connectionUrl.pathname.replace(/^\//, '')),
  connectionLimit: 5,
})

export const prisma = new PrismaClient({ adapter })
