import { useNavigate } from 'react-router-dom'
import s from './Topbar.module.css'

export default function Topbar({ backTo, backLabel = 'Back', rightContent }) {
  const nav = useNavigate()
  return (
    <header className={s.bar}>
      {backTo ? (
        <button className={s.back} onClick={() => nav(backTo)}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M8 2L4 6L8 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          {backLabel}
        </button>
      ) : <div />}
      <span className={s.brand}>KANDA EXPRESS</span>
      <div className={s.right}>{rightContent}</div>
    </header>
  )
}
