import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import judgeRouter from './routes/judge.js'
import releaseRouter from './routes/release.js'

const app = express()
const PORT = process.env.PORT || 3001

const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:4173',
  ...(process.env.PRODUCTION_ORIGIN ? [process.env.PRODUCTION_ORIGIN] : []),
]

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true)
    cb(new Error('Not allowed by CORS'))
  }
}))

app.use(express.json())

app.use('/api/judge', judgeRouter)
app.use('/api/release-prize', releaseRouter)

app.get('/api/health', (_req, res) => res.json({ ok: true }))

app.listen(PORT, () => {
  console.log(`[kanda-server] running on port ${PORT}`)
})
