// After `vite build`: copy the single-file build to ./index.html so that double-clicking
// index.html in the project folder opens the app (app.html is only the dev-server entry).
import fs from 'node:fs';
fs.copyFileSync('dist/app.html', 'index.html');
fs.copyFileSync('dist/app.html', 'dist/index.html');
console.log('published index.html and dist/index.html');
fs.rmSync('dist/app.html', { force: true });   // keep dist/ clean: index.html is the only file
