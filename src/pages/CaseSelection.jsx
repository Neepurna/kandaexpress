import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Topbar from '../components/Topbar.jsx'
import WalletButton from '../components/WalletButton.jsx'
import PrizePool from '../components/PrizePool.jsx'
import DonateModal from '../components/DonateModal.jsx'
import { DIFFICULTY, ACHIEVEMENTS } from '../data/cases.js'
import { useGameStore } from '../lib/store.js'
import s from './CaseSelection.module.css'

const DURBAR_CASE_ID = 'durbar-hatya-kanda'

export default function CaseSelection() {
  const nav = useNavigate()
  const state = useGameStore()
  const [donateOpen, setDonateOpen] = useState(false)

  return (
    <div className={s.page}>
      <Topbar
        backTo="/"
        backLabel="Home"
        rightContent={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className={s.count} style={{ marginRight: 4 }}>Investigation Bureau</span>
            <WalletButton />
          </div>
        }
      />

      <div className={s.header}>
        <div>
          <p className={s.sectionLabel}>Select case file</p>
          <h1 className={s.sectionTitle}>Investigation Board</h1>
        </div>
        <span className={s.count}>2 boards available</span>
      </div>

      <div className={s.grid}>
        {/* Prebuilt — Durbar Hatya Kanda */}
        <div className={`${s.card} ${s.featured}`} onClick={() => nav(`/case/${DURBAR_CASE_ID}`)}>
          <div className={`${s.tape} ${s.tapeRed}`} />
          <div className={s.body}>
            <span className={`${s.stamp} ${s.stampOpen}`}>Open case</span>
            <p className={s.ref}>REF · 2001-NP-08 · CLASSIFIED</p>
            <h2 className={s.cardTitle}>Durbar Hatya<br />Kanda</h2>
            <p className={`${s.cardSub} ${s.subRed}`}>Royal Massacre · Jun 2001</p>

            <span className={`${s.difficultyBadge} ${s.diffHard}`}>{DIFFICULTY.tier}</span>

            <p className={s.desc}>The Narayanhiti Palace incident. 10 members of the royal family killed in a single night. Official verdict disputed. Evidence sealed. Witnesses silenced.</p>

            <div className={s.meta}>
              <div><span className={s.metaLbl}>Date</span><span className={s.metaVal}>01 Jun 2001</span></div>
              <div><span className={s.metaLbl}>Suspects</span><span className={s.metaVal}>4 identified</span></div>
              <div><span className={s.metaLbl}>Evidence</span><span className={s.metaVal}>23 files</span></div>
            </div>

            <div className={s.achievementRow}>
              {ACHIEVEMENTS.map(a => (
                <span
                  key={a.id}
                  className={`${s.achieveBadge} ${a.unlocked(state) ? s.achieveBadgeUnlocked : ''}`}
                >
                  {a.label}
                </span>
              ))}
            </div>

            {/* Prize pool display */}
            <div
              style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}
              onClick={e => e.stopPropagation()}
            >
              <PrizePool caseId={DURBAR_CASE_ID} />
              <button
                className={s.pill}
                style={{ cursor: 'pointer', border: '1px solid rgba(232,160,32,0.4)', color: 'var(--accent)', background: 'none', fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', padding: '3px 8px' }}
                onClick={() => setDonateOpen(true)}
              >
                + Donate
              </button>
            </div>

            <div className={s.pills}>
              {['Ballistics','Witness stmts','Autopsy','Timeline','Palace map','+6 more'].map(t => (
                <span key={t} className={s.pill}>{t}</span>
              ))}
            </div>
            <div className={s.progressBar}>
              <div className={s.progressLabels}><span>Evidence reviewed</span><span>18%</span></div>
              <div className={s.track}><div className={s.fill} style={{ width: '18%' }} /></div>
            </div>
            <div className={s.cta}><span>Open dossier</span><div className={`${s.arrow} ${s.arrowRed}`} /></div>
          </div>
        </div>

        {/* New Investigation */}
        <div className={s.card} onClick={() => nav('/case/new')}>
          <div className={`${s.tape} ${s.tapeAmber}`} />
          <div className={s.body}>
            <span className={`${s.stamp} ${s.stampNew}`}>New board</span>
            <p className={s.ref}>REF · NEW · UNINITIATED</p>
            <h2 className={s.cardTitle}>New<br />Investigation</h2>
            <p className={`${s.cardSub} ${s.subAmber}`}>Custom case · Your dataset</p>
            <p className={s.desc}>Start from scratch. Name your case, upload your own dataset — documents, images, PDFs, video — and build a complete evidence board for court.</p>
            <div className={s.meta}>
              <div><span className={s.metaLbl}>Case name</span><span className={s.metaVal}>— untitled —</span></div>
              <div><span className={s.metaLbl}>Uploads</span><span className={s.metaVal}>PDF, DOC, IMG, VID</span></div>
              <div><span className={s.metaLbl}>Status</span><span className={s.metaVal}>Ready to open</span></div>
            </div>
            <div className={s.pills}>
              {['Custom suspects','Upload docs','Build timeline','Add evidence'].map(t => (
                <span key={t} className={s.pill}>{t}</span>
              ))}
            </div>
            <div className={s.progressBar}>
              <div className={s.progressLabels}><span>Board completion</span><span>Not started</span></div>
              <div className={s.track}><div className={`${s.fill} ${s.fillAmber}`} style={{ width: '0%' }} /></div>
            </div>
            <div className={s.cta}><span>Start new case</span><div className={s.arrow} /></div>
          </div>
        </div>
      </div>

      <div className={s.bottom}>
        <span>AI Judge · Supreme Court Protocol v1.0</span>
        <span className={s.judgeStatus}><span className={s.dot} />Judge panel standing by</span>
      </div>

      {donateOpen && (
        <DonateModal
          caseId={DURBAR_CASE_ID}
          onClose={() => setDonateOpen(false)}
          onSuccess={() => setTimeout(() => setDonateOpen(false), 2000)}
        />
      )}
    </div>
  )
}
