import { Navigate, Route, Routes } from 'react-router-dom'
import { CandidateLayout } from './CandidateLayout'
import { Placeholder } from '../pages/candidate/Placeholder'

// Candidate routes. Each page replaces its Placeholder as we build it (see tracker).
export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/candidate/home" replace />} />
      <Route path="/candidate" element={<CandidateLayout />}>
        <Route path="home" element={<Placeholder title="Home" />} />
        <Route path="discover" element={<Placeholder title="Discover jobs" />} />
        <Route path="matches" element={<Placeholder title="My job matches" />} />
        <Route path="applications" element={<Placeholder title="Applications" />} />
        <Route path="profile" element={<Placeholder title="Profile" />} />
      </Route>
      <Route path="*" element={<Navigate to="/candidate/home" replace />} />
    </Routes>
  )
}
