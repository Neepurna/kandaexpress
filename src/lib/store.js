import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useGameStore = create(
  persist(
    (set, get) => ({
      // Active case
      activeCase: null,
      setActiveCase: (c) => set({ activeCase: c }),

      // Evidence reviewed state — { [caseId]: { [evidenceId]: 'unreviewed' | 'reviewed' | 'key' } }
      evidenceState: {},
      markEvidence: (caseId, evidenceId, status) =>
        set((s) => ({
          evidenceState: {
            ...s.evidenceState,
            [caseId]: { ...(s.evidenceState[caseId] || {}), [evidenceId]: status }
          }
        })),

      // Cited evidence for current court session
      citedEvidence: [],
      citeEvidence: (name) =>
        set((s) => ({
          citedEvidence: s.citedEvidence.includes(name)
            ? s.citedEvidence.filter((n) => n !== name)
            : [...s.citedEvidence, name]
        })),
      clearCited: () => set({ citedEvidence: [] }),

      // Court history — { [caseId]: [{role, content}] }
      courtHistory: {},
      addCourtMessage: (caseId, msg) =>
        set((s) => ({
          courtHistory: {
            ...s.courtHistory,
            [caseId]: [...(s.courtHistory[caseId] || []), msg]
          }
        })),
      clearCourtHistory: (caseId) =>
        set((s) => ({
          courtHistory: { ...s.courtHistory, [caseId]: [] }
        })),

      // Verdict — { [caseId]: { stamp, reason, date } }
      verdicts: {},
      setVerdict: (caseId, verdict) =>
        set((s) => ({
          verdicts: { ...s.verdicts, [caseId]: { ...verdict, date: new Date().toISOString() } }
        })),

      // Custom investigation boards
      customBoards: [],
      addBoard: (board) =>
        set((s) => ({ customBoards: [...s.customBoards, { ...board, id: Date.now().toString(), createdAt: new Date().toISOString() }] })),
      removeBoard: (id) =>
        set((s) => ({ customBoards: s.customBoards.filter((b) => b.id !== id) })),

      // Cork board layouts — { [caseId]: { nodes: [], edges: [] } }
      boardLayouts: {},
      setBoardNodes: (caseId, nodes) =>
        set((s) => ({
          boardLayouts: {
            ...s.boardLayouts,
            [caseId]: { ...(s.boardLayouts[caseId] || {}), nodes }
          }
        })),
      setBoardEdges: (caseId, edges) =>
        set((s) => ({
          boardLayouts: {
            ...s.boardLayouts,
            [caseId]: { ...(s.boardLayouts[caseId] || {}), edges }
          }
        })),

      // Prize release tracking — { [caseId]: boolean }
      prizeReleased: {},
      markPrizeReleased: (caseId) =>
        set((s) => ({ prizeReleased: { ...s.prizeReleased, [caseId]: true } })),
    }),
    { name: 'kanda-express-state' }
  )
)
