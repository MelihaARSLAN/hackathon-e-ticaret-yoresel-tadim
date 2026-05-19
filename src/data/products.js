export const PRODUCTS = [
  {
    id: 'p1',
    slug: 'rize-cicek-bali',
    name: 'Rize Çiçek Balı',
    category: 'bal-pekmez',
    region: 'Rize',
    price: 420,
    rating: 4.8,
    reviewCount: 124,
    stock: 32,
    featured: true,
    images: [
      'https://images.unsplash.com/photo-1587049352846-4a222e2d4054?w=900&q=80',
      'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=900&q=80',
    ],
    description:
      'Yayla çiçeklerinden toplanan, filtresiz ve pastörize edilmemiş doğal çiçek balı. Koyu amber rengi ve yoğun aroması ile kahvaltılara eşlik eder.',
    producerStory:
      'Ailemiz üç kuşaktır Rize yaylalarında arıcılık yapıyor. Her kavanoz, kovanlarımızdan sofranıza kadar el emeği ile gelir.',
    reviews: [
      {
        id: 'r1',
        user: 'Ayşe K.',
        rating: 5,
        text: 'Kokusu ve tadı harika, kesinlikle tavsiye ederim.',
        date: '2026-04-02',
      },
      {
        id: 'r2',
        user: 'Mehmet T.',
        rating: 5,
        text: 'Ambalajı da çok özenli geldi.',
        date: '2026-03-18',
      },
    ],
  },
  {
    id: 'p2',
    slug: 'antep-fistik-ezmesi',
    name: 'Antep Fıstık Ezmesi',
    category: 'kuruyemis-tahil',
    region: 'Antep',
    price: 285,
    rating: 4.9,
    reviewCount: 89,
    stock: 0,
    featured: true,
    images: [
      'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=900&q=80',
      'https://images.unsplash.com/photo-1508747703725-719777637510?w=900&q=80',
    ],
    description:
      '%100 Antep fıstığı ile üretilmiş, şeker ilavesiz kremsi doku. Kahve ve tatlılarla uyumlu.',
    producerStory:
      'Kooperatifimizde kadın üreticilerimiz geleneksel taş değirmende öğütüyor.',
    reviews: [
      {
        id: 'r3',
        user: 'Zeynep A.',
        rating: 5,
        text: 'Kahvaltıda ekmekle mükemmel gidiyor.',
        date: '2026-04-10',
      },
    ],
  },
  {
    id: 'p3',
    slug: 'ayvalik-erken-hasat',
    name: 'Ayvalık Erken Hasat Zeytinyağı',
    category: 'zeytin-zeytinyagi',
    region: 'Muğla',
    price: 650,
    rating: 4.7,
    reviewCount: 56,
    stock: 18,
    featured: true,
    images: [
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=900&q=80',
      'https://images.unsplash.com/photo-1608571423902-eede3ccad0bb?w=900&q=80',
    ],
    description:
      'Yeşil zeytinden elde edilen, düşük asitli erken hasat natürel sızma zeytinyağı.',
    producerStory:
      'Zeytinliklerimiz Kaz Dağları eteklerinde; hasat elle ve aynı gün sıkım.',
    reviews: [],
  },
  {
    id: 'p4',
    slug: 'erzincan-tulum',
    name: 'Erzincan Tulum Peyniri',
    category: 'peynir-sut',
    region: 'Kayseri',
    price: 380,
    rating: 4.6,
    reviewCount: 41,
    stock: 12,
    featured: true,
    images: [
      'https://images.unsplash.com/photo-1452195100486-9cc721c6f33c?w=900&q=80',
      'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32f?w=900&q=80',
    ],
    description:
      'Koyun sütünden, keçi derisi tulumda olgunlaştırılmış klasik Erzincan tulumu.',
    producerStory:
      'Dağ köyümüzde küçük partiler halinde üretiyoruz; her tulumun kendine has aroması var.',
    reviews: [
      {
        id: 'r4',
        user: 'Can D.',
        rating: 4,
        text: 'Güzel olgunluk, biraz tuzlu sevenlere.',
        date: '2026-02-22',
      },
    ],
  },
  {
    id: 'p5',
    slug: 'giresun-findik',
    name: 'Giresun Çiğ Fındık İçi',
    category: 'kuruyemis-tahil',
    region: 'Giresun',
    price: 195,
    rating: 4.8,
    reviewCount: 210,
    stock: 80,
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=900&q=80',
    ],
    description:
      '14-16 mm kalibre, taze mahsul Giresun fındığı. Kavrulmamış, doğrudan tüketime uygun.',
    producerStory: 'Fındık bahçelerimiz deniz esintisi alan yamaçlarda.',
    reviews: [],
  },
  {
    id: 'p6',
    slug: 'edirne-pekmezi',
    name: 'Üzüm Pekmezi',
    category: 'bal-pekmez',
    region: 'Edirne',
    price: 145,
    rating: 4.5,
    reviewCount: 33,
    stock: 45,
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=900&q=80',
    ],
    description:
      'Geleneksel kazan pekmezi, koyulaştırılmış üzüm özü. Tatlı ve soslarda kullanım.',
    producerStory: 'Trakya üzümlerinden, odun ateşinde uzun süre kaynatılarak.',
    reviews: [],
  },
  {
    id: 'p7',
    slug: 'gemlik-siyah-zeytin',
    name: 'Gemlik Siyah Zeytin',
    category: 'zeytin-zeytinyagi',
    region: 'Çanakkale',
    price: 165,
    rating: 4.4,
    reviewCount: 67,
    stock: 60,
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=900&q=80',
    ],
    description:
      'Kırma ve sele zeytin karışımı, hafif tuzlu salamura. Kahvaltı sofralarının vazgeçilmezi.',
    producerStory: 'Marmara kıyısındaki aile işletmemizde yıllık hasat.',
    reviews: [],
  },
  {
    id: 'p8',
    slug: 'visne-receli',
    name: 'Ev Yapımı Vişne Reçeli',
    category: 'recel-tursu',
    region: 'Artvin',
    price: 120,
    rating: 4.9,
    reviewCount: 52,
    stock: 28,
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1596591606935-294e85fbbc95?w=900&q=80',
    ],
    description:
      'Vişnenin tamamı (çekirdekli) ile pişirilmiş, katkısız reçel. Yoğun meyve parçaları.',
    producerStory: 'Artvin vişnesi ile kadın kooperatifimizin üretimi.',
    reviews: [],
  },
  {
    id: 'p9',
    slug: 'pul-biber-urfa',
    name: 'İsot (Urfa Pul Biberi)',
    category: 'baharat-ot',
    region: 'Antep',
    price: 95,
    rating: 4.7,
    reviewCount: 140,
    stock: 200,
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=900&q=80',
    ],
    description:
      'Güneşte kurutulmuş isot, hafif dumanlı aroma. Et ve sebze yemeklerine uygun.',
    producerStory: 'Urfa pazarının seçkin üreticilerinden doğrudan temin.',
    reviews: [],
  },
  {
    id: 'p10',
    slug: 'kayseri-eristesi',
    name: 'Kayseri Eriştesi',
    category: 'el-yapimi-makarna',
    region: 'Kayseri',
    price: 85,
    rating: 4.6,
    reviewCount: 88,
    stock: 150,
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=900&q=80',
    ],
    description:
      'Yumurta ve un ile açılmış, güneşte kurutulmuş ince erişte. 500 g paket.',
    producerStory: 'Kayseri merkezde üç kuşaklık erişte atölyesi.',
    reviews: [],
  },
  {
    id: 'p11',
    slug: 'karisik-tursu',
    name: 'Karışık Köy Turşusu',
    category: 'recel-tursu',
    region: 'Edirne',
    price: 110,
    rating: 4.3,
    reviewCount: 29,
    stock: 40,
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=900&q=80',
    ],
    description:
      'Lahana, havuç ve biber ile geleneksel turşu. Sirke dengesi yumuşak.',
    producerStory: 'Cam kavanozda, küçük partiler.',
    reviews: [],
  },
  {
    id: 'p12',
    slug: 'kekik-yagi',
    name: 'Dağ Kekiği Yağı',
    category: 'baharat-ot',
    region: 'Muğla',
    price: 175,
    rating: 4.5,
    reviewCount: 19,
    stock: 22,
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1615485500704-5e882f298877?w=900&q=80',
    ],
    description:
      'Buharda distile edilmiş saf kekik yağı. Birkaç damlası yeterli.',
    producerStory: 'Ege dağlarından toplanan kekiklerle sınırlı üretim.',
    reviews: [],
  },
]

export function getProductBySlug(slug) {
  return PRODUCTS.find((p) => p.slug === slug)
}

export function getFeaturedProducts() {
  return PRODUCTS.filter((p) => p.featured)
}
