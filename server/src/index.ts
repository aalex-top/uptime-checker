import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import router from 'api/sites.js'
import Monitoring from 'services/monitoring.service.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

app.use('/api/sites', router)

Monitoring.start()

app.listen(PORT, () => {
	console.log(`🚀 Server is running at http://localhost:${PORT}`)
})
