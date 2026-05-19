import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'

export function CheckoutPage() {
  const { lines, subtotal, shipping, total, clear } = useCart()
  const { showToast } = useToast()
  const [step, setStep] = useState(1)
  const [done, setDone] = useState(false)

  const [addr, setAddr] = useState({
    fullName: '',
    phone: '',
    city: '',
    district: '',
    line1: '',
  })

  const [pay, setPay] = useState({
    cardName: '',
    cardNo: '',
    exp: '',
    cvv: '',
  })

  if (lines.length === 0 && !done) {
    return <Navigate to="/urunler" replace />
  }

  if (done) {
    return (
      <div className="container checkout-done">
        <h1>Siparişiniz alındı</h1>
        <p>Teşekkür ederiz! Demo ortamında ödeme işlenmedi.</p>
        <Link className="btn btn--primary" to="/">
          Ana sayfaya dön
        </Link>
      </div>
    )
  }

  const nextFromAddr = (e) => {
    e.preventDefault()
    if (!addr.fullName || !addr.phone || !addr.line1) {
      showToast('Lütfen zorunlu alanları doldurun.', 'error')
      return
    }
    setStep(2)
  }

  const nextFromPay = (e) => {
    e.preventDefault()
    if (!pay.cardName || pay.cardNo.length < 12) {
      showToast('Ödeme bilgileri eksik (demo).', 'error')
      return
    }
    setStep(3)
  }

  const placeOrder = () => {
    clear()
    setDone(true)
    showToast('Sipariş oluşturuldu.', 'success')
  }

  return (
    <div className="container checkout">
      <h1 className="page-title">Ödeme</h1>
      <ol className="steps" aria-label="Ödeme adımları">
        <li className={step >= 1 ? 'is-active' : ''}>Adres</li>
        <li className={step >= 2 ? 'is-active' : ''}>Ödeme</li>
        <li className={step >= 3 ? 'is-active' : ''}>Özet</li>
      </ol>

      <div className="checkout__grid">
        <div>
          {step === 1 && (
            <form className="card-form" onSubmit={nextFromAddr} noValidate>
              <h2>Teslimat adresi</h2>
              <label>
                Ad Soyad *
                <input
                  required
                  value={addr.fullName}
                  onChange={(e) =>
                    setAddr((a) => ({ ...a, fullName: e.target.value }))
                  }
                />
              </label>
              <label>
                Telefon *
                <input
                  required
                  inputMode="tel"
                  value={addr.phone}
                  onChange={(e) =>
                    setAddr((a) => ({ ...a, phone: e.target.value }))
                  }
                />
              </label>
              <div className="two-col">
                <label>
                  İl
                  <input
                    value={addr.city}
                    onChange={(e) =>
                      setAddr((a) => ({ ...a, city: e.target.value }))
                    }
                  />
                </label>
                <label>
                  İlçe
                  <input
                    value={addr.district}
                    onChange={(e) =>
                      setAddr((a) => ({ ...a, district: e.target.value }))
                    }
                  />
                </label>
              </div>
              <label>
                Adres satırı *
                <textarea
                  required
                  rows={3}
                  value={addr.line1}
                  onChange={(e) =>
                    setAddr((a) => ({ ...a, line1: e.target.value }))
                  }
                />
              </label>
              <button type="submit" className="btn btn--primary">
                Devam et
              </button>
            </form>
          )}

          {step === 2 && (
            <form className="card-form" onSubmit={nextFromPay} noValidate>
              <h2>Ödeme (demo)</h2>
              <p className="muted small">
                Gerçek kart bilgisi girmeyin; bu sayfa yalnızca prototip içindir.
              </p>
              <label>
                Kart üzerindeki isim
                <input
                  value={pay.cardName}
                  onChange={(e) =>
                    setPay((p) => ({ ...p, cardName: e.target.value }))
                  }
                />
              </label>
              <label>
                Kart numarası
                <input
                  inputMode="numeric"
                  autoComplete="off"
                  value={pay.cardNo}
                  onChange={(e) =>
                    setPay((p) => ({ ...p, cardNo: e.target.value }))
                  }
                />
              </label>
              <div className="two-col">
                <label>
                  SKT
                  <input
                    placeholder="AA/YY"
                    value={pay.exp}
                    onChange={(e) =>
                      setPay((p) => ({ ...p, exp: e.target.value }))
                    }
                  />
                </label>
                <label>
                  CVV
                  <input
                    inputMode="numeric"
                    value={pay.cvv}
                    onChange={(e) =>
                      setPay((p) => ({ ...p, cvv: e.target.value }))
                    }
                  />
                </label>
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => setStep(1)}
                >
                  Geri
                </button>
                <button type="submit" className="btn btn--primary">
                  Özete geç
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="card-form">
              <h2>Sipariş özeti</h2>
              <ul className="checkout-lines">
                {lines.map((l) => (
                  <li key={l.productId}>
                    <span>
                      {l.product.name} × {l.qty}
                    </span>
                    <span>{l.lineTotal.toLocaleString('tr-TR')} ₺</span>
                  </li>
                ))}
              </ul>
              <div className="sum-row">
                <span>Kargo</span>
                <span>
                  {shipping === 0 ? 'Ücretsiz' : `${shipping} ₺`}
                </span>
              </div>
              <div className="sum-row sum-row--total">
                <span>Ödenecek</span>
                <span>{total.toLocaleString('tr-TR')} ₺</span>
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => setStep(2)}
                >
                  Geri
                </button>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={placeOrder}
                >
                  Siparişi tamamla
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="checkout-side" aria-label="Sepet özeti">
          <h2>Sepet</h2>
          <p className="muted small">
            {lines.length} kalem · Ara toplam{' '}
            <strong>{subtotal.toLocaleString('tr-TR')} ₺</strong>
          </p>
        </aside>
      </div>
    </div>
  )
}
