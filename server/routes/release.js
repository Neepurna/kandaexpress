import { Router } from 'express'
import { Connection, Keypair, PublicKey } from '@solana/web3.js'
import * as anchor from '@coral-xyz/anchor'
import bs58 from 'bs58'
import { createRequire } from 'module'

const router = Router()

const QUALIFYING_VERDICTS = [
  'CONSPIRACY ESTABLISHED',
  'GUILTY',
]

function loadIdl() {
  try {
    const require = createRequire(import.meta.url)
    return require('./prize_pool_idl.json')
  } catch {
    return null
  }
}

router.post('/', async (req, res) => {
  try {
    const { caseId, winnerPubkey, verdict } = req.body

    if (!caseId || !winnerPubkey || !verdict) {
      return res.status(400).json({ error: 'caseId, winnerPubkey, and verdict are required' })
    }

    const qualifies = QUALIFYING_VERDICTS.some(v => verdict.toUpperCase().includes(v))
    if (!qualifies) {
      return res.status(400).json({ error: 'Verdict does not qualify for prize release' })
    }

    const idl = loadIdl()
    if (!idl) {
      return res.status(503).json({ error: 'Prize pool program IDL not loaded — deploy Anchor program first' })
    }

    if (!process.env.ADMIN_KEYPAIR_BASE58 || !process.env.PRIZE_POOL_PROGRAM_ID) {
      return res.status(503).json({ error: 'Blockchain not configured — set ADMIN_KEYPAIR_BASE58 and PRIZE_POOL_PROGRAM_ID' })
    }

    const adminBytes = bs58.decode(process.env.ADMIN_KEYPAIR_BASE58)
    const adminKeypair = Keypair.fromSecretKey(adminBytes)

    const connection = new Connection(
      process.env.SOLANA_RPC || 'https://api.devnet.solana.com',
      'confirmed'
    )

    const wallet = new anchor.Wallet(adminKeypair)
    const provider = new anchor.AnchorProvider(connection, wallet, { commitment: 'confirmed' })
    const programId = new PublicKey(process.env.PRIZE_POOL_PROGRAM_ID)
    const program = new anchor.Program(idl, programId, provider)

    const [poolPda] = PublicKey.findProgramAddressSync(
      [Buffer.from('prize_pool'), Buffer.from(caseId)],
      programId
    )

    const winner = new PublicKey(winnerPubkey)
    const tx = await program.methods
      .declareWinner(winner)
      .accounts({ prizePool: poolPda, admin: adminKeypair.publicKey })
      .rpc()

    res.json({ signature: tx, winner: winnerPubkey })
  } catch (err) {
    console.error('[release route]', err.message)
    res.status(500).json({ error: err.message || 'Release prize error' })
  }
})

export default router
