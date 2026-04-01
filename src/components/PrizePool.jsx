import { useEffect, useState } from 'react'
import { fetchPoolState } from '../lib/solana.js'
import s from './PrizePool.module.css'

export default function PrizePool({ caseId }) {
  const [pool, setPool] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const state = await fetchPoolState(caseId)
      if (!cancelled) {
        setPool(state)
        setLoading(false)
      }
    }

    load()
    const interval = setInterval(load, 30000)
    return () => { cancelled = true; clearInterval(interval) }
  }, [caseId])

  if (loading) {
    return (
      <div className={s.wrap}>
        <span className={s.label}>Prize Pool</span>
        <span className={s.amount}>—</span>
      </div>
    )
  }

  if (!pool) {
    return (
      <div className={s.wrap}>
        <span className={s.label}>Prize Pool</span>
        <span className={s.amountMuted}>Not initialized</span>
      </div>
    )
  }

  return (
    <div className={s.wrap}>
      <span className={s.label}>Prize Pool</span>
      {pool.isSolved ? (
        <span className={s.solved}>SOLVED</span>
      ) : (
        <>
          <span className={`${s.pulseDot}`} />
          <span className={s.amount}>{pool.totalSol.toFixed(3)} SOL</span>
        </>
      )}
    </div>
  )
}
