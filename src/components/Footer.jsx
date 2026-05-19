import { Link } from 'react-router-dom'
import { CATEGORIES } from '../data/categories'

function SocialLink({ href, label, abbr }) {
  return (
    <a href={href} aria-label={label} className="footer__so">
      {abbr}
    </a>
  )
}

export function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <div className="container footer__grid">
        <div>
          <p className="footer__brand">Yöresel Tadım</p>
          <p className="footer__tag">Toprağın Lezzetleri, Kapına Kadar</p>
          <p className="footer__about">
            Türkiye&apos;nin dört bir yanından seçilmiş yöresel ürünleri,
            üreticiden aracısız ve güvenilir şekilde sofranıza taşıyoruz.
          </p>
          <div className="footer__social" aria-label="Sosyal medya">
            <SocialLink href="#" label="Instagram" abbr="IG" />
            <SocialLink href="#" label="Facebook" abbr="f" />
            <SocialLink href="#" label="X" abbr="X" />
          </div>
        </div>
        <div>
          <p className="footer__heading">Hızlı Linkler</p>
          <ul className="footer__list">
            <li>
              <Link to="/urunler">Tüm ürünler</Link>
            </li>
            <li>
              <Link to="/odeme">Sipariş takibi (demo)</Link>
            </li>
            <li>
              <a href="#iletisim">İletişim</a>
            </li>
          </ul>
        </div>
        <div>
          <p className="footer__heading">Kategoriler</p>
          <ul className="footer__list">
            {CATEGORIES.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link to={`/urunler?kategori=${c.id}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div id="iletisim">
          <p className="footer__heading">İletişim</p>
          <ul className="footer__list footer__contact">
            <li>destek@yoreseltadim.com.tr</li>
            <li>0212 000 00 00</li>
            <li>İstanbul, Türkiye</li>
          </ul>
          <div className="footer__badges" aria-label="Ödeme güvenliği">
            <span className="badge-pill">256-bit SSL</span>
            <span className="badge-pill">3D Secure</span>
            <span className="badge-pill">iade garantisi</span>
          </div>
        </div>
      </div>
      <div className="footer__bar">
        <div className="container footer__bar-inner">
          <small>© {new Date().getFullYear()} Yöresel Tadım. Tüm hakları saklıdır.</small>
          <small>
            Görseller demo amaçlıdır; ticari kullanım için lisans kontrolü yapınız.
          </small>
        </div>
      </div>
    </footer>
  )
}
