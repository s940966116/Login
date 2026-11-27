import { Navigate, Route, Routes } from 'react-router'
import { AuthLayout } from '@/components/AuthLayout'
import { BrandLogo } from '@/components/BrandLogo'
import { ComingSoonPage } from '@/pages/ComingSoonPage'

function LoginPlaceholder() {
  return (
    <AuthLayout>
      <BrandLogo />
    </AuthLayout>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPlaceholder />} />
      <Route path="/register" element={<ComingSoonPage title="註冊" />} />
      <Route path="/forgot-password" element={<ComingSoonPage title="忘記密碼" />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
