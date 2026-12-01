const fs = require('fs');

let globals = fs.readFileSync('app/globals.css', 'utf8');

const filesToAppend = [
  { name: 'shop.html', title: 'SHOP PAGE STYLES' },
  { name: 'rituals.html', title: 'RITUALS PAGE STYLES' },
  { name: 'product.html', title: 'PRODUCT DETAIL PAGE STYLES' },
  { name: 'blogs.html', title: 'BLOGS PAGE STYLES' },
  { name: 'blog-detail.html', title: 'BLOG DETAIL PAGE STYLES' },
  { name: 'checkout.html', title: 'CHECKOUT PAGE STYLES' },
  { name: 'order-confirmation.html', title: 'ORDER CONFIRMATION PAGE STYLES' },
  { name: 'about.html', title: 'ABOUT PAGE STYLES' },
  { name: 'contact.html', title: 'CONTACT PAGE STYLES' },
  { name: 'faqs.html', title: 'FAQS PAGE STYLES' },
  { name: 'ingredients.html', title: 'INGREDIENTS PAGE STYLES' },
  { name: 'privacy-policy.html', title: 'POLICY PAGES STYLES' },
  { name: 'shipping-returns.html', title: 'SHIPPING RETURNS STYLES' }
];

let addedCss = '';

for (const { name, title } of filesToAppend) {
  if (!fs.existsSync(name)) continue;
  const content = fs.readFileSync(name, 'utf8');
  const match = content.match(/<style>([\s\S]*?)<\/style>/);
  if (!match) continue;
  
  let css = match[1];
  // Remove :root variables and base * reset to not clash with globals
  css = css.replace(/:root\s*\{[\s\S]*?\}/g, '');
  css = css.replace(/\*\s*\{[\s\S]*?box-sizing:\s*border-box;[\s\S]*?\}/g, '');
  css = css.replace(/body\s*\{[\s\S]*?background[\s\S]*?\}/g, '');
  
  addedCss += `\n\n/* ==========================================================================\n   ${title} (from ${name})\n   ========================================================================== */\n` + css.trim();
}

fs.writeFileSync('app/globals.css', globals + addedCss, 'utf8');
console.log('Successfully appended page styles to globals.css. Total size:', (globals + addedCss).length);
