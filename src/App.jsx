import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import CaseSelection from './pages/CaseSelection.jsx'
import InvestigationBoard from './pages/InvestigationBoard.jsx'
import CourtHearing from './pages/CourtHearing.jsx'
import NewInvestigation from './pages/NewInvestigation.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/"                        element={<Home />} />
      <Route path="/cases"                   element={<CaseSelection />} />
      <Route path="/case/durbar-hatya-kanda" element={<InvestigationBoard />} />
      <Route path="/case/new"                element={<NewInvestigation />} />
      <Route path="/court/:caseId"           element={<CourtHearing />} />
    </Routes>
  )
}
