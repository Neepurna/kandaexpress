import { Router } from 'express'
import Anthropic from '@anthropic-ai/sdk'

const router = Router()
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

router.post('/', async (req, res) => {
  try {
    const { systemPrompt, messages } = req.body

    if (!Array.isArray(messages) || typeof systemPrompt !== 'string') {
      return res.status(400).json({ error: 'Invalid payload: systemPrompt (string) and messages (array) required' })
    }

    if (messages.length > 60) {
      return res.status(400).json({ error: 'Too many messages in session' })
    }

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: systemPrompt,
      messages,
    })

    const text = response.content?.[0]?.text || ''
    res.json({ text })
  } catch (err) {
    console.error('[judge route]', err.message)
    res.status(500).json({ error: err.message || 'Judge API error' })
  }
})

export default router
