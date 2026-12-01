const fs = require('fs');

const raw = fs.readFileSync('assets/blogs-data.js', 'utf8');
const jsonStart = raw.indexOf('[');
const jsonEnd = raw.lastIndexOf(']');
const blogsJson = raw.slice(jsonStart, jsonEnd + 1);

const tsContent = `// Auto-generated from assets/blogs-data.js
export interface BlogPost {
  id: string;
  title: string;
  date: string;
  category: string;
  readTime: string;
  img: string;
  excerpt: string;
  content: string;
  recommendedProducts?: string[];
}

export const ORELLI_BLOGS: BlogPost[] = ${blogsJson};
`;

fs.writeFileSync('lib/blogs-data.ts', tsContent, 'utf8');
console.log('Saved to lib/blogs-data.ts');
