import { useNavigate } from 'react-router-dom'
import s from './Home.module.css'

export default function Home() {
  const nav = useNavigate()
  return (
    <div className={s.page}>
      <header className={s.topbar}>
        <span className={s.statusDot} />
        <span className={s.statusText}>Case files active</span>
        <nav className={s.nav}>
          <span>Archive</span>
          <span>About</span>
          <span onClick={() => nav('/cases')}>Investigate</span>
        </nav>
      </header>

      <main className={s.hero}>
        <div className={s.redLine} style={{ left: 0 }} />
        <div className={s.redLine} style={{ right: 0 }} />
        <div className={s.sideText} style={{ left: 20 }}>Truth demands evidence</div>
        <div className={s.sideText} style={{ right: 20, transform: 'translateY(-50%)' }}>Every case can be solved</div>

        <p className={s.caseTag}>Case Registry — Nepal</p>
        <h1 className={s.title}>KANDA<br />EXPRESS</h1>
        <p className={s.titleSub}>Detective Bureau</p>
        <p className={s.tagline}>Investigate unsolved cases. Build your evidence board.<br />Present before the Supreme Court AI.</p>

        <div className={s.ctaWrap}>
          <span className={`${s.corner} ${s.tl}`} />
          <span className={`${s.corner} ${s.tr}`} />
          <span className={`${s.corner} ${s.bl}`} />
          <span className={`${s.corner} ${s.br}`} />
          <button className={s.cta} onClick={() => nav('/cases')}>
            <span>Investigate</span>
          </button>
        </div>

        <div className={s.divider}>
          <div className={s.divLine} />
          <span className={s.divLabel}>Open cases</span>
          <div className={s.divLine} />
        </div>

        <div className={s.stats}>
          <div className={s.stat}><span className={s.num}>01</span><span className={s.lbl}>Active case</span></div>
          <div className={s.stat}><span className={s.num}>∞</span><span className={s.lbl}>Custom boards</span></div>
          <div className={s.stat}><span className={s.num}>AI</span><span className={s.lbl}>Judge panel</span></div>
        </div>

        <div className={s.watermark} aria-hidden>
          CLASSIFIED · DURBAR HATYA KANDA · REF 2001-NP-08 · NARAYANHITI PALACE · SUSPECT STATUS UNKNOWN
          · MOTIVE: SUCCESSION · EVIDENCE SEALED · VERDICT PENDING · THE TRUTH IS IN THE EVIDENCE
        </div>
      </main>

      <footer className={s.footer}>
        <span>© 2025 Kanda Express · Nepal</span>
        <span>Powered by <em>AI Judge v1.0</em> · Supreme Court Protocol</span>
      </footer>
    </div>
  )
}
