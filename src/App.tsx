import { useEffect } from 'react'
import { usePrefs } from './store/prefs'
import { Navigate, Route, Routes } from 'react-router'
import Mistakes from './screens/Mistakes'
import Practice from './screens/Practice'

export default function App() {
  const { lang, theme } = usePrefs()
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.lang = lang
  }, [theme, lang])
  return (
    <Routes key={lang}>
      <Route path="/" element={<Practice />} />
      <Route path="/mistakes" element={<Mistakes />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
