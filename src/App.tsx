import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.tsx'
import SurveyPage from './pages/SurveyPage.tsx'
import ResultsPage from './pages/ResultsPage.tsx'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<SurveyPage />} />
        <Route path="results" element={<ResultsPage />} />
      </Route>
    </Routes>
  )
}

export default App
