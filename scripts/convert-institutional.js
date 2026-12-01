const fs = require('fs');

function htmlToJsx(html) {
  let jsx = html;
  // Replace class= with className=
  jsx = jsx.replace(/\bclass=/g, 'className=');
  // Replace for= with htmlFor=
  jsx = jsx.replace(/\bfor=/g, 'htmlFor=');
  // Replace readonly with readOnly
  jsx = jsx.replace(/\breadonly\b/g, 'readOnly');
  // Replace onclick with onClick
  jsx = jsx.replace(/\bonclick=/g, 'onClick=');
  // Replace onsubmit with onSubmit
  jsx = jsx.replace(/\bonsubmit=/g, 'onSubmit=');
  // Close unclosed <img ...>
  jsx = jsx.replace(/<img([^>]*?)(?<!\/)>/g, '<img$1 />');
  // Close unclosed <input ...>
  jsx = jsx.replace(/<input([^>]*?)(?<!\/)>/g, '<input$1 />');
  // Close unclosed <br>
  jsx = jsx.replace(/<br(?!\s*\/)>/g, '<br />');
  // Replace html links
  jsx = jsx.replace(/href="index\.html"/g, 'href="/"');
  jsx = jsx.replace(/href="shop\.html"/g, 'href="/shop"');
  jsx = jsx.replace(/href="rituals\.html"/g, 'href="/rituals"');
  jsx = jsx.replace(/href="blogs\.html"/g, 'href="/blogs"');
  jsx = jsx.replace(/href="about\.html"/g, 'href="/about"');
  jsx = jsx.replace(/href="contact\.html"/g, 'href="/contact"');
  jsx = jsx.replace(/href="faqs\.html"/g, 'href="/faqs"');
  jsx = jsx.replace(/href="ingredients\.html"/g, 'href="/ingredients"');
  jsx = jsx.replace(/href="privacy-policy\.html"/g, 'href="/privacy-policy"');
  jsx = jsx.replace(/href="shipping-returns\.html"/g, 'href="/shipping-returns"');
  jsx = jsx.replace(/href="terms\.html"/g, 'href="/terms"');
  jsx = jsx.replace(/href="product-gold-elixir\.html"/g, 'href="/products/gold-elixir"');
  jsx = jsx.replace(/href="product-spot-corrector\.html"/g, 'href="/products/spot-corrector"');
  jsx = jsx.replace(/href="product-collagen-mask\.html"/g, 'href="/products/collagen-mask"');
  jsx = jsx.replace(/href="product-jelly-cream\.html"/g, 'href="/products/jelly-cream"');
  jsx = jsx.replace(/href="product-retinol-collagen\.html"/g, 'href="/products/retinol-collagen"');
  jsx = jsx.replace(/href="product-vitc-cream\.html"/g, 'href="/products/vitc-cream"');
  jsx = jsx.replace(/src="assets\//g, 'src="/assets/');
  
  // Convert style strings to JSX style objects where needed
  jsx = jsx.replace(/style="([^"]*)"/g, (match, p1) => {
    const rules = p1.split(';').map(r => r.trim()).filter(Boolean);
    const obj = {};
    rules.forEach(r => {
      const parts = r.split(':');
      if (parts.length >= 2) {
        let key = parts[0].trim();
        // convert kebab-case to camelCase
        key = key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        const val = parts.slice(1).join(':').trim();
        obj[key] = val;
      }
    });
    return `style={${JSON.stringify(obj)}}`;
  });

  return jsx;
}

// 1. ABOUT
const aboutMain = fs.readFileSync('scripts/about.html.main.html', 'utf8');
const aboutJsx = `import Link from 'next/link';

export const metadata = {
  title: 'Our Atelier & Heritage | ORELLI PARIS',
  description: 'Conceived at the crossroads of botanical savoir-faire in Grasse and cutting-edge dermatological molecular synthesis in Paris.',
};

export default function AboutPage() {
  return (
    ${htmlToJsx(aboutMain)}
  );
}
`;
fs.writeFileSync('app/about/page.tsx', aboutJsx, 'utf8');
console.log('Generated app/about/page.tsx');

// 2. PRIVACY POLICY
const privacyMain = fs.readFileSync('scripts/privacy-policy.html.main.html', 'utf8');
const privacyJsx = `import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy | ORELLI PARIS',
  description: 'Official privacy policy and personal data protection regulations of Maison ORELLI PARIS.',
};

export default function PrivacyPolicyPage() {
  return (
    ${htmlToJsx(privacyMain)}
  );
}
`;
fs.writeFileSync('app/privacy-policy/page.tsx', privacyJsx, 'utf8');
console.log('Generated app/privacy-policy/page.tsx');

// 3. SHIPPING RETURNS
const shippingMain = fs.readFileSync('scripts/shipping-returns.html.main.html', 'utf8');
const shippingJsx = `import Link from 'next/link';

export const metadata = {
  title: 'Shipping & Returns | ORELLI PARIS',
  description: 'Complimentary insured express transit and 14-day formulation replacement guarantee.',
};

export default function ShippingReturnsPage() {
  return (
    ${htmlToJsx(shippingMain)}
  );
}
`;
fs.writeFileSync('app/shipping-returns/page.tsx', shippingJsx, 'utf8');
console.log('Generated app/shipping-returns/page.tsx');

// 4. TERMS
const termsMain = fs.readFileSync('scripts/terms.html.main.html', 'utf8');
const termsJsx = `import Link from 'next/link';

export const metadata = {
  title: 'Terms & Conditions | ORELLI PARIS',
  description: 'Official terms of service and client boutique conditions of Maison ORELLI PARIS.',
};

export default function TermsPage() {
  return (
    ${htmlToJsx(termsMain)}
  );
}
`;
fs.writeFileSync('app/terms/page.tsx', termsJsx, 'utf8');
console.log('Generated app/terms/page.tsx');
