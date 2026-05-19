import { useState } from 'react'
import { PackageOpen, ShoppingBag } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Modal,
  ModalActions,
  Select,
  Skeleton,
  SkeletonProductCard,
  SkeletonText,
  Textarea,
} from '../components/ds'
import { useToast } from '../context/ToastContext'

export function DesignSystemPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const { showToast } = useToast()

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 font-body">
      <header className="mb-10 animate-fade-in">
        <Badge variant="primary">Design System v1</Badge>
        <h1 className="mt-3 font-display text-4xl font-bold text-text-primary">
          Yöresel Tadım UI Kit
        </h1>
        <p className="mt-2 max-w-2xl text-text-secondary">
          Tailwind v4 tabanlı enterprise bileşenler — Trendyol · Shopify · Amazon kalitesinde.
        </p>
      </header>

      <section className="mb-12 space-y-4">
        <h2 className="font-display text-2xl text-text-primary">Butonlar</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary">Primary CTA</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="accent">Accent</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="primary" loading>
            Yükleniyor
          </Button>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="mb-4 font-display text-2xl text-text-primary">Kartlar</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card hover>
            <CardHeader>
              <CardTitle>Dönüşüm odaklı kart</CardTitle>
              <CardDescription>Güven rozeti + net CTA ile satış artırır.</CardDescription>
            </CardHeader>
            <CardFooter>
              <Button variant="primary" leftIcon={ShoppingBag}>
                Sepete Ekle
              </Button>
            </CardFooter>
          </Card>
          <SkeletonProductCard />
        </div>
      </section>

      <section className="mb-12 grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="font-display text-2xl text-text-primary">Form</h2>
          <Input label="E-posta" type="email" placeholder="ornek@email.com" hint="Sipariş bildirimleri için" />
          <Select label="İl" defaultValue="">
            <option value="">Seçin</option>
            <option value="34">İstanbul</option>
            <option value="06">Ankara</option>
          </Select>
          <Textarea label="Adres" placeholder="Teslimat adresi" />
        </div>
        <div className="space-y-4">
          <h2 className="font-display text-2xl text-text-primary">Skeleton</h2>
          <SkeletonText lines={4} />
        </div>
      </section>

      <section className="mb-12 space-y-4">
        <h2 className="font-display text-2xl text-text-primary">Empty state</h2>
        <EmptyState
          icon={PackageOpen}
          title="Sepetiniz boş"
          description="Yöresel lezzetleri keşfedin; 500₺ üzeri ücretsiz kargo."
          actionLabel="Alışverişe başla"
          onAction={() => showToast('Yönlendiriliyorsunuz…', 'info')}
        />
      </section>

      <section className="flex flex-wrap gap-3">
        <Button onClick={() => setModalOpen(true)}>Modal aç</Button>
        <Button variant="outline" onClick={() => showToast('Sepete eklendi!', 'success')}>
          Toast göster
        </Button>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Hızlı checkout"
        description="Tek tıkla güvenli ödeme — mobilde alt sheet davranışı."
        footer={
          <ModalActions
            onCancel={() => setModalOpen(false)}
            onConfirm={() => {
              setModalOpen(false)
              showToast('Sipariş alındı', 'success')
            }}
          />
        }
      >
        <p className="text-sm text-text-secondary">
          Modal sistemi: focus trap, ESC, backdrop blur, spring animasyon.
        </p>
      </Modal>
    </div>
  )
}

