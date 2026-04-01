import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Topbar from '../components/Topbar.jsx'
import CorkBoard from './CorkBoard.jsx'
import { useGameStore } from '../lib/store.js'
import { EVIDENCE, SUSPECTS, TIMELINE, PRELOADED_FILES } from '../data/cases.js'
import s from './InvestigationBoard.module.css'

const TABS = ['Evidence board', 'Suspects', 'Timeline', 'Upload files']
const CASE_ID = 'durbar-hatya-kanda'

export default function InvestigationBoard() {
  const nav = useNavigate()
  const [tab, setTab] = useState(0)
  const [userFiles, setUserFiles] = useState([])
  const { evidenceState, markEvidence } = useGameStore()
  const caseEvidence = evidenceState[CASE_ID] || {}

  const reviewed = EVIDENCE.filter(e => {
    const st = caseEvidence[e.id] || e.status
    return st === 'reviewed' || st === 'key'
  }).length

  function getStatus(ev) {
    return caseEvidence[ev.id] || ev.status
  }

  function handleDrop(e) {
    e.preventDefault()
    const files = Array.from(e.dataTransfer?.files || e.target.files || [])
    const mapped = files.map(f => ({
      name: f.name,
      type: f.name.split('.').pop().toUpperCase(),
      size: (f.size / 1024 > 1024 ? (f.size / 1048576).toFixed(1) + ' MB' : (f.size / 1024).toFixed(0) + ' KB'),
      status: 'processing'
    }))
    setUserFiles(prev => [...prev, ...mapped])
    setTimeout(() => {
      setUserFiles(prev => prev.map(f =>
        f.status === 'processing' ? { ...f, status: 'indexed' } : f
      ))
    }, 1800)
  }

  return (
    <div className={s.page}>
      <Topbar
        backTo="/cases"
        backLabel="Cases"
        rightContent={<><span className={s.liveDot} />Case open</>}
      />

      <div className={s.boardHeader}>
        <div>
          <p className={s.caseId}>REF · 2001-NP-08 · CLASSIFIED · NEPAL SUPREME COURT</p>
          <h1 className={s.caseTitle}>Durbar Hatya Kanda</h1>
          <p className={s.caseDate}>01 June 2001 · Narayanhiti Palace · Kathmandu</p>
        </div>
        <div className={s.headerActions}>
          <button className={s.hBtn} onClick={() => setTab(3)}>+ Upload</button>
          <button className={`${s.hBtn} ${s.hBtnPrimary}`} onClick={() => nav(`/court/${CASE_ID}`)}>
            Present to Court ↗
          </button>
        </div>
      </div>

      <div className={s.tabs}>
        {TABS.map((t, i) => (
          <button key={t} className={`${s.tab} ${tab === i ? s.tabActive : ''}`} onClick={() => setTab(i)}>
            {t}
          </button>
        ))}
      </div>

      {/* ── EVIDENCE BOARD (cork board) ── */}
      {tab === 0 && (
        <div className={s.panel}>
          <div className={s.summary}>
            {[
              { num: EVIDENCE.length, lbl: 'Total files' },
              { num: EVIDENCE.filter(e => (caseEvidence[e.id] || e.status) === 'key').length, lbl: 'Key evidence' },
              { num: reviewed, lbl: 'Reviewed' },
              { num: SUSPECTS.length, lbl: 'Suspects' },
            ].map(item => (
              <div key={item.lbl} className={s.bstat}>
                <span className={s.bstatNum}>{item.num}</span>
                <span className={s.bstatLbl}>{item.lbl}</span>
              </div>
            ))}
          </div>

          <div className={s.corkBoardWrapper}>
            <CorkBoard caseId={CASE_ID} />
          </div>

          <div className={s.courtBar} style={{ marginTop: 16 }}>
            <div>
              <p className={s.courtLabel}>Ready to present?</p>
              <p className={s.courtDesc}>Build your argument, connect evidence threads, then face the Supreme Court AI Judge.</p>
            </div>
            <button className={s.courtBtn} onClick={() => nav(`/court/${CASE_ID}`)}>
              Present to Court
            </button>
          </div>
        </div>
      )}

      {/* ── SUSPECTS ── */}
      {tab === 1 && (
        <div className={s.panel}>
          <div className={s.suspectsGrid}>
            {SUSPECTS.map(sp => (
              <div key={sp.id} className={`${s.suspectCard} ${s['suspect_' + sp.tier]}`}>
                <p className={s.sId}>Suspect {sp.num} · {sp.tier === 'primary' ? 'Primary' : sp.tier === 'secondary' ? 'Person of interest' : 'Unknown actor'}</p>
                <h3 className={s.sName}>{sp.name}</h3>
                <p className={s.sRole}>{sp.role}</p>
                <p className={s.sMotive}>{sp.motive}</p>
                <div className={s.sTags}>{sp.tags.map(t => <span key={t} className={s.sTag}>{t}</span>)}</div>
                <div className={s.sFooter}>
                  <span className={`${s.sThreat} ${
                    sp.tier === 'primary' ? s.threatHigh :
                    sp.tier === 'secondary' ? s.threatMed : s.threatLow
                  }`}>{sp.threat}</span>
                  <span className={s.sInvestigate}>Investigate ↗</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TIMELINE ── */}
      {tab === 2 && (
        <div className={s.panel}>
          <div className={s.timeline}>
            {TIMELINE.map((entry, i) => (
              <div key={i} className={s.tlEntry}>
                <span className={`${s.tlDot} ${s['dot_' + entry.color]}`} />
                <p className={`${s.tlTime} ${s['time_' + entry.color]}`}>{entry.time}</p>
                <p className={s.tlTitle}>{entry.title}</p>
                <p className={s.tlDetail}>{entry.detail}</p>
                <span className={`${s.tlTag} ${s['tag_' + entry.color]}`}>{entry.tag}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── UPLOAD ── */}
      {tab === 3 && (
        <div className={s.panel}>
          <div
            className={s.uploadZone}
            onDragOver={e => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => document.getElementById('fileInput').click()}
          >
            <input id="fileInput" type="file" multiple style={{ display: 'none' }} onChange={handleDrop} />
            <div className={s.uploadIcon}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 2v9M4 6l4-4 4 4M2 13h12" stroke="rgba(240,230,200,0.5)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <p className={s.uploadTitle}>Drop files here or click to upload</p>
            <p className={s.uploadSub}>Add your own evidence. All files indexed for investigation.</p>
            <div className={s.uploadTypes}>
              {['PDF','DOC','JPG / PNG','MP4 / MOV','TXT'].map(t => (
                <span key={t} className={s.uType}>{t}</span>
              ))}
            </div>
          </div>

          <p className={s.filesSectionLabel}>Pre-loaded case files</p>
          <div className={s.fileList}>
            {PRELOADED_FILES.map(f => (
              <div key={f.name} className={s.fileItem}>
                <div className={s.fileIcon}>{f.type}</div>
                <span className={s.fileName}>{f.name}</span>
                <span className={s.fileSize}>{f.size}</span>
                <span className={`${s.fileStatus} ${
                  f.status === 'indexed' ? s.statusReviewed :
                  f.status === 'restricted' ? s.statusKey : s.statusUnreviewed
                }`}>{f.status}</span>
              </div>
            ))}
          </div>

          {userFiles.length > 0 && (
            <>
              <p className={s.filesSectionLabel}>Your uploads</p>
              <div className={s.fileList}>
                {userFiles.map((f, i) => (
                  <div key={i} className={s.fileItem}>
                    <div className={s.fileIcon}>{f.type}</div>
                    <span className={s.fileName}>{f.name}</span>
                    <span className={s.fileSize}>{f.size}</span>
                    <span className={`${s.fileStatus} ${f.status === 'indexed' ? s.statusReviewed : s.statusUnreviewed}`}>
                      {f.status}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}

          {userFiles.length === 0 && (
            <div className={s.emptyUploads}>
              <p>No files uploaded yet</p>
              <p className={s.emptyHint}>Your uploads will appear here once processed</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
