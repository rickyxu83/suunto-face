'use strict';
// Canvas command geometry only; this is NOT a browser/Pebble pixel-equivalence test.
const assert = require('assert'), fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname,'../src/pkjs/index.js'),'utf8');
const marker = '} else if (page === 2) { // TREND';
const begin = src.indexOf(marker) + marker.length, end = src.indexOf('} else if (page === 3) { // FIT',begin);
assert(begin >= marker.length && end > begin);
const pal = src.slice(src.indexOf('var RAMP_RGB ='),src.indexOf('// ---- 顶栏三格 ----'));
const execute = new Function('S','DEMO','single','x','line','text','textW',
  "var dark=S.style!=='1',fgCss=dark?'white':'black',bgCss=dark?'black':'lcd';"+
  "function rgbCss(a){return a.join(',');} function dispTemp(tc){return S.tempUnit==='1'?Math.round(tc*9/5+32):tc;}"+
  pal+src.slice(begin,end)+'return {pts,tOff,baseY};');
function reference(tr,round,single,accents) {
  const low=Math.min(...tr), hi=Math.max(...tr), base=round?(single?222:220):(single?207:203);
  const top=round?(single?184:192):(single?162:172), bot=base-8, left=round?51:11, right=round?209:189;
  const points=tr.map((v,i)=>[left+Math.trunc((right-left)*i/(tr.length-1)),
    hi===low?Math.trunc((top+bot)/2):bot-Math.trunc((v-low)*(bot-top)/(hi-low))]);
  const rect=[];
  if(hi>low) for(let x=round?48:8;x<=(round?212:192);x+=6) {
    const width=x+1<=(round?212:192)?2:1; rect.push([x,top,width,1],[x,bot,width,1]);
  }
  if(accents) for(let i=0;i<points.length-1;i++) {
    const [xa,ya]=points[i], [xb,yb]=points[i+1], dx=xb-xa, last=i===points.length-2?xb:xb-1;
    for(let x=xa;x<=last;x++) {
      const n=(yb-ya)*(x-xa), y=ya+Math.trunc((n>=0?n+Math.trunc(dx/2):n-Math.trunc(dx/2))/dx);
      const height=base-y,a=y+Math.trunc(height*36/100),b=y+Math.trunc(height*72/100);
      if(a>y)rect.push([x,y,1,a-y]);
      for(let yy=a;yy<b;yy++)if((x+yy)%2===0)rect.push([x,yy,1,1]);
      for(let yy=b;yy<base;yy++)if((x+yy)%4===0&&x%2===0)rect.push([x,yy,1,1]);
    }
  }
  const span=tr.length-1, offsets=span>=3?[0,Math.trunc((span+1)/3),Math.trunc((2*span+1)/3),span]:span===2?[0,1,2]:[0,span];
  return { points, rect, offsets };
}
let count=0;
const seqs=[[5,4,3,4,6,9,11,10,8,6,5,6],Array(12).fill(5),Array.from({length:12},(_,i)=>-20+i),Array.from({length:12},(_,i)=>37-i)];
for(let n=2;n<=11;n++)seqs.push(Array.from({length:n},(_,i)=>(i*7)%11-4));
for(const tr of seqs)for(const round of [false,true])for(const single of [false,true])
for(const accents of [false,true])for(const style of ['0','1'])for(const tempUnit of ['0','1']) {
  const rect=[],arc=[];
  const x={fillRect(...v){assert(v.every(Number.isFinite));rect.push(v);},beginPath(){},arc(...v){arc.push(v);},
    fill(){},moveTo(){},lineTo(){},stroke(){}};
  const got=execute({round,style,accents,tempUnit,timeFmt:tempUnit},{trend:tr},single,x,()=>{},()=>{},str=>String(str).length*6);
  const ref=reference(tr,round,single,accents);
  assert.deepStrictEqual(got.pts,ref.points);assert.deepStrictEqual(rect,ref.rect);assert.deepStrictEqual(got.tOff,ref.offsets);
  assert(got.pts.every(p=>p[0]>=(round?48:8)+3&&p[0]<=(round?212:192)-3&&p[1]<=got.baseY-8));
  assert(arc.every(a=>a[2]===3||a[2]===4));count++;
}
console.log('trend_preview_contract: PASS ('+count+' integer geometry/fill/tick fixture cases; no pixel claim)');
