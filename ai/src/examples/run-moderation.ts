import { detectFakeReview } from '../moderation/fake-review.js'
import { config } from '../config.js'

async function main() {
  if (!config.openaiApiKey) {
    console.log('OPENAI_API_KEY yok — sahte yorum örneği atlandı')
    return
  }
  const result = await detectFakeReview({
    reviewText: 'Harika ürün kesinlikle alın aldırın!!! 5 yıldız',
    productTitle: 'Rize Çiçek Balı',
    hasVerifiedPurchase: false,
    accountAgeDays: 2,
  })
  console.log(result)
}

main().catch(console.error)
