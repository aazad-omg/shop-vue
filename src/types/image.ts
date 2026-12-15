export type CarouselOptions = {
  loop?: boolean;
  showArrows?: boolean;
  showDots?: boolean;
  arrowsOnHover?: boolean;
  autoScroll?: boolean;
  autoScrollInterval?: number;
  indicatorColor?: 'white' | 'brand' | 'stone';
};

export type ProductImageThumbnail = {
  key: string;
  src: string;
  name: string;
  onRemove: () => void;
};
