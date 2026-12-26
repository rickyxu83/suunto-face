'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const cp = require('child_process');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'src/c/main.c'), 'utf8');
// Preserve character offsets while masking comments and literals for brace matching.
const masked = source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, m => m.replace(/[^\n]/g, ' '));
function extract(name) {
  const re = new RegExp('^static [^;{]*\\b'+name+'\\([^;{]*\\)\\s*\\{', 'm');
  const m = re.exec(masked); if (!m) throw new Error('missing function '+name);
  const begin = m.index, brace = masked.indexOf('{',begin); let depth=1, end=brace+1;
  while (depth && end<masked.length) { if(masked[end]==='{')depth++; if(masked[end]==='}')depth--; end++; }
  if(depth)throw new Error('unclosed function '+name); return source.slice(begin,end);
}
const names = ['metric_available','current_steps','steps_string','current_hr_bpm','blink_callback','apply_blink_settings',
  'tap_window_open','bezel_tap_verified','request_redraw','focus_did_handler'];
const code = fs.readFileSync(path.join(__dirname,'main_audit_host.c'),'utf8')
  .replace('/* SOURCE_WRAPPER */',extract('telemetry_mark_layer_dirty'))
  .replace('/* SOURCE_FUNCTIONS */',names.map(extract).join('\n\n'));
const work = fs.mkdtempSync(path.join(os.tmpdir(),'suunto-main-audit-'));
try {
  fs.writeFileSync(path.join(work,'main.c'),code);
  cp.execFileSync('gcc',['-std=c11','-Wall','-Wextra','-Wno-unused-parameter','-fsanitize=undefined',
    '-I'+path.join(root,'test/stubs'),'-I'+path.join(root,'src/c'),path.join(work,'main.c'),'-o',path.join(work,'test')],{stdio:'inherit'});
  cp.execFileSync(path.join(work,'test'),[],{stdio:'inherit'});
} finally { fs.rmSync(work,{recursive:true,force:true}); }
