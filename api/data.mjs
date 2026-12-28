// Invented shop data. A fixed seed gives the same data in every run.
let seed = 2027;
const random = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = (list) => list[Math.floor(random() * list.length)];

const BRANDS = [
  'Nordlys',
  'Kitefield',
  'Oakrun',
  'Lumora',
  'Brightpeak',
  'Tavora',
  'Fenwick',
  'Solvane',
];
const ADJECTIVES = ['Compact', 'Classic', 'Studio', 'Travel', 'Slim', 'Pro', 'Everyday', 'Quiet'];
const NOUNS = {
  Laptops: ['Laptop', 'Laptop Stand', 'Laptop Sleeve'],
  Audio: ['Headphones', 'Speaker', 'Microphone'],
  Lighting: ['Desk Lamp', 'Floor Lamp', 'Light Bar'],
  Cameras: ['Camera', 'Tripod', 'Lens'],
  Furniture: ['Office Chair', 'Standing Desk', 'Shelf'],
  Watches: ['Watch', 'Watch Strap', 'Charging Dock'],
};
export const CATEGORIES = Object.keys(NOUNS).map((name, i) => ({
  id: i + 1,
  name,
  returnDays: 14 + (i % 3) * 8,
}));
export const SUPPLIERS = BRANDS.map((name, i) => ({
  id: i + 1,
  name: `${name} Trading`,
  country: ['Norway', 'Portugal', 'Canada', 'Japan'][i % 4],
  rating: 4 + (i % 9) / 10,
}));

export const PRODUCTS = Array.from({ length: 5000 }, (_, i) => {
  const category = pick(CATEGORIES);
  const supplier = pick(SUPPLIERS);
  return {
    id: i + 1,
    name: `${supplier.name.split(' ')[0]} ${pick(ADJECTIVES)} ${pick(NOUNS[category.name])}`,
    category: category.name,
    categoryId: category.id,
    supplierId: supplier.id,
    price: Math.round(1500 + random() * 60000) / 100,
    stock: Math.floor(random() * 240),
    sold: Math.floor(random() * 900),
    rating: Math.round((3 + random() * 2) * 10) / 10,
  };
});

export const BEST_SELLERS = [
  { id: 101, name: 'Nordlys Slim Laptop', image: 'laptop', price: 899, sold: 812 },
  { id: 102, name: 'Lumora Studio Headphones', image: 'headphones', price: 149, sold: 774 },
  { id: 103, name: 'Oakrun Classic Desk Lamp', image: 'lamp', price: 59, sold: 731 },
  { id: 104, name: 'Kitefield Travel Camera', image: 'camera', price: 529, sold: 688 },
  { id: 105, name: 'Tavora Quiet Office Chair', image: 'chair', price: 279, sold: 640 },
  { id: 106, name: 'Solvane Everyday Watch', image: 'watch', price: 189, sold: 615 },
];

export const SALES = Array.from({ length: 12 }, (_, i) => ({
  month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
  sales: Math.round(38000 + i * 2100 + random() * 14000),
  orders: Math.round(420 + i * 18 + random() * 140),
}));

const PEOPLE = ['Asha', 'Leo', 'Mira', 'Jonas', 'Sana', 'Ivy', 'Omar', 'Nora', 'Kenji', 'Lucia'];
const LETTERS = ['B.', 'K.', 'M.', 'R.', 'T.', 'V.'];
const person = () => `${pick(PEOPLE)} ${pick(LETTERS)}`;
const day = (back) => new Date(Date.UTC(2026, 11, 28) - back * 86400000).toISOString().slice(0, 10);

export const ORDERS = Array.from({ length: 160 }, (_, i) => ({
  id: 7160 - i,
  customer: person(),
  date: day(Math.floor(i / 6)),
  total: Math.round(2000 + random() * 80000) / 100,
  items: 1 + Math.floor(random() * 6),
  status: pick(['Paid', 'Packed', 'Sent', 'Delivered', 'Cancelled']),
}));

export const CUSTOMERS = Array.from({ length: 220 }, (_, i) => ({
  id: i + 1,
  name: person(),
  email: `customer${i + 1}@example.com`,
  country: pick(['Norway', 'Portugal', 'Canada', 'Japan', 'India', 'Brazil']),
  orders: 1 + Math.floor(random() * 40),
  spent: Math.round(3000 + random() * 900000) / 100,
}));

export const USERS = [
  ['Asha B.', 'Owner'],
  ['Leo K.', 'Manager'],
  ['Mira R.', 'Manager'],
  ['Jonas T.', 'Stock'],
  ['Sana V.', 'Stock'],
  ['Ivy M.', 'Support'],
  ['Omar K.', 'Support'],
  ['Nora T.', 'Support'],
].map(([name, role], i) => ({
  id: i + 1,
  name,
  role,
  email: `${name.split(' ')[0].toLowerCase()}@slowshop.example`,
  lastLogin: day(i * 2),
  active: i !== 7,
}));

export const AUDIT = Array.from({ length: 90 }, (_, i) => ({
  id: 900 - i,
  date: day(Math.floor(i / 5)),
  user: USERS[Math.floor(random() * 7)].name,
  action: pick([
    'Changed a price',
    'Changed stock',
    'Cancelled an order',
    'Added a user',
    'Changed settings',
  ]),
  target: `#${1000 + Math.floor(random() * 6000)}`,
}));
