const fs = require('fs');

const files = fs.readdirSync('.').filter(f => f.endsWith('.html'));

const oldFollowBlock = `<div class="footer-col">
        <h4>Follow us</h4>
        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" class="social-instagram-link" aria-label="Follow ORELLI PARIS on Instagram">
          <i class="ph ph-instagram-logo"></i>
          <span>Instagram</span>
        </a>
      </div>`;

const newFollowBlock = `<div class="footer-col">
        <h4>Follow us</h4>
        <div style="display: flex; flex-direction: column; gap: 8px; align-items: flex-start;">
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" class="social-instagram-link" aria-label="Follow ORELLI PARIS on Instagram">
            <i class="ph ph-instagram-logo"></i>
            <span>Instagram</span>
          </a>
          <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="social-instagram-link" aria-label="Follow ORELLI PARIS on Facebook">
            <i class="ph ph-facebook-logo"></i>
            <span>Facebook</span>
          </a>
          <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" class="social-instagram-link" aria-label="Follow ORELLI PARIS on LinkedIn">
            <i class="ph ph-linkedin-logo"></i>
            <span>LinkedIn</span>
          </a>
        </div>
      </div>`;

let updatedCount = 0;
files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  if (content.includes('Follow ORELLI PARIS on Instagram') && !content.includes('Follow ORELLI PARIS on LinkedIn')) {
    // Regex replace the follow block
    content = content.replace(/<div class="footer-col">\s*<h4>Follow us<\/h4>[\s\S]*?<\/div>\s*<\/div>\s*<div class="footer-bottom">/i, (match) => {
      return newFollowBlock + '\n    </div>\n    <div class="footer-bottom">';
    });
    fs.writeFileSync(f, content, 'utf8');
    updatedCount++;
    console.log('Updated', f);
  }
});

console.log(`Updated ${updatedCount} static HTML files.`);
