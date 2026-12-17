import Link from 'next/link'

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand" aria-label="North Delivery — главная">
          <span className="brand-copy">
            <strong>North Delivery</strong>
            <small>Доставка грузов на север</small>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Основная навигация">
          <Link href="/" className="site-nav-link">Каталог</Link>
          <Link href="/track" className="site-nav-link">Отследить заявку</Link>
          <Link href="/admin" className="site-nav-link site-nav-admin">Кабинет диспетчера</Link>
        </nav>
      </div>
    </header>
  )
}
