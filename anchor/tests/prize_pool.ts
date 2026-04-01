import * as anchor from '@coral-xyz/anchor'
import { Program } from '@coral-xyz/anchor'
import { PrizePool } from '../target/types/prize_pool'
import { Keypair, LAMPORTS_PER_SOL, PublicKey, SystemProgram } from '@solana/web3.js'
import { assert } from 'chai'

describe('prize_pool', () => {
  const provider = anchor.AnchorProvider.env()
  anchor.setProvider(provider)

  const program = anchor.workspace.PrizePool as Program<PrizePool>
  const admin = provider.wallet as anchor.Wallet
  const donor = Keypair.generate()
  const winner = Keypair.generate()

  const CASE_ID = 'durbar-hatya-kanda'

  let poolPda: PublicKey
  let poolBump: number

  before(async () => {
    ;[poolPda, poolBump] = PublicKey.findProgramAddressSync(
      [Buffer.from('prize_pool'), Buffer.from(CASE_ID)],
      program.programId
    )
    // Airdrop to donor and winner
    for (const kp of [donor, winner]) {
      const sig = await provider.connection.requestAirdrop(kp.publicKey, 2 * LAMPORTS_PER_SOL)
      await provider.connection.confirmTransaction(sig)
    }
  })

  it('initializes the prize pool', async () => {
    await program.methods
      .initializePool(CASE_ID)
      .accounts({ prizePool: poolPda, admin: admin.publicKey, systemProgram: SystemProgram.programId })
      .rpc()

    const pool = await program.account.prizePool.fetch(poolPda)
    assert.equal(pool.caseId, CASE_ID)
    assert.equal(pool.admin.toBase58(), admin.publicKey.toBase58())
    assert.equal(pool.isSolved, false)
    assert.equal(pool.winner, null)
    assert.equal(pool.totalLamports.toNumber(), 0)
  })

  it('accepts donations', async () => {
    const donateAmount = new anchor.BN(0.5 * LAMPORTS_PER_SOL)
    await program.methods
      .donate(donateAmount)
      .accounts({ prizePool: poolPda, donor: donor.publicKey, systemProgram: SystemProgram.programId })
      .signers([donor])
      .rpc()

    const pool = await program.account.prizePool.fetch(poolPda)
    assert.equal(pool.totalLamports.toNumber(), 0.5 * LAMPORTS_PER_SOL)

    const balance = await provider.connection.getBalance(poolPda)
    assert.isAbove(balance, 0.4 * LAMPORTS_PER_SOL)
  })

  it('rejects zero donations', async () => {
    try {
      await program.methods
        .donate(new anchor.BN(0))
        .accounts({ prizePool: poolPda, donor: donor.publicKey, systemProgram: SystemProgram.programId })
        .signers([donor])
        .rpc()
      assert.fail('Should have thrown')
    } catch (e: any) {
      assert.include(e.message, 'ZeroDonation')
    }
  })

  it('declares winner (admin only)', async () => {
    await program.methods
      .declareWinner(winner.publicKey)
      .accounts({ prizePool: poolPda, admin: admin.publicKey })
      .rpc()

    const pool = await program.account.prizePool.fetch(poolPda)
    assert.equal(pool.isSolved, true)
    assert.equal(pool.winner?.toBase58(), winner.publicKey.toBase58())
  })

  it('rejects declare_winner if already solved', async () => {
    try {
      await program.methods
        .declareWinner(winner.publicKey)
        .accounts({ prizePool: poolPda, admin: admin.publicKey })
        .rpc()
      assert.fail('Should have thrown')
    } catch (e: any) {
      assert.include(e.message, 'AlreadySolved')
    }
  })

  it('rejects donations after case is solved', async () => {
    try {
      await program.methods
        .donate(new anchor.BN(0.1 * LAMPORTS_PER_SOL))
        .accounts({ prizePool: poolPda, donor: donor.publicKey, systemProgram: SystemProgram.programId })
        .signers([donor])
        .rpc()
      assert.fail('Should have thrown')
    } catch (e: any) {
      assert.include(e.message, 'AlreadySolved')
    }
  })

  it('winner claims the prize', async () => {
    const balanceBefore = await provider.connection.getBalance(winner.publicKey)

    await program.methods
      .claimPrize()
      .accounts({ prizePool: poolPda, winner: winner.publicKey })
      .signers([winner])
      .rpc()

    const balanceAfter = await provider.connection.getBalance(winner.publicKey)
    assert.isAbove(balanceAfter, balanceBefore + 0.3 * LAMPORTS_PER_SOL)
  })

  it('rejects non-winner claim', async () => {
    const fakeWinner = Keypair.generate()
    try {
      await program.methods
        .claimPrize()
        .accounts({ prizePool: poolPda, winner: fakeWinner.publicKey })
        .signers([fakeWinner])
        .rpc()
      assert.fail('Should have thrown')
    } catch (e: any) {
      assert.include(e.message, 'NotWinner')
    }
  })
})
