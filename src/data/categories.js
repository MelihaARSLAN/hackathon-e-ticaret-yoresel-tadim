import {
  Droplets,
  Grape,
  Milk,
  Bean,
  Candy,
  Leaf,
  UtensilsCrossed,
} from 'lucide-react'

export const CATEGORIES = [
  {
    id: 'bal-pekmez',
    name: 'Bal & Pekmez',
    Icon: Droplets,
    description: 'Çiçek balı, kestane, çam ve geleneksel pekmezler',
  },
  {
    id: 'zeytin-zeytinyagi',
    name: 'Zeytinyağı & Zeytin',
    Icon: Grape,
    description: 'Soğuk sıkım yağlar ve tabaklık zeytinler',
  },
  {
    id: 'peynir-sut',
    name: 'Peynir & Süt Ürünleri',
    Icon: Milk,
    description: 'Tulum, lor ve köy tereyağı',
  },
  {
    id: 'kuruyemis-tahil',
    name: 'Kuruyemiş & Tahıl',
    Icon: Bean,
    description: 'Antep fıstığı, ceviz, bulgur ve daha fazlası',
  },
  {
    id: 'recel-tursu',
    name: 'Reçel & Turşu',
    Icon: Candy,
    description: 'Ev yapımı reçeller ve turşular',
  },
  {
    id: 'baharat-ot',
    name: 'Baharat & Ot',
    Icon: Leaf,
    description: 'Kekik, sumak, pul biber ve karışımlar',
  },
  {
    id: 'el-yapimi-makarna',
    name: 'El Yapımı Makarna',
    Icon: UtensilsCrossed,
    description: 'Kayseri eriştesi ve ev mantısı',
  },
]

export const REGIONS = [
  'Artvin',
  'Giresun',
  'Edirne',
  'Antep',
  'Kayseri',
  'Muğla',
  'Çanakkale',
  'Rize',
]
