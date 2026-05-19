import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Header } from './Header'
import { Footer } from './Footer'
import { CartDrawer } from './CartDrawer'
import { MobileBottomNav } from './layout/MobileBottomNav'
import { AiChatWidget } from './ai/AiChatWidget'
import { useMediaQuery } from '../hooks/useMediaQuery'

const pageMotion = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
}

export function Layout() {
  const loc = useLocation()
  const isMobile = useMediaQuery('(max-width: 959px)')

  return (
    <div className={`layout ${isMobile ? 'layout--mobile-nav' : ''}`}>
      <Header />
      <main id="main" tabIndex={-1}>
        <AnimatePresence mode="wait">
          <motion.div key={loc.pathname} {...pageMotion}>
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <CartDrawer />
      <AiChatWidget />
      <MobileBottomNav />
    </div>
  )
}
