const fs = require('fs');
const path = require('path');

const projectDir = 'c:\\Users\\Sureshkumar\\OneDrive\\Desktop\\stackly-saas';
const indexHtmlPath = path.join(projectDir, 'index.html');

// Read the home page footer
const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');

// Match the footer block from index.html
const footerRegex = /<footer>[\s\S]*?<\/footer>/;
const indexFooterMatch = indexHtml.match(footerRegex);

if (!indexFooterMatch) {
  console.error("Could not find <footer> block in index.html!");
  process.exit(1);
}

const targetFooter = indexFooterMatch[0];
console.log("Found target footer in index.html!");

// List of HTML files to update
const filesToUpdate = [
  'about.html',
  'services.html',
  'pricing.html',
  'blog.html',
  'contact.html'
];

filesToUpdate.forEach(fileName => {
  const filePath = path.join(projectDir, fileName);
  if (!fs.existsSync(filePath)) {
    console.log(`File not found: ${fileName}, skipping.`);
    return;
  }

  let htmlContent = fs.readFileSync(filePath, 'utf8');
  if (footerRegex.test(htmlContent)) {
    console.log(`Replacing footer in ${fileName}...`);
    htmlContent = htmlContent.replace(footerRegex, targetFooter);
    fs.writeFileSync(filePath, htmlContent, 'utf8');
    console.log(`Success! Updated footer in ${fileName}.`);
  } else {
    console.log(`Could not find <footer> block in ${fileName}!`);
  }
});
