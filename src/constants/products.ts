import type { ProductBannerSlide, ProductSampleReview } from '@/types';

export const PRODUCT_BANNER_SLIDES: ProductBannerSlide[] = [
  {
    image:
      'https://img.lazcdn.com/us/domino/4dfc586d-b229-43dc-9591-fdfa98b190e0_NP-1976-688.jpg_2200x2200q80.jpg_.avif',
    alt: 'Main banner 1',
  },
  {
    image:
      'https://img.lazcdn.com/us/domino/fdbefb23-5a2f-445e-a16d-f0b87e8c49ed_NP-1976-688.jpg_2200x2200q80.jpg_.avif',
    alt: 'Main banner 2',
  },
  {
    image:
      'https://img.lazcdn.com/us/domino/2eb05b8c-3e7c-469d-a025-48c14fba5288_NP-1976-688.jpg_2200x2200q80.jpg_.avif',
    alt: 'Main banner 3',
  },
  {
    image:
      'https://img.lazcdn.com/us/domino/98e6775a-fd81-4b55-8535-25c61a3f28bb_NP-1976-688.jpg_2200x2200q80.jpg_.avif',
    alt: 'Main banner 4',
  },
  {
    image:
      'https://img.lazcdn.com/us/domino/06eb90f4-3e67-411c-94d6-5a0f1b5562ce_NP-1976-688.jpg_2200x2200q80.jpg_.avif',
    alt: 'Main banner 5',
  },
];

export const SAMPLE_REVIEWS: ProductSampleReview[] = [
  {
    id: 'sample-1',
    rating: 5,
    date: '2026-11-18T10:30:00Z',
    title: 'Excellent quality',
    body: 'The product is well made and exactly as described. I would happily order it again.',
    author: 'Aarav Sharma',
    verified: true,
  },
  {
    id: 'sample-2',
    rating: 4,
    date: '2026-10-29T14:15:00Z',
    title: 'Very happy with this purchase',
    body: 'Good quality and arrived in great condition. It has been a useful addition to my home.',
    author: 'Maya Rai',
    verified: true,
  },
  {
    id: 'sample-3',
    rating: 5,
    date: '2026-09-12T08:45:00Z',
    title: 'Would recommend',
    body: 'A lovely product with thoughtful details. The whole experience was straightforward.',
    author: 'Samir Thapa',
    verified: false,
  },
];
