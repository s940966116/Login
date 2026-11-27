import { Navigate, Route, Routes } from 'react-router'
import { LoginPage } from '@/features/login/LoginPage'
import { ComingSoonPage } from '@/pages/ComingSoonPage'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<ComingSoonPage title="註冊" />} />
      <Route path="/forgot-password" element={<ComingSoonPage title="忘記密碼" />} />
      {/* 其他路徑（包含 /）一律帶到登入頁 */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
