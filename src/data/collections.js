import collectionPerformance from '../assets/collection-performance.webp'
import collectionLimited from '../assets/collection-limited.webp'
import collectionKids from '../assets/collection-kids.webp'

export const collections = [
  {
    id: 1,
    category: 'limited-edition',
    labelKey: 'allProducts.categories.limitedEdition',
    image: collectionLimited,
  },
  {
    id: 2,
    category: 'best-sellers',
    labelKey: 'allProducts.categories.bestSellers',
    image: collectionPerformance,
  },
  {
    id: 3,
    category: 'special-discount',
    labelKey: 'allProducts.categories.specialDiscount',
    image: collectionKids,
  },
]