import { Navigate, Route, Routes } from 'react-router-dom'
import { CandidateLayout } from './CandidateLayout'
import { PublicLayout } from './PublicLayout'
import { RequireAuth } from './RequireAuth'
import { Placeholder } from '../pages/candidate/Placeholder'
import { SignUp } from '../pages/public/SignUp'
import { Welcome } from '../pages/public/Welcome'

// Each page replaces its Placeholder as we build it (see the tracker).
export function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/signup" element={<SignUp />} />
      </Route>
      <Route path="/" element={<Navigate to="/welcome" replace />} />

      <Route element={<RequireAuth />}>
        <Route path="/setup" element={<Placeholder title="Set-up" />} />
        <Route path="/candidate" element={<CandidateLayout />}>
          <Route path="home" element={<Placeholder title="Home" />} />
          <Route path="discover" element={<Placeholder title="Discover jobs" />} />
          <Route path="matches" element={<Placeholder title="My job matches" />} />
          <Route path="applications" element={<Placeholder title="Applications" />} />
          <Route path="profile" element={<Placeholder title="Profile" />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/welcome" replace />} />
    </Routes>
  )
}