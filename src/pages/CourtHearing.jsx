import { useState, useRef, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useWallet } from '@solana/wallet-adapter-react'
import Topbar from '../components/Topbar.jsx'
import WalletButton from '../components/WalletButton.jsx'
import { useGameStore } from '../lib/store.js'
import { callJudge, callReleasePrize, JUDGE_SYSTEM_PROMPT } from '../lib/api.js'
import { claimPrize, fetchPoolState } from '../lib/solana.js'
import { EVIDENCE } from '../data/cases.js'
import s from './CourtHearing.module.css'

const PHASES = ['Session opened', 'Opening statement', 'Cross-examination', 'Deliberation', 'Verdict']

const QUICK = [
  { label: 'Challenge official verdict', text: 'The official verdict is flawed. I present evidence of multiple shooters, security breaches, and a suspicious beneficiary.' },
  { label: 'Support official verdict',   text: 'The evidence supports Crown Prince Dipendra as the sole perpetrator, consistent with the commission report.' },
  { label: 'Request remand',             text: 'The evidence is insufficient for a definitive conclusion. I request the case be remanded for further investigation.' },
]

function deriveVerdict(text) {
  const up = text.toUpperCase()
  if (up.includes('VERDICT:') || up.includes('THIS COURT FINDS') || up.includes('COURT DELIVERS') || up.includes('I FIND')) {
    if (up.includes('GUILTY') || up.includes('SOLE PERPETRATOR')) return 'GUILTY — DIPENDRA'
    if (up.includes('CONSPIRACY'))                                   return 'CONSPIRACY ESTABLISHED'
    if (up.includes('REMAND'))                                       return 'CASE REMANDED'
    return 'INSUFFICIENT EVIDENCE'
  }
  return null
}

function isSolvingVerdict(stamp) {
  if (!stamp) return false
  return stamp.includes('CONSPIRACY') || stamp.includes('GUILTY')
}

function shortAddr(addr) {
  if (!addr) return ''
  return addr.slice(0, 6) + '…' + addr.slice(-4)
}

