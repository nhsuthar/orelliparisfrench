const fs = require('fs');

const globals = fs.readFileSync('app/globals.css', 'utf8');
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

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  const content = fs.readFileSync(file, 'utf8');
  const classMatches = content.match(/class=["']([^"']+)["']/g) || [];
  const classes = [];
  classMatches.forEach(m => {
    const raw = m.replace(/class=["']|["']/g, '');
    raw.split(/\s+/).forEach(c => {
      if (c && !c.startsWith('ph-') && c !== 'ph') classes.push(c);
    });
  });
  const unique = [...new Set(classes)];
  const missing = unique.filter(c => !globals.includes('.' + c));
  console.log(`${file}: total classes=${unique.length}, missing=${missing.length}`);
  if (missing.length > 0 && missing.length < 15) {
    console.log(`   Missing: ${missing.join(', ')}`);
  }
}
