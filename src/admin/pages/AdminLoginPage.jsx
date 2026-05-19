import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { useAdminAuth } from '../context/AdminAuthContext'
import { Button } from '../../components/ds/Button'
import { Input, Field } from '../../components/ds/Form'
import { Card, CardHeader, CardTitle, CardDescription } from '../../components/ds/Card'

export function AdminLoginPage() {
  const { user, login } = useAdminAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('admin@yoreseltadim.com')
  const [password, setPassword] = useState('admin123')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) navigate('/admin', { replace: true })
  }, [user, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(err.message || 'Giriş başarısız. API çalışmıyorsa demo hesapları kullanın.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login">
      <Card className="admin-login__card">
        <CardHeader>
          <CardTitle>Yöresel Tadım Admin</CardTitle>
          <CardDescription>Enterprise yönetim paneli</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit} className="admin-login__form">
          <Field label="E-posta">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </Field>
          <Field label="Şifre">
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </Field>
          {error && <p className="admin-login__error">{error}</p>}
          <Button type="submit" block loading={loading} leftIcon={Lock}>
            Giriş Yap
          </Button>
          <p className="admin-login__hint">
            Demo: admin@yoreseltadim.com / admin123 · destek@yoreseltadim.com / destek123
          </p>
        </form>
      </Card>
    </div>
  )
}