export default function CourtHearing() {
  const { caseId } = useParams()
  const nav = useNavigate()
  const transcriptRef = useRef(null)
  const inputRef = useRef(null)
  const { connected, publicKey, wallet } = useWallet()

  const { courtHistory, addCourtMessage, clearCourtHistory, verdicts, setVerdict, prizeReleased, markPrizeReleased } = useGameStore()
  const history = courtHistory[caseId] || []
  const existingVerdict = verdicts[caseId]
  const isPrizeReleased = prizeReleased[caseId] || false

  const [input, setInput] = useState('')
  const [cited, setCited] = useState([])
  const [thinking, setThinking] = useState(false)
  const [phase, setPhase] = useState(existingVerdict ? 4 : Math.min(1 + Math.floor(history.length / 2), 3))
  const [verdict, setLocalVerdict] = useState(existingVerdict || null)
  const [apiError, setApiError] = useState('')
  const [showQuick, setShowQuick] = useState(history.length === 0)

  // Solana prize state
  const [releaseStatus, setReleaseStatus] = useState('idle') // idle | pending | done | error
  const [claimStatus, setClaimStatus] = useState('idle')
  const [poolState, setPoolState] = useState(null)
  const [solanaError, setSolanaError] = useState(null)

  const currentVerdict = verdict || existingVerdict
  const solanaEligible = isSolvingVerdict(currentVerdict?.stamp)

  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight
    }
  }, [history, thinking, verdict])

  useEffect(() => {
    if (!solanaEligible) return
    fetchPoolState(caseId).then(setPoolState)
  }, [caseId, solanaEligible])

  function toggleCite(name) {
    setCited(prev => prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name])
  }

  async function submit() {
    const text = input.trim()
    if (!text || thinking) return
    setApiError('')
    setShowQuick(false)

    const userMsg = cited.length
      ? `${text}\n\n[Evidence cited: ${cited.join(', ')}]`
      : text

    addCourtMessage(caseId, { role: 'user', content: userMsg, display: text, cited: [...cited] })
    setInput('')
    setCited([])
    setThinking(true)

    const newHistory = [...history, { role: 'user', content: userMsg }]
    const newPhase = Math.min(phase + (phase < 3 ? 1 : 0), 3)
    setPhase(newPhase)

    try {
      const reply = await callJudge(JUDGE_SYSTEM_PROMPT, newHistory)
      addCourtMessage(caseId, { role: 'assistant', content: reply, display: reply })

      const v = deriveVerdict(reply)
      if (v || newHistory.length >= 10) {
        const stamp = v || 'INSUFFICIENT EVIDENCE'
        setPhase(4)
        const verdictData = { stamp, reason: 'Verdict delivered by the Supreme Court AI Judge. See full reasoning in the session transcript.' }
        setVerdict(caseId, verdictData)
        setLocalVerdict(verdictData)
      } else if (newHistory.length >= 5) {
        setPhase(3)
      }
    } catch (err) {
      setApiError(`Connection error: ${err.message}`)
    } finally {
      setThinking(false)
      inputRef.current?.focus()
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() }
  }

  function resetSession() {
    clearCourtHistory(caseId)
    setLocalVerdict(null)
    setPhase(1)
    setShowQuick(true)
    setApiError('')
  }

  async function handleReleasePrize() {
    if (!connected || !publicKey) return
    setReleaseStatus('pending')
    setSolanaError(null)
    try {
      await callReleasePrize(caseId, publicKey.toBase58(), currentVerdict.stamp)
      markPrizeReleased(caseId)
      setReleaseStatus('done')
      const updated = await fetchPoolState(caseId)
      setPoolState(updated)
    } catch (e) {
      setSolanaError(e.message)
      setReleaseStatus('error')
    }
  }

  async function handleClaimPrize() {
    if (!connected || !wallet) return
    setClaimStatus('pending')
    setSolanaError(null)
    try {
      await claimPrize(wallet.adapter, caseId)
      setClaimStatus('done')
    } catch (e) {
      setSolanaError(e.message)
      setClaimStatus('idle')
    }
  }

  const isWinner = poolState?.winner && publicKey && poolState.winner === publicKey.toBase58()

  return (
    <div className={s.page}>
      <Topbar
        backTo={`/case/${caseId}`}
        backLabel="Board"
        rightContent={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className={s.sessionBadge}>Session active</span>
            <WalletButton />
          </div>
        }
      />

      <div className={s.courtHeader}>
        <div className={s.seal}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <circle cx="11" cy="11" r="9" stroke="rgba(240,230,200,0.3)" strokeWidth="0.8"/>
            <path d="M11 4v14M4 11h14" stroke="rgba(240,230,200,0.2)" strokeWidth="0.6"/>
            <circle cx="11" cy="11" r="3" stroke="rgba(240,230,200,0.4)" strokeWidth="0.8"/>
          </svg>
        </div>
        <p className={s.courtName}>Supreme Court of Nepal · AI Judicial Panel</p>
        <p className={s.courtCase}>Case No. 2001-NP-08 · Durbar Hatya Kanda · Open Session</p>
      </div>

      <div className={s.layout}>
        {/* Sidebar */}
        <aside className={s.sidebar}>
          <div>
            <p className={s.sideLabel}>Evidence vault</p>
            {EVIDENCE.slice(0, 8).map(ev => (
              <div
                key={ev.id}
                className={`${s.chip} ${cited.includes(ev.title) ? s.chipCited : ''}`}
                onClick={() => toggleCite(ev.title)}
              >
                <span className={s.citeDot} />
                <span className={s.chipTitle}>{ev.title}</span>
              </div>
            ))}
          </div>
          <div>
            <p className={s.sideLabel}>Hearing phases</p>
            <div className={s.phaseTrack}>
              {PHASES.map((ph, i) => (
                <div key={ph} className={`${s.phaseItem} ${i < phase ? s.phaseDone : i === phase ? s.phaseActive : ''}`}>
                  <span className={`${s.phaseDot} ${i < phase ? s.dotDone : i === phase ? s.dotActive : ''}`} />
                  {ph}
                </div>
              ))}
            </div>
            {(verdict || existingVerdict) && (
              <button className={s.resetBtn} onClick={resetSession}>New session ↺</button>
            )}
          </div>
        </aside>

        {/* Main */}
        <div className={s.main}>
          <div className={s.transcript} ref={transcriptRef}>
            <div className={s.msg}>
              <div className={s.msgHeader}>
                <span className={`${s.sender} ${s.senderSystem}`}>System</span>
                <span className={s.msgTime}>Session 001</span>
              </div>
              <div className={`${s.msgBody} ${s.bodySystem}`}>
                Court is now in session. Case No. 2001-NP-08 — Durbar Hatya Kanda. The Honourable Chief Justice presiding. Investigator may present opening statement.
              </div>
            </div>
            {history.length === 0 && (
              <div className={s.msg}>
                <div className={s.msgHeader}>
                  <span className={`${s.sender} ${s.senderJudge}`}>Chief Justice</span>
                  <span className={s.msgTime}>14:00</span>
                </div>
                <div className={`${s.msgBody} ${s.bodyJudge}`}>
                  This court is convened to hear evidence pertaining to the events of 1 June 2001 at Narayanhiti Royal Palace, Kathmandu. Ten members of the royal family lost their lives that night.
                  <br /><br />
                  The official parliamentary commission has presented its findings. You have been granted standing to challenge or affirm those findings before this bench.
                  <br /><br />
                  Investigator — you may present your opening statement. Cite your evidence. This court expects precision.
                </div>
              </div>
            )}
            {history.map((msg, i) => (
              <div key={i} className={s.msg}>
                <div className={s.msgHeader}>
                  <span className={`${s.sender} ${msg.role === 'user' ? s.senderInvestigator : s.senderJudge}`}>
                    {msg.role === 'user' ? 'Investigator' : 'Chief Justice'}
                  </span>
                  <span className={s.msgTime}>14:0{i + 1}</span>
                </div>
                <div className={`${s.msgBody} ${msg.role === 'user' ? s.bodyInvestigator : s.bodyJudge}`}>
                  {(msg.display || msg.content).split('\n').map((line, j) => (
                    <span key={j}>{line}{j < (msg.display || msg.content).split('\n').length - 1 && <br />}</span>
                  ))}
                  {msg.cited?.length > 0 && (
                    <div className={s.msgCite}>Cited: {msg.cited.join(' · ')}</div>
                  )}
                </div>
              </div>
            ))}
            {thinking && (
              <div className={s.thinking}>
                <span>Chief Justice deliberating</span>
                <span className={s.dots}><span>.</span><span>.</span><span>.</span></span>
              </div>
            )}
          </div>

          {/* Verdict box */}
          {currentVerdict && (
            <div className={`${s.verdictBox} ${isSolvingVerdict(currentVerdict.stamp) ? s.verdictBoxSolving : ''}`}>
              <p className={s.verdictLabel}>Verdict of the Supreme Court</p>
              <p className={s.verdictStamp}>{currentVerdict.stamp}</p>
              <p className={s.verdictReason}>{currentVerdict.reason}</p>
            </div>
          )}

          {/* Solana prize release block */}
          {currentVerdict && solanaEligible && (
            <div className={s.solanaBlock}>
              <p className={s.solanaBlockLabel}>Prize Pool · Solana Devnet</p>
              {poolState && (
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--muted)', marginBottom: 8 }}>
                  Pool: {poolState.totalSol.toFixed(3)} SOL
                </p>
              )}
              {solanaError && (
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--thread)', marginBottom: 8 }}>
                  {solanaError}
                </p>
              )}
              {!connected && (
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--muted)' }}>
                  Connect wallet to release or claim prize
                </p>
              )}
              {connected && !isPrizeReleased && (
                <button
                  className={s.releasePrizeBtn}
                  onClick={handleReleasePrize}
                  disabled={releaseStatus === 'pending'}
                >
                  {releaseStatus === 'pending' ? 'Releasing…' : 'Release Prize Pool'}
                </button>
              )}
              {connected && (isPrizeReleased || releaseStatus === 'done') && isWinner && claimStatus !== 'done' && (
                <button
                  className={s.claimBtn}
                  onClick={handleClaimPrize}
                  disabled={claimStatus === 'pending' || (poolState && poolState.totalSol < 0.01)}
                >
                  {claimStatus === 'pending' ? 'Claiming…' : `Claim ${poolState?.totalSol?.toFixed(3) || '?'} SOL`}
                </button>
              )}
              {claimStatus === 'done' && (
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--success)' }}>
                  Prize claimed successfully
                </p>
              )}
              {connected && (isPrizeReleased || releaseStatus === 'done') && !isWinner && poolState?.winner && (
                <p className={s.winnerNote}>
                  Prize awarded to {shortAddr(poolState.winner)}
                </p>
              )}
            </div>
          )}

          {/* Input area */}
          {!currentVerdict && (
            <div className={s.inputArea}>
              {apiError && <p className={s.apiError}>{apiError}</p>}
              {showQuick && (
                <div className={s.quickBtns}>
                  {QUICK.map(q => (
                    <button key={q.label} className={s.qBtn} onClick={() => { setInput(q.text); setShowQuick(false); inputRef.current?.focus() }}>
                      {q.label}
                    </button>
                  ))}
                </div>
              )}
              {cited.length > 0 && (
                <p className={s.citedPreview}>Citing: {cited.join(' · ')}</p>
              )}
              <div className={s.inputRow}>
                <textarea
                  ref={inputRef}
                  className={s.textarea}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="State your argument to the court..."
                  rows={2}
                  disabled={thinking}
                />
                <button className={s.sendBtn} onClick={submit} disabled={thinking || !input.trim()}>
                  Submit ↵
                </button>
              </div>
              <p className={s.hint}>Click evidence chips to cite · Enter to submit</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
