import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js'
import * as anchor from '@coral-xyz/anchor'
import IDL_JSON from './anchor-idl.json'

const RPC = import.meta.env.VITE_SOLANA_RPC || 'https://api.devnet.solana.com'
const PROGRAM_ID_STR = import.meta.env.VITE_PROGRAM_ID

export function getConnection() {
  return new Connection(RPC, 'confirmed')
}

export function getProgramId() {
  if (!PROGRAM_ID_STR) return null
  try { return new PublicKey(PROGRAM_ID_STR) } catch { return null }
}

export function getPoolPda(caseId) {
  const programId = getProgramId()
  if (!programId) return null
  const [pda] = PublicKey.findProgramAddressSync(
    [Buffer.from('prize_pool'), Buffer.from(caseId)],
    programId
  )
  return pda
}

function loadIdl() {
  if (IDL_JSON.__placeholder) return null
  return IDL_JSON
}

export async function fetchPoolState(caseId) {
  try {
    const programId = getProgramId()
    if (!programId) return null

    const pda = getPoolPda(caseId)
    if (!pda) return null

    const idl = loadIdl()
    if (!idl) return null

    const connection = getConnection()
    const provider = new anchor.AnchorProvider(
      connection,
      { publicKey: PublicKey.default, signTransaction: async (tx) => tx, signAllTransactions: async (txs) => txs },
      { commitment: 'confirmed' }
    )
    const program = new anchor.Program(idl, programId, provider)
    const pool = await program.account.prizePool.fetch(pda)

    return {
      totalSol: pool.totalLamports.toNumber() / LAMPORTS_PER_SOL,
      isSolved: pool.isSolved,
      winner: pool.winner?.toBase58() || null,
      caseId: pool.caseId,
    }
  } catch {
    return null
  }
}

export async function donateSol(wallet, caseId, amountSol) {
  const programId = getProgramId()
  if (!programId) throw new Error('Program not configured')

  const idl = await loadIdl()
  if (!idl) throw new Error('IDL not found — run anchor build and copy IDL')

  const connection = getConnection()
  const provider = new anchor.AnchorProvider(connection, wallet, { commitment: 'confirmed' })
  const program = new anchor.Program(idl, programId, provider)
  const pda = getPoolPda(caseId)

  const lamports = new anchor.BN(Math.floor(amountSol * LAMPORTS_PER_SOL))
  return program.methods
    .donate(lamports)
    .accounts({
      prizePool: pda,
      donor: wallet.publicKey,
      systemProgram: anchor.web3.SystemProgram.programId,
    })
    .rpc()
}

export async function claimPrize(wallet, caseId) {
  const programId = getProgramId()
  if (!programId) throw new Error('Program not configured')

  const idl = await loadIdl()
  if (!idl) throw new Error('IDL not found')

  const connection = getConnection()
  const provider = new anchor.AnchorProvider(connection, wallet, { commitment: 'confirmed' })
  const program = new anchor.Program(idl, programId, provider)
  const pda = getPoolPda(caseId)

  return program.methods
    .claimPrize()
    .accounts({ prizePool: pda, winner: wallet.publicKey })
    .rpc()
}
