const fs = require('fs');

const pages = ['about', 'contact', 'faqs', 'ingredients', 'privacy-policy', 'shipping-returns', 'terms'];

pages.forEach(p => {
  const file = p + '.html';
  if (!fs.existsSync(file)) return;
  const html = fs.readFileSync(file, 'utf8');
  const headerIdx = html.indexOf('</header>');
  const footerIdx = html.indexOf('<footer');
  const main = html.slice(headerIdx + 9, footerIdx);
  console.log(`${file}: length=${main.length}`);
  fs.writeFileSync(`scripts/${file}.main.html`, main, 'utf8');
});
console.log('Finished dumping institutional pages.');
