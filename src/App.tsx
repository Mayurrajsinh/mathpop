import { Navigate, Route, Routes } from 'react-router'
import Mistakes from './screens/Mistakes'
import Practice from './screens/Practice'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Practice />} />
      <Route path="/mistakes" element={<Mistakes />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
