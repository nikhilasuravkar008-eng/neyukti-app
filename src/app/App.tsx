import { Navigate, Route, Routes } from 'react-router-dom'
import { CandidateLayout } from './CandidateLayout'
import { PublicLayout } from './PublicLayout'
import { RequireApproved } from './RequireApproved'
import { RequireAuth } from './RequireAuth'
import { SetupGuard, SetupRedirect } from './SetupGuard'
import { Placeholder } from '../pages/candidate/Placeholder'
import { SignUp } from '../pages/public/SignUp'
import { Welcome } from '../pages/public/Welcome'
import { ChooseHow } from '../pages/setup/ChooseHow'
import { KeyDetails } from '../pages/setup/KeyDetails'
import { ManualProfile } from '../pages/setup/ManualProfile'
import { Review } from '../pages/setup/Review'
import { SetupPlaceholder } from '../pages/setup/SetupPlaceholder'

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
        <Route path="/setup">
          <Route index element={<SetupRedirect />} />
          <Route element={<SetupGuard step="start" />}>
            <Route path="start" element={<ChooseHow />} />
          </Route>
          <Route element={<SetupGuard step="profile" />}>
            <Route path="resume" element={<SetupPlaceholder title="Scan your resume" step={2} back="/setup/start" />} />
            <Route path="manual" element={<ManualProfile />} />
          </Route>
          <Route element={<SetupGuard step="basics" />}>
            <Route path="key-details" element={<KeyDetails />} />
          </Route>
          <Route element={<SetupGuard step="review" />}>
            <Route path="review" element={<Review />} />
          </Route>
        </Route>

        <Route element={<RequireApproved />}>
          <Route path="/candidate" element={<CandidateLayout />}>
            <Route path="home" element={<Placeholder title="Home" />} />
            <Route path="discover" element={<Placeholder title="Discover jobs" />} />
            <Route path="matches" element={<Placeholder title="My job matches" />} />
            <Route path="applications" element={<Placeholder title="Applications" />} />
            <Route path="profile" element={<Placeholder title="Profile" />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/welcome" replace />} />
    </Routes>
  )
}