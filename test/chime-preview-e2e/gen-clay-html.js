'use strict';
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../..');
const outHtml = process.argv[2];
const storage = {};
global.localStorage = {
  getItem(k) { return Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null; },
  setItem(k, v) { storage[k] = String(v); },
  removeItem(k) { delete storage[k]; }
};
const handlers = {};
let openedUrl = null;
global.Pebble = {
  platform: 'emery',
  addEventListener(name, cb) { (handlers[name] || (handlers[name] = [])).push(cb); },
  sendAppMessage(dict, ok) { if (ok) ok({}); },
  getActiveWatchInfo() { return { platform: 'emery', model: 'Pebble Time 2' }; },
  getAccountToken() { return ''; },
  getWatchToken() { return ''; },
  openURL(url) { openedUrl = url; }
};
const Module = require('module');
const originalLoad = Module._load;
const keyMap = {};
JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).pebble.messageKeys
  .forEach((name, i) => { keyMap[name] = 10000 + i; });
Module._load = function(request, parent, isMain) {
  if (request === 'message_keys') return keyMap;
  if (request === '@rebble/clay') {
    return originalLoad.call(this, path.join(root, 'node_modules/@rebble/clay/dist/js/index.js'), parent, isMain);
  }
  return originalLoad.call(this, request, parent, isMain);
};
require(path.join(root, 'src/pkjs/index.js'));
handlers.showConfiguration.forEach(fn => fn());
setTimeout(() => {
  if (!openedUrl || !openedUrl.startsWith('data:text/html')) {
    console.error('no data:text/html url:', openedUrl && openedUrl.slice(0, 80));
    process.exit(1);
  }
  const html = decodeURIComponent(openedUrl.substring(openedUrl.indexOf(',') + 1));
  fs.writeFileSync(outHtml, html);
  console.log('wrote clay html bytes:', html.length);
  process.exit(0);
}, 2500);
