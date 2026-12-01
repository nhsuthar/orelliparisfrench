const fs = require('fs');

const files = [
  'shop.html',
  'rituals.html',
  'product.html',
  'blogs.html',
  'blog-detail.html',
  'checkout.html',
  'order-confirmation.html',
  'about.html',
  'contact.html',
  'faqs.html',
  'ingredients.html',
  'privacy-policy.html',
  'shipping-returns.html',
  'terms.html'
];

let allStyles = '';

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  const content = fs.readFileSync(file, 'utf8');
  const match = content.match(/<style>([\s\S]*?)<\/style>/);
  if (match) {
    console.log(`${file}: extracted ${match[1].length} chars`);
  }
}
