import 'dotenv/config'
import { PrismaMariaDb } from '@prisma/adapter-mariadb'
import { PrismaClient } from '../generated/prisma/client.js'

const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST ?? 'localhost',
  port: Number(process.env.DATABASE_PORT ?? 3306),
  user: process.env.DATABASE_USER ?? 'inventario',
  password: process.env.DATABASE_PASSWORD ?? 'inventario',
  database: process.env.DATABASE_NAME ?? 'inventario',
  connectionLimit: 5,
})

export const prisma = new PrismaClient({ adapter })
