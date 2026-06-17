import { Navigate, Route, Routes } from 'react-router-dom'
import { WebMindActionProvider } from './actions/WebMindActionProvider'
import { AppLayout } from './components/AppLayout'
import { BlogPage } from './pages/BlogPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import './App.css'

function App() {
  return (
    <WebMindActionProvider>
      <AppLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </WebMindActionProvider>
  )
}

export default App
