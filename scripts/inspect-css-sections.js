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

files.forEach(f => {
  const content = fs.readFileSync(f, 'utf8');
  const match = content.match(/<style>([\s\S]*?)<\/style>/);
  if (!match) return;
  const css = match[1];
  // Find comments or major section headers in the CSS
  const comments = css.match(/\/\*[\s\S]*?\*\//g) || [];
  console.log(`=== ${f} (${css.length} chars) ===`);
  const topComments = comments.filter(c => c.length < 80 && !c.includes('eslint')).slice(0, 10);
  console.log('Sections:', topComments.map(c => c.replace(/\/\*|\*\//g, '').trim()).filter(Boolean).join(' | '));
});
