// Sample customer reviews (mock data) for Cacao Cream patisserie showcase.
export interface CustomerReview {
  id: string;
  name: string;
  city: string;
  avatarBg: string;
  initials: string;
  rating: number;
  productTag: string;
  shortText: string;
  fullText: string;
  initialLikes: number;
  isSample: true;
}

export const SAMPLE_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    name: 'Ananya Sharma',
    city: 'Mumbai',
    avatarBg: '#6B0F2B',
    initials: 'AS',
    rating: 5,
    productTag: 'Blueberry Cheesecake',
    shortText:
      'The blueberry cheesecake literally melted on the fork! Not overly sweet, super creamy, and the berry compote tasted genuinely fresh.',
    fullText:
      'The blueberry cheesecake literally melted on the fork! Not overly sweet, super creamy, and the berry compote tasted genuinely fresh. We ordered the 1 kg eggless variant for my mother’s birthday and it arrived chilled, intact, and beautifully boxed within 90 minutes.',
    initialLikes: 42,
    isSample: true,
  },
  {
    id: 'rev-2',
    name: 'Rohan Deshmukh',
    city: 'Pune',
    avatarBg: '#C88E4B',
    initials: 'RD',
    rating: 5,
    productTag: 'Macaron Box & Croissants',
    shortText:
      'Finally found authentic laminated butter croissants and crisp Parisian macarons! The pistachio and berry flavours are unreal.',
    fullText:
      'Finally found authentic laminated butter croissants and crisp Parisian macarons! The pistachio and berry flavours are unreal. Even on delivery, the croissants retained their flaky crunch after two minutes in the oven. The Bakehouse has become our weekend ritual.',
    initialLikes: 31,
    isSample: true,
  },
  {
    id: 'rev-3',
    name: 'Priya Nair',
    city: 'Bengaluru',
    avatarBg: '#222B4A',
    initials: 'PN',
    rating: 5,
    productTag: 'Three-Tier Wedding Cake',
    shortText:
      'Our three-tier floral wedding cake looked straight out of a French atelier. Every guest asked where we ordered it from!',
    fullText:
      'Our three-tier floral wedding cake looked straight out of a French atelier. Every guest asked where we ordered it from! The Swiss meringue buttercream was cloud-light and the sugar roses matched our decor palette down to the exact blush tone.',
    initialLikes: 68,
    isSample: true,
  },
  {
    id: 'rev-4',
    name: 'Vikramaditya Kapoor',
    city: 'New Delhi',
    avatarBg: '#346E3E',
    initials: 'VK',
    rating: 5,
    productTag: 'Belgian Chocolate Truffle',
    shortText:
      'Pure 70% cocoa indulgence without the heavy sugar crash. The ganache sheen and hazelnut crunch are unmatched.',
    fullText:
      'Pure 70% cocoa indulgence without the heavy sugar crash. The ganache sheen and hazelnut crunch are unmatched. Easily the finest chocolate truffle cake in town, and the custom plaque lettering looked crisp and refined.',
    initialLikes: 27,
    isSample: true,
  },
  {
    id: 'rev-5',
    name: 'Meera Krishnan',
    city: 'Chennai',
    avatarBg: '#8D1E42',
    initials: 'MK',
    rating: 5,
    productTag: 'Berry Macaron Box',
    shortText:
      'Ordered three macaron boxes as festive hampers—everyone raved about the blueberry and raspberry fillings.',
    fullText:
      'Ordered three macaron boxes as festive hampers—everyone raved about the blueberry and raspberry fillings. Packaging felt luxurious and zero shells were cracked in transit.',
    initialLikes: 19,
    isSample: true,
  },
  {
    id: 'rev-6',
    name: 'Kabir Malhotra',
    city: 'Hyderabad',
    avatarBg: '#4A5568',
    initials: 'KM',
    rating: 5,
    productTag: 'Butterscotch & Cream Puffs',
    shortText:
      'The Vanilla Cream Puffs and Butterscotch Praline cake disappeared in ten minutes flat at our team celebration.',
    fullText:
      'The Vanilla Cream Puffs and Butterscotch Praline cake disappeared in ten minutes flat at our team celebration. Real vanilla specks in the diplomat cream make all the difference.',
    initialLikes: 24,
    isSample: true,
  },
];
