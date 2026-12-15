import { app } from './app.js'
import { prisma } from './config/database.js'

const port = Number(process.env.PORT ?? 3001)
const server = app.listen(port, () => console.log(`Inventory service listening on http://localhost:${port}`))

async function shutdown() {
  server.close()
  await prisma.$disconnect()
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
