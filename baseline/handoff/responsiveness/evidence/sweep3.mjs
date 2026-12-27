// Each specimen root in a plain block of a given width. Looks for overflow, clipped text, text overlap, and whether arrangement or spacing changes at all.
import fs from 'node:fs';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const DS='/private/tmp/claude-501/s/940882300167/scratchpad/ds/';const {chromium}=createRequire(DS+'x.js')('playwright');
const O=DS+'out/project/components/',HERE='/private/tmp/claude-501/s/643006080528/scratchpad/';
const W=[272,390,600,920];const br=await chromium.launch();const res=[];
const names=fs.readdirSync(O).filter(n=>n!=='Cover'&&fs.existsSync(O+n+'/preview.html'));
const pg=await br.newPage({viewport:{width:1100,height:900}});
for(const n of names){
 const f=HERE+'_p3.html';const base=pathToFileURL(DS+'out/').href;
 fs.writeFileSync(f,fs.readFileSync(O+n+'/preview.html','utf8').replace('<html ','<html data-theme="light" ').replace('<head>',`<head><link rel="stylesheet" href="${base}_tokens.css"><link rel="stylesheet" href="core58/prismata.css"><link rel="stylesheet" href="core58/prismata-theme.css"><link rel="stylesheet" href="core58/layout.css">`).replace('</head>','<style>.ds-page,.a-states,.a-state{zoom:1!important}.a-states{display:block!important;padding:0!important}.a-state{container-type:inline-size;display:block!important;min-inline-size:0!important;max-inline-size:none!important;margin:0 0 40px!important;inline-size:var(--W)!important}.a-state>figcaption{display:none!important}</style></head>'));
 for(const w of W) for(const zoom of w===390?[1,2]:[1]){
  await pg.setViewportSize({width:1400,height:900});
  await pg.goto(pathToFileURL(f).href);
  res.push(...await pg.evaluate(({w,zoom})=>{
   document.documentElement.style.setProperty('--W',w+'px');
   if(zoom!==1){const all=[...document.querySelectorAll('.a-state *')].map(e=>[e,parseFloat(getComputedStyle(e).fontSize),getComputedStyle(e).lineHeight]);for(const [e,s,l] of all){e.style.setProperty('font-size',s*zoom+'px','important');if(l!=='normal')e.style.setProperty('line-height',parseFloat(l)*zoom+'px','important');}}
   const sheets=[...document.styleSheets];const rules=[];(function walk(rs){for(const r of rs){if(r.selectorText)rules.push(r);if(r.cssRules&&r.cssRules.length)walk(r.cssRules);}})(sheets.flatMap(s=>{try{return [...s.cssRules]}catch{return []}}));
   const out=[];
   for(const r of rules){if(!/\.a-|\[data-component/.test(r.selectorText)||/a-state(?![a-z])\s*$/.test(r.selectorText))continue;for(const k of ['inline-size','width','min-inline-size','min-width'])if(/^\d{3,}(\.\d+)?px$/.test(r.style.getPropertyValue(k)))r.style.removeProperty(k);}
   for(const root of document.querySelectorAll('.a-state > *')){const d=root.matches('[data-component]')?root:root.querySelector('[data-component]');const id=document.querySelector('.a-states').dataset.component;(d||root).classList.add('pr-c-'+id);for(const e of [root,...root.querySelectorAll('*')])for(const k of ['inline-size','width','min-inline-size'])if(/^\d{3,}(\.\d+)?px$/.test(e.style?.getPropertyValue(k)||'')&&!(e instanceof SVGElement))e.style.removeProperty(k);}
   for(const st of document.querySelectorAll('.a-state')){
    const root=st.firstElementChild;if(!root)continue;const f=st.getBoundingClientRect(),q=root.getBoundingClientRect();
    let over=0,clip=0,sig=[],sp=[];const texts=[];
    for(const e of [root,...root.querySelectorAll('*')]){
     if(e instanceof SVGElement)continue;const c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden')continue;const b=e.getBoundingClientRect();if(b.width<2||b.height<2)continue;
     let scroller=false,hid=null;for(let p=e.parentElement;p&&p!==st;p=p.parentElement){const o=getComputedStyle(p).overflowX;if(o==='auto'||o==='scroll')scroller=true;if((o==='hidden'||o==='clip')&&!hid)hid=p;}
     if(!scroller&&!hid)over=Math.max(over,b.right-f.right,f.left-b.left);
     if(/flex|grid/.test(c.display)&&e.children.length>1){const k=[...e.children].filter(x=>x.offsetWidth>1&&getComputedStyle(x).position!=='absolute').map(x=>x.getBoundingClientRect());let rows=1;for(let i=1;i<k.length;i++)if(k[i].top>=k[i-1].bottom-1)rows++;sig.push(rows);}
     sp.push(c.paddingLeft,c.paddingTop,c.rowGap,c.columnGap);
     for(const t of e.childNodes)if(t.nodeType===3&&t.textContent.trim()){const r=document.createRange();r.selectNodeContents(t);const z=[...r.getClientRects()].filter(x=>x.width>1&&x.height>1);for(const x of z){texts.push([x.left,x.top,x.right,x.bottom,e]);if(hid&&!scroller){const h=hid.getBoundingClientRect();if(x.right>h.right+1||x.bottom>h.bottom+2||x.left<h.left-1)clip++;}}
      if((c.overflowX==='hidden'||c.overflowX==='clip')&&e.scrollWidth>e.clientWidth+1)clip++;}
    }
    let ov=0;for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){const a=texts[i],b=texts[j];if(a[4]===b[4])continue;const x=Math.min(a[2],b[2])-Math.max(a[0],b[0]),y=Math.min(a[3],b[3])-Math.max(a[1],b[1]);if(x>3&&y>5)ov++;}
    let by='';for(const r of rules){if((r.style.inlineSize||r.style.width||r.style.minInlineSize||r.style.minWidth)&&root.matches(r.selectorText)&&/\d(px)/.test([r.style.inlineSize,r.style.width,r.style.minInlineSize,r.style.minWidth].join()))by+=(/\.a-/.test(r.selectorText)?'specimen ':'core ');}
    if(/px/.test(root.style.width+root.style.inlineSize))by+='inline ';
    out.push({state:st.dataset.modelState,w,zoom,rw:Math.round(q.width),h:Math.round(q.height),over:Math.round(over),clip,ov,sig:sig.join(''),sp:sp.join(),by:[...new Set(by.trim().split(' '))].join('+')});
   }return out;},{w,zoom}).then(a=>a.map(x=>({n,...x}))));
 }}
await br.close();fs.writeFileSync(HERE+'sweep3.json',JSON.stringify(res));console.log(names.length,res.length);
