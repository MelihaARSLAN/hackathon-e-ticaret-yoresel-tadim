import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Store } from 'lucide-react'
import { useSellerAuth } from '../context/SellerAuthContext'
import { Button } from '../../components/ds/Button'
import { Input, Field } from '../../components/ds/Form'
import { Card, CardHeader, CardTitle, CardDescription } from '../../components/ds/Card'

export function SellerLoginPage() {
  const { user, login } = useSellerAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('seller@yoreseltadim.com')
  const [password, setPassword] = useState('seller123')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) navigate('/seller', { replace: true })
  }, [user, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(err.message || 'Giriş başarısız')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="seller-login">
      <Card className="seller-login__card">
        <CardHeader>
          <CardTitle className="seller-login__title">
            <Store size={28} /> Satıcı Paneli
          </CardTitle>
          <CardDescription>Trendyol tarzı mağaza yönetimi</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit} className="seller-login__form">
          <Field label="E-posta">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <Field label="Şifre">
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          {error && <p className="seller-login__error">{error}</p>}
          <Button type="submit" block loading={loading}>
            Giriş Yap
          </Button>
          <p className="seller-login__hint">Demo: seller@yoreseltadim.com / seller123</p>
        </form>
      </Card>
    </div>
  )
}
