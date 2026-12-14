/* Menu, delivery and gallery data — the single source for products and prices. */
window.CC_DATA = {
  rules: {
    cutoffHour: 18,        // order by 6 PM for next-day delivery
    customLeadDays: 2,     // custom cakes need 2 days
    midnightFee: 150,
  },

  categories: [
    { id: 'all', label: 'All' },
    { id: 'cakes', label: 'Cakes' },
    { id: 'cupcakes', label: 'Cupcakes' },
    { id: 'brownies', label: 'Brownies' },
    { id: 'cookies', label: 'Cookies' },
    { id: 'seasonal', label: 'Seasonal' },
  ],

  products: [
    {
      id: 'chocolate-truffle', name: 'Chocolate Truffle', category: ['cakes'], bestseller: true,
      desc: 'Dark chocolate sponge layered with silky bittersweet ganache.',
      img: 'images/web/image-18.jpg', alt: 'Chocolate truffle cake with ganache drip on a cake stand',
      optionLabel: 'Size', options: [{ label: '½ kg', price: 650 }, { label: '1 kg', price: 1200 }],
    },
    {
      id: 'vanilla-berry', name: 'Vanilla Berry', category: ['cakes'], bestseller: true,
      desc: 'Vanilla bean sponge with house berry compote.',
      img: 'images/web/image-15.jpg', alt: 'Slices of vanilla sponge cake topped with strawberries and blueberries',
      optionLabel: 'Size', options: [{ label: '½ kg', price: 600 }, { label: '1 kg', price: 1100 }],
    },
    {
      id: 'salted-caramel-cupcakes', name: 'Salted Caramel Cupcakes', category: ['cupcakes'], bestseller: true,
      desc: 'Brown butter cupcakes cored with house-made salted caramel.',
      img: 'images/web/image-36.jpg', alt: 'Cupcakes with swirled caramel-chocolate frosting',
      optionLabel: 'Box', options: [{ label: '6 pcs', price: 480 }, { label: '12 pcs', price: 900 }],
    },
    {
      id: 'fudge-walnut-brownies', name: 'Fudge Walnut Brownies', category: ['brownies'], bestseller: true,
      desc: 'Crackly-top dark cocoa squares with roasted walnuts.',
      img: 'images/web/image-16.jpg', alt: 'Pile of fudgy chocolate brownie pieces',
      optionLabel: 'Box', options: [{ label: '6 pcs', price: 420 }, { label: '12 pcs', price: 800 }],
    },
    {
      id: 'brown-butter-cookies', name: 'Brown Butter Cookies', category: ['cookies'],
      desc: 'Crisp edges, chewy centres, and dark chocolate chunks.',
      img: 'images/web/image-34.jpg', alt: 'Dark chocolate chunk cookies with a glass of milk',
      optionLabel: 'Box', options: [{ label: '6 pcs', price: 360 }, { label: '12 pcs', price: 680 }],
    },
    {
      id: 'mango-mascarpone', name: 'Mango Mascarpone', category: ['cakes', 'seasonal'], seasonal: true,
      desc: 'Light vanilla sponge with whipped mascarpone and ripe mango.',
      img: 'images/web/image-21.jpg', alt: 'Slice of layered mascarpone cream cake',
      optionLabel: 'Size', options: [{ label: '½ kg', price: 700 }, { label: '1 kg', price: 1300 }],
    },
  ],

  styles: ['Eggless', 'With Egg'],

  // Delivery fee per area. "Other" is confirmed on WhatsApp.
  areas: [
    { id: 'bejai', label: 'Bejai', fee: 40 },
    { id: 'kadri', label: 'Kadri', fee: 40 },
    { id: 'ballalbagh', label: 'Ballalbagh', fee: 40 },
    { id: 'lalbagh', label: 'Lalbagh', fee: 40 },
    { id: 'hampankatta', label: 'Hampankatta', fee: 50 },
    { id: 'kankanady', label: 'Kankanady', fee: 50 },
    { id: 'derebail', label: 'Derebail', fee: 50 },
    { id: 'surathkal', label: 'Surathkal', fee: 100 },
    { id: 'pickup', label: 'Pickup from Bejai', fee: 0 },
    { id: 'other', label: 'Other Mangaluru area (fee confirmed on WhatsApp)', fee: null },
  ],

  slots: [
    { id: 'morning', label: '10 AM – 1 PM', name: 'Morning' },
    { id: 'afternoon', label: '1 – 4 PM', name: 'Afternoon' },
    { id: 'evening', label: '4 – 7 PM', name: 'Evening' },
    { id: 'night', label: '7 – 9 PM', name: 'Night' },
    { id: 'midnight', label: '11:30 PM – 12 AM', name: 'Midnight surprise', extra: 150 },
  ],

  flavours: ['Chocolate Truffle', 'Classic Vanilla Berry', 'Red Velvet Cream Cheese', 'Salted Caramel Praline', 'Mango Passionfruit', 'Custom flavour (describe in notes)'],
  customWeights: ['½ kg', '1 kg', '2 kg'],

  occasions: [
    { id: 'birthday', label: 'Birthday', blurb: 'Custom names & themes' },
    { id: 'anniversary', label: 'Anniversary', blurb: 'Tiered & floral finishes' },
    { id: 'baby-shower', label: 'Baby Shower', blurb: 'Pastel buttercream & cupcakes' },
    { id: 'festivals', label: 'Festivals', blurb: 'Gift boxes & seasonal bakes' },
    { id: 'corporate', label: 'Corporate', blurb: 'Office hampers & team cakes' },
  ],

  gallery: [
    { name: 'Belgian Chocolate Truffle', occasion: 'birthday', desc: 'Layered dark chocolate sponge with silky ganache.', img: 'images/web/image-30.jpg', alt: 'Three-layer chocolate cake topped with chocolate curls' },
    { name: 'Rose & Pistachio Two-Tier', occasion: 'anniversary', desc: 'Cardamom-scented sponge, blush buttercream, and roasted pistachios.', img: 'images/web/image-22.jpg', alt: 'Two-tier cake with painted floral decoration' },
    { name: 'Vanilla Bean & Berry', occasion: 'baby-shower', desc: 'Light vanilla sponge with mascarpone cream and fresh berries.', img: 'images/web/image-31.jpg', alt: 'Pastel rainbow cake with meringues and cupcakes' },
    { name: 'Spiced Plum & Almond', occasion: 'festivals', desc: 'Festive fruit cake with warm spices and toasted almonds.', img: 'images/web/image-35.jpg', alt: 'Close-up of caramelised plum slices on a cake' },
    { name: 'Espresso Hazelnut', occasion: 'corporate', desc: 'Mocha sponge with praline buttercream.', img: 'images/web/image-39.jpg', alt: 'Chocolate cake slice topped with blueberries and cream' },
    { name: 'Salted Caramel Crunch', occasion: 'birthday', desc: 'Brown butter sponge with salted caramel and honeycomb.', img: 'images/web/image-13.jpg', alt: 'Layered caramel cake with a slice cut out' },
    { name: 'Birthday Cupcake Party', occasion: 'birthday', desc: 'Cupcake boxes with candles, ready for the party table.', img: 'images/web/image-27.jpg', alt: 'Cupcakes with pink candles on a colourful plate' },
    { name: 'Midnight Galaxy Cake', occasion: 'birthday', desc: 'Starry blue buttercream with gold accents.', img: 'images/web/image-9.jpg', alt: 'Dark blue cake decorated with gold stars and moons' },
    { name: 'Classic Cream Celebration', occasion: 'anniversary', desc: 'Piped vanilla buttercream tiers with a hand-written message.', img: 'images/web/image-40.jpg', alt: 'Tall piped cream cake on a cake stand in a kitchen' },
    { name: 'Brownie & Cookie Gift Box', occasion: 'festivals', desc: 'Kraft boxes of brownies and cookies, tied with twine.', img: 'images/web/image-37.jpg', alt: 'Open kraft gift box of baked treats' },
    { name: 'Cake Pop Platter', occasion: 'corporate', desc: 'Chocolate cake pops with sprinkles for office celebrations.', img: 'images/web/image-19.jpg', alt: 'Chocolate cake pops covered in sprinkles' },
    { name: 'Raspberry Macarons', occasion: 'baby-shower', desc: 'Pink raspberry macarons for dessert tables.', img: 'images/web/image-38.jpg', alt: 'Pink macarons with fresh raspberries' },
  ],

  testimonials: [
    { quote: 'Ordered the eggless chocolate truffle for my mother’s birthday. Rich, not overly sweet, and delivered as scheduled.', name: 'Ananya', place: 'Kadri, Mangaluru' },
    { quote: 'The vanilla berry cake tasted genuinely homemade. Ordering on WhatsApp was quick and they confirmed my slot promptly.', name: 'Rohan', place: 'Bejai, Mangaluru' },
    { quote: 'We ordered brownie boxes for our office team. Every piece was fudgy and packed neatly. Will definitely order again.', name: 'Meera', place: 'Hampankatta, Mangaluru' },
  ],
};
