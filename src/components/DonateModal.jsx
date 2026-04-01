import { useState } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { donateSol } from '../lib/solana.js'
import s from './DonateModal.module.css'

export default function DonateModal({ caseId, onClose, onSuccess }) {
  const { connected, publicKey, wallet } = useWallet()
  const [amount, setAmount] = useState('0.1')
  const [status, setStatus] = useState('idle') // idle | pending | success | error
  const [txSig, setTxSig] = useState(null)
  const [error, setError] = useState(null)

  async function handleDonate() {
    if (!connected || !wallet) return
    const sol = parseFloat(amount)
    if (!sol || sol <= 0) return

    setStatus('pending')
    setError(null)

    try {
      const sig = await donateSol(wallet.adapter, caseId, sol)
      setTxSig(sig)
      setStatus('success')
      if (onSuccess) onSuccess(sol)
    } catch (e) {
      setError(e.message || 'Transaction failed')
      setStatus('error')
    }
  }

  return (
    <div className={s.overlay} onClick={onClose}>
      <div className={s.modal} onClick={e => e.stopPropagation()}>
        <div className={s.header}>
          <p className={s.label}>Donate to Prize Pool</p>
          <button className={s.closeBtn} onClick={onClose}>×</button>
        </div>

        <p className={s.caseRef}>{caseId}</p>

        {!connected ? (
          <p className={s.notice}>Connect your wallet first to donate.</p>
        ) : status === 'success' ? (
          <div className={s.successBlock}>
            <p className={s.successMsg}>Donation confirmed</p>
            <p className={s.txSig}>TX: {txSig?.slice(0, 20)}…</p>
            <a
              href={`https://explorer.solana.com/tx/${txSig}?cluster=devnet`}
              target="_blank"
              rel="noreferrer"
              className={s.explorerLink}
            >
              View on Explorer ↗
            </a>
          </div>
        ) : (
          <>
            <div className={s.inputRow}>
              <label className={s.inputLabel}>Amount (SOL)</label>
              <input
                className={s.input}
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                disabled={status === 'pending'}
              />
            </div>

            <p className={s.devnetNote}>⚠ Devnet only — use devnet SOL for testing</p>

            {error && <p className={s.errorMsg}>{error}</p>}

            <div className={s.actions}>
              <button className={s.cancelBtn} onClick={onClose} disabled={status === 'pending'}>
                Cancel
              </button>
              <button
                className={s.donateBtn}
                onClick={handleDonate}
                disabled={status === 'pending' || !amount || parseFloat(amount) <= 0}
              >
                {status === 'pending' ? 'Confirming…' : `Donate ${amount || '0'} SOL`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
