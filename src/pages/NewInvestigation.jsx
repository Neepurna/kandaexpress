import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Topbar from '../components/Topbar.jsx'
import { useGameStore } from '../lib/store.js'
import s from './NewInvestigation.module.css'

export default function NewInvestigation() {
  const nav = useNavigate()
  const { addBoard } = useGameStore()
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [files, setFiles] = useState([])
  const [submitted, setSubmitted] = useState(false)

  function handleFiles(e) {
    const picked = Array.from(e.target.files || [])
    setFiles(prev => [...prev, ...picked.map(f => ({
      name: f.name,
      type: f.name.split('.').pop().toUpperCase(),
      size: f.size > 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : (f.size / 1024).toFixed(0) + ' KB',
    }))])
  }

  function handleDrop(e) {
    e.preventDefault()
    const picked = Array.from(e.dataTransfer.files || [])
    setFiles(prev => [...prev, ...picked.map(f => ({
      name: f.name,
      type: f.name.split('.').pop().toUpperCase(),
      size: f.size > 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : (f.size / 1024).toFixed(0) + ' KB',
    }))])
  }

  function createBoard() {
    if (!name.trim()) return
    addBoard({ name: name.trim(), description: desc.trim(), fileCount: files.length })
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className={s.page}>
        <Topbar backTo="/cases" backLabel="Cases" />
        <div className={s.successWrap}>
          <div className={s.successBox}>
            <p className={s.successRef}>BOARD CREATED</p>
            <h2 className={s.successName}>{name}</h2>
            <p className={s.successDesc}>{files.length} file{files.length !== 1 ? 's' : ''} uploaded · Board is ready</p>
            <div className={s.successActions}>
              <button className={s.primaryBtn} onClick={() => nav('/cases')}>View all boards</button>
              <button className={s.ghostBtn} onClick={() => { setSubmitted(false); setName(''); setDesc(''); setFiles([]) }}>Create another</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={s.page}>
      <Topbar backTo="/cases" backLabel="Cases" rightContent="New investigation" />

      <div className={s.content}>
        <div className={s.formHeader}>
          <p className={s.formRef}>NEW CASE · UNINITIATED</p>
          <h1 className={s.formTitle}>New Investigation</h1>
          <p className={s.formSub}>Name your case and upload your dataset. Build your own evidence board.</p>
        </div>

        <div className={s.form}>
          <div className={s.field}>
            <label className={s.label}>Case name <span className={s.required}>*</span></label>
            <input
              className={s.input}
              type="text"
              placeholder="e.g. The Pokhara Disappearance"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>

          <div className={s.field}>
            <label className={s.label}>Case description</label>
            <textarea
              className={s.textarea}
              placeholder="Brief summary of the case, known facts, and what you are trying to prove..."
              rows={4}
              value={desc}
              onChange={e => setDesc(e.target.value)}
            />
          </div>

          <div className={s.field}>
            <label className={s.label}>Upload evidence files</label>
            <div
              className={s.dropZone}
              onDragOver={e => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => document.getElementById('newFileInput').click()}
            >
              <input id="newFileInput" type="file" multiple style={{ display: 'none' }} onChange={handleFiles} />
              <div className={s.dropIcon}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 2v9M4 6l4-4 4 4M2 13h12" stroke="rgba(245,240,232,0.5)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <p className={s.dropTitle}>Drop files or click to browse</p>
              <p className={s.dropSub}>PDF, DOC, JPG, PNG, MP4, TXT</p>
            </div>

            {files.length > 0 && (
              <div className={s.fileList}>
                {files.map((f, i) => (
                  <div key={i} className={s.fileItem}>
                    <span className={s.fileIcon}>{f.type}</span>
                    <span className={s.fileName}>{f.name}</span>
                    <span className={s.fileSize}>{f.size}</span>
                    <button className={s.removeBtn} onClick={() => setFiles(prev => prev.filter((_, j) => j !== i))}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={s.formActions}>
            <button
              className={s.primaryBtn}
              onClick={createBoard}
              disabled={!name.trim()}
            >
              Create investigation board
            </button>
            <button className={s.ghostBtn} onClick={() => nav('/cases')}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  )
}
