const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const srcDir = 'C:\\Users\\Sureshkumar\\.gemini\\antigravity\\brain\\9916d32f-1e3b-4116-b317-901406a39bcb';
const destDir = 'c:\\Users\\Sureshkumar\\OneDrive\\Desktop\\stackly-saas\\assets\\images';

const fileMap = {
  'feat_security': 'feat_security.webp',
  'feat_deploys': 'feat_deploys.webp',
  'feat_workspaces': 'feat_workspaces.webp',
  'feat_alerts': 'feat_alerts.webp',
  'feat_database': 'feat_database.webp',
  'feat_ai': 'feat_ai.webp',
  'feat_api': 'feat_api.webp',
  'feat_roles': 'feat_roles.webp',
  'feat_billing': 'feat_billing.webp',
  'feat_cdn': 'feat_cdn.webp',
  'feat_support': 'feat_support.webp',
  'feat_sync': 'feat_sync.webp'
};

async function convertAll() {
  const files = fs.readdirSync(srcDir);
  console.log(`Scanning source folder, found ${files.length} files...`);

  for (const prefix of Object.keys(fileMap)) {
    // Find the latest generated file for this prefix
    const matchingFiles = files.filter(f => f.startsWith(prefix) && f.endsWith('.png'));
    if (matchingFiles.length === 0) {
      console.log(`No matching file found for ${prefix}`);
      continue;
    }

    // Sort to get the latest (usually by timestamp in filename)
    matchingFiles.sort();
    const latestFile = matchingFiles[matchingFiles.length - 1];
    const srcPath = path.join(srcDir, latestFile);
    const destPath = path.join(destDir, fileMap[prefix]);

    console.log(`Converting ${latestFile} -> ${fileMap[prefix]}`);
    try {
      await sharp(srcPath)
        .resize(300, 300) // 300x300 is perfect for dashboard icons and extremely high quality at 300dpi
        .webp({ quality: 85 }) // Generates sharp WebP images around 20KB-40KB, well under the 96KB limit
        .toFile(destPath);
      
      const stats = fs.statSync(destPath);
      console.log(`Success! File size: ${(stats.size / 1024).toFixed(2)} KB`);
    } catch (err) {
      console.error(`Error converting ${latestFile}:`, err);
    }
  }
}

convertAll();
