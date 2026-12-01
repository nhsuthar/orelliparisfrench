const fs = require('fs');

function inspectPage(file) {
  const html = fs.readFileSync(file, 'utf8');
  const headerIdx = html.indexOf('</header>');
  const footerIdx = html.indexOf('<footer');
  console.log(`=== ${file} ===`);
  console.log('Range:', headerIdx, 'to', footerIdx, 'length:', footerIdx - headerIdx);
  const main = html.slice(headerIdx + 9, footerIdx);
  fs.writeFileSync(`scripts/${file}.main.html`, main, 'utf8');
  console.log('Saved to scripts/' + file + '.main.html');
}

inspectPage('blogs.html');
inspectPage('blog-detail.html');
