import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="container notfound">
      <h1 className="page-title">404</h1>
      <p>Aradığınız sayfa veya ürün bulunamadı.</p>
      <Link className="btn btn--primary" to="/">
        Ana sayfaya dön
      </Link>
    </div>
  )
}
