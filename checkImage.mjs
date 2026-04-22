import fs from 'fs';
const buffer = fs.readFileSync('public/dikkocare-brand.png');
console.log('Magic bytes:', buffer.subarray(0, 8).toString('hex'));
console.log('File length:', buffer.length);
if (buffer.length > 100) {
    const strPreview = buffer.subarray(0, 100).toString('utf8');
    if (strPreview.includes('<html') || strPreview.includes('<!DOCTYPE')) {
        console.log('It is an HTML file!');
    }
}
