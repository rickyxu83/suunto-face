'use strict';

// Generate the REAL Clay page from the actual PKJS entry, with a CRC-valid
// telemetry snapshot. The returned HTML is then exercised in Chromium.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const out = process.argv[2];
assert(out, 'usage: node clay_telemetry_export.test.js <output.html>');
const storage = { 'clay-settings': JSON.stringify({ TelConsent: { value: true } }) };
global.localStorage = {
  getItem(k) { return Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null; },
  setItem(k, v) { storage[k] = String(v); },
  removeItem(k) { delete storage[k]; }
};
const handlers = {};
let openedUrl = null;
global.Pebble = {
  platform: 'node',
  addEventListener(name, cb) { (handlers[name] || (handlers[name] = [])).push(cb); },
  sendAppMessage(dict, ok) { if (ok) ok({}); },
  getActiveWatchInfo() { return { platform: 'emery', model: 'Pebble Time 2' }; },
  getAccountToken() { return ''; },
  getWatchToken() { return ''; },
  openURL(url) { openedUrl = url; }
};

// Node loads Clay's browserified distribution and supplies the build-generated
// message_keys module exactly as the PBW webpack bundle does.
const Module = require('module');
const originalLoad = Module._load;
const keyMap = {};
JSON.parse(fs.readFileSync(path.join(__dirname, '../package.json'), 'utf8'))
  .pebble.messageKeys.forEach((name, i) => { keyMap[name] = 10000 + i; });
Module._load = function(request, parent, isMain) {
  if (request === 'message_keys') return keyMap;
  if (request === '@rebble/clay') {
    return originalLoad.call(this, path.join(__dirname, '../node_modules/@rebble/clay/dist/js/index.js'), parent, isMain);
  }
  return originalLoad.call(this, request, parent, isMain);
};
const tel = require('../src/pkjs/battery_telemetry');
require('../src/pkjs/index');

const values = new Array(64).fill(0);
values[0] = 2; values[1] = 42; values[2] = 3; values[3] = 1;
values[5] = 1767225600; values[8] = 87; values[10] = 0; values[11] = 47;
values[13] = 64; values[16 + 32] = 5; values[16 + 4] = 1234;
const crc = tel.crc32Words(values);
handlers.showConfiguration[0]();
for (let index = 0; index < 4; index++) {
  const payload = { TelSeq: 42, TelIndex: index, TelCrc: crc };
  for (let i = 0; i < 16; i++) payload['TelData' + i] = values[index * 16 + i];
  handlers.appmessage[0]({ payload });
}
assert(openedUrl && openedUrl.startsWith('data:text/html'), 'Clay did not open after complete snapshot');
let html = decodeURIComponent(openedUrl.substring(openedUrl.indexOf(',') + 1));
assert(html.includes('SecBatteryTelemetry'));
assert(html.includes('mountBatteryTelemetryExport'));
const exportJson = storage[tel._exportKey];
assert(exportJson && JSON.parse(exportJson).records.length === 1);
const inject = '<script>localStorage.setItem(' + JSON.stringify(tel._exportKey) + ',' +
               JSON.stringify(exportJson) + ');' +
               // Simulate Pebble WebView storage isolation: the full-history
               // key is inaccessible even though a test value was injected.
               'var originalGetItem=Storage.prototype.getItem;Storage.prototype.getItem=function(key){' +
               'if(key===' + JSON.stringify(tel._exportKey) + '){throw new Error("WebView storage isolated");}' +
               'return originalGetItem.call(this,key);};</script>';
html = html.replace('</head>', inject + '</head>');
const autoTest = '<script>window.addEventListener("load",function(){setTimeout(function(){' +
  'var created=null;URL.createObjectURL=function(blob){created=blob;return "blob:telemetry-test";};' +
  'URL.revokeObjectURL=function(){};HTMLAnchorElement.prototype.click=function(){};' +
  'var buttons=document.querySelectorAll("button");function clickButton(label){' +
  'var aliases={"Download JSON":["Download JSON","下载 JSON"],"Copy JSON":["Copy JSON","复制 JSON"],"Share JSON":["Share JSON","分享 JSON"]};' +
  'for(var i=0;i<buttons.length;i++){if((aliases[label]||[label]).indexOf(buttons[i].textContent)>=0){buttons[i].click();return;}}}' +
  'clickButton("Download JSON");' +
  'if(!created){document.body.setAttribute("data-telemetry-download","no-blob");return;}' +
  'created.text().then(function(text){var parsed=JSON.parse(text);' +
  'document.body.setAttribute("data-telemetry-download",parsed.records.length===1?"ok":"bad");' +
  // Simulate Pebble WebView: no Blob/objectURL, clipboard API or Web Share.
  'window.Blob=null;URL.createObjectURL=null;clickButton("Download JSON");' +
  'var ta=document.getElementById("batteryTelemetryJsonText");var fallback=false;' +
  'var embedded=false;try{var fallbackJson=JSON.parse(ta.value);' +
  'fallback=ta.style.display==="block"&&fallbackJson.records.length===1;' +
  'embedded=fallbackJson.receiver.embedded_records===1;}catch(e){}' +
  'document.body.setAttribute("data-telemetry-webview-fallback",fallback?"ok":"bad");' +
  'document.body.setAttribute("data-telemetry-embedded",embedded?"ok":"bad");' +
  'document.execCommand=function(){return false;};' +
  'try{Object.defineProperty(navigator,"clipboard",{value:undefined,configurable:true});}catch(e){}' +
  'clickButton("Copy JSON");' +
  'document.body.setAttribute("data-telemetry-copy-fallback",' +
  '(ta.selectionStart===0&&ta.selectionEnd===ta.value.length&&ta.value.length>0)?"ok":"bad");' +
  'try{Object.defineProperty(navigator,"share",{value:undefined,configurable:true});}catch(e){}' +
  'clickButton("Share JSON");' +
  'document.body.setAttribute("data-telemetry-share-fallback",' +
  '(ta.selectionStart===0&&ta.selectionEnd===ta.value.length&&ta.value.length>0)?"ok":"bad");' +
  '}).catch(function(e){document.body.setAttribute("data-telemetry-download","error");});' +
  '},1200);});</script>';
html = html.replace('</body>', autoTest + '</body>');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log('REAL_CLAY_HTML=' + out);
console.log('REAL_CLAY_EXPORT_RECORDS=1');
