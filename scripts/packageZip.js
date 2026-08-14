import fs from 'fs';
import path from 'path';
import AdmZip from 'adm-zip';

const distDir = path.resolve('dist');
const zipPath = path.resolve('ps-analyzer-v1.0.0.zip');

if (!fs.existsSync(distDir)) {
  console.error('Error: dist folder does not exist. Run build first.');
  process.exit(1);
}

console.log('📦 Packaging extension into POSIX-compliant ZIP...');
const zip = new AdmZip();
zip.addLocalFolder(distDir);
zip.writeZip(zipPath);

console.log(`✨ Successfully created ZIP file at: ${zipPath}`);
