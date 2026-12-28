/* Prismata. Pure token resolver + CSS exporter. No dependencies.
 *
 * Loadable two ways. In a browser it is a script that reads
 * `window.PRISMATA_TOKENS` and publishes `window.Prismata`. Under a module loader it
 * takes the flat token file directly and exports the same object.
 *
 * The second path exists because a platform library needs `resolve()`, which
 * turns a palette, a mode and a set of preferences into the ~90 custom
 * properties a surface renders from. Without it a library can only load the
 * generated stylesheet, which carries one palette at `:root`, so every per-scope
 * palette and mode it offered was decoration. CONTRACT §1 says to reuse this
 * arithmetic rather than reimplement it, which requires that it can be imported. */
(function(root){
  'use strict';
  const data=root.PRISMATA_TOKENS
    || (typeof module!=='undefined'&&module.exports?require('../tokens/prismata.json'):null);
  if(!data) throw new Error('Load tokens.js before prismata.js');
  /* `chartSeries1` is `--pr-chart-series-1`, not `--pr-chart-series1`. The digit
     boundary is a word boundary here because Prismata already writes its numbered
     properties that way (`--pr-focus-feather-1` predates this), and a scale a
     stylesheet indexes with `var(--pr-chart-series-#{$i})` reads as one. No role
     name carried a digit before the series scale, so nothing renamed. */
  const camelToKebab=s=>s.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()).replace(/([a-z])(\d)/g,'$1-$2');
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const rgba=(hex,alpha)=>`rgba(${rgb(hex).join(', ')}, ${Number(alpha.toFixed(3))})`;
  function luminance(hex){const c=rgb(hex).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722;}
  function contrast(a,b){const [lo,hi]=[luminance(a),luminance(b)].sort((a,b)=>a-b);return (hi+.05)/(lo+.05);}
  const isPaletteEntry=v=>!!v&&typeof v==='object'&&['light','dark'].every(m=>v.modes&&v.modes[m]&&typeof v.modes[m].primary==='string'&&typeof v.modes[m].surface==='string');
  function normalize(value={}){
    const source=value&&typeof value==='object'?value:{}; const state={...data.default};
    for(const [key,range] of Object.entries({atmosphere:[15,100],translucency:[35,85],elevation:[60,150],radius:[14,28],motionSpeed:[.25,2]})){
      if(Number.isFinite(source[key])) state[key]=Math.max(range[0],Math.min(range[1],source[key]));
    }
    if(typeof source.palette==='string'&&Object.hasOwn(data.palettes,source.palette))state.palette=source.palette;
    /* A generated palette (core/palette.js generatePalette) is accepted as an
       object: every role it carries is resolved like an authored palette's. */
    else if(isPaletteEntry(source.palette))state.palette=source.palette;
    if(['light','dark','system'].includes(source.mode))state.mode=source.mode;
    if(['glimmer','reverie','oasis','aura','sky'].includes(source.overlay))state.overlay=source.overlay;
    if(['comfortable','compact'].includes(source.density))state.density=source.density;
    if(['manrope','system'].includes(source.font))state.font=source.font;
    if(typeof source.reduced==='boolean')state.reduced=source.reduced;
    if(typeof source.reduceMotion==='boolean')state.reduceMotion=source.reduceMotion;
    return state;
  }
  /* ---- Stage 3: the states of a control, resolved from the record's neutral recipes ----
     `data.control` carries no colour, only roles, offsets and scales (baseline/record/values.json,
     from seed.json). This turns them into the custom properties a palette, a mode and the
     elevation setting draw. Nothing here names a palette's colour. */

  /* Chroma of an sRGB hex colour in OKLCH (Ottosson), inline so this file stays a standalone
     browser script. The neutral rule of P-41 A reads the light primary's chroma with it. */
  function chromaOf(hex){
    const [r,g,b]=rgb(hex).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),n=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
    return Math.hypot(1.9779984951*l-2.4285922050*m+.4505937099*n,.0259040371*l+.7827717662*m-.8086757660*n);
  }
  /* `[r,g,b]` and alpha of a resolved colour: a hex, or an `rgb()`/`rgba()` with or without spaces. */
  function parseColour(css){
    if(css[0]==='#')return {rgb:rgb(css),alpha:1};
    const n=css.slice(css.indexOf('(')+1,-1).split(',').map(Number);
    return {rgb:n.slice(0,3),alpha:n.length>3?n[3]:1};
  }
  /* A colour moved toward a target in encoded sRGB (B-6), rounded per channel as the record's
     own mix is. */
  const mixRgb=(base,target,amount)=>base.map((v,i)=>Math.round(v+(target[i]-v)*amount));
  const fmt=n=>Number(n.toFixed(4));
  const rgbaOf=(c,alpha)=>`rgba(${c[0]}, ${c[1]}, ${c[2]}, ${fmt(alpha)})`;
  /* How the boards render what the record holds (Stage 7 conformance, B-7). build.js gives Sketch
     an inner shadow's blur as written, and Sketch draws a blur radius R as a Gaussian of
     sigma 0.435R (SHADOW_SIGMA_PER_BLUR) where CSS draws sigma R/2: an inner layer is written
     at 0.87 of its blur. (Outer layers build.js converts, so they stay as written.) */
  const INNER_BLUR=2*0.435;
  /* Sketch interpolates a gradient's colour and alpha separately; CSS interpolates
     premultiplied, which drags a stop's colour toward a transparent neighbour's. Eight steps a
     segment, each a straight mix, draw the boards' gradient within 1/255. */
  const straightStops=stops=>{
    const out=[];
    stops.forEach((st,i)=>{
      const nx=stops[i+1];
      if(!nx){out.push(`${rgbaOf(st.c,st.a)} ${fmt(st.at*100)}%`);return;}
      for(let k=0;k<8;k++){const t=k/8,c=st.c.map((v,j)=>Math.round(v+(nx.c[j]-v)*t)),a=st.a+(nx.a-st.a)*t;out.push(`${rgbaOf(c,a)} ${fmt((st.at+(nx.at-st.at)*t)*100)}%`);}
    });
    return out.join(', ');
  };
  const px=n=>n===0?'0':fmt(n)+'px';
  function stateTokens(s,mode,p,tokens,e,layerInk){
    const dark=mode==='dark',ctl=data.control,ruled=ctl.darkProposals.ruled,out={};
    const eDefault=data.default.elevation/100;
    const roleRgb=role=>parseColour(tokens['--pr-'+role]).rgb;
    const roleColour=role=>parseColour(tokens['--pr-'+role]);
    /* A palette role, optionally moved toward black, white or another role: the record's "ink". */
    const inkOf=ink=>{
      const base=roleRgb(ink.role);
      if(!ink.toward)return base;
      return mixRgb(base,ink.toward==='black'?[0,0,0]:ink.toward==='white'?[255,255,255]:roleRgb(ink.toward),ink.amount);
    };
    const forMode=v=>v&&typeof v==='object'&&!Array.isArray(v)&&('light' in v||'dark' in v)?v[mode]:v;
    const scaleOf=v=>v==null?1:forMode(v);
    /* R-44 1A (P-41 A): Graphite and Fog, and any generated palette whose light primary has
       OKLCH chroma at or below the rule's limit, draw dark hover and pressed at 1.6 times. */
    const q9=ruled.q9;
    const entry=typeof s.palette==='object'?s.palette:data.palettes[s.palette];
    const neutral=dark&&(typeof s.palette==='string'?q9.palettes.includes(s.palette):chromaOf(entry.modes.light.primary)<=ctl.darkProposals.q9.neutralRule.chromaMax);
    const boost=(layers,state)=>neutral&&(state==='face'||q9.buttonStates.includes(state))?layers.map(l=>({...l,alpha:Math.min(1,l.alpha*q9.boost)})):layers;
    /* One state's shadows, as the record's stateElevation(): the base elevation's layers, the
       outer ones scaled with the elevation setting and the inner ones fixed, then the layers
       the state adds. An added outer layer is written at the default elevation, so it scales
       by the setting relative to that. */
    const layersOf=spec=>{
      const base=data.elevation[spec.base][mode].map(l=>({inner:!!l.inner,x:l.x||0,y:l.y,blur:l.blur,...(c=>({rgb:c.rgb,alpha:c.alpha}))(parseColour(layerInk(l.ink)))}));
      const list=[];
      for(const inner of [false,true]){
        const rule=(inner?spec.inner:spec.outer)||{};
        base.filter(l=>l.inner===inner).forEach((l,i)=>{
          if(rule.keep&&!rule.keep.includes(i))return;
          const alpha=Math.min(1,l.alpha*scaleOf(rule.alphaScale));
          list.push(inner?{...l,alpha}:{inner,x:l.x*e,y:l.y*e*(rule.yScale||1),blur:l.blur*e*(rule.blurScale||1),rgb:l.rgb,alpha});
        });
      }
      for(const l of (forMode(spec.add)||[])){
        const k=l.inner?1:e/eDefault;
        list.push({inner:!!l.inner,x:l.x*k,y:l.y*k,blur:l.blur*k,rgb:inkOf(l),alpha:forMode(l.alpha)});
      }
      return list;
    };
    /* Sketch paints a layer list last-on-top and CSS first-on-top, so every list is written in
       the reverse of the record's order (Stage 7 conformance, B-7). A control's shell carries a
       1px rim: Sketch strokes it inside the shape, over the fill and its inner shadows, while CSS
       makes it a border and starts inset shadows at the padding edge, 1px in. A -1px spread
       starts them at the outer edge again, under the rim, as the boards draw them. */
    const layerCss=(l,rimmed)=>`${l.inner?'inset ':''}${px(l.x)} ${px(l.y)} ${px(l.inner?Number((l.blur*INNER_BLUR).toFixed(4)):l.blur)}${rimmed&&l.inner?' -1px':''} ${rgbaOf(l.rgb,l.alpha)}`;
    const sketchOrder=(list,rimmed)=>list.slice().reverse().map(l=>layerCss(l,rimmed)).join(', ');
    /* CSS animates two box-shadow lists layer by layer. The four states are put on one list of
       slots, a slot being a geometry (inset, x, y, blur); a state with no layer for a slot gets
       a transparent twin of another state's. Each list keeps its own painting order. */
    const geometry=l=>[l.inner?1:0,fmt(l.x),fmt(l.y),fmt(l.blur)].join('|');
    const align=lists=>{
      const slots=[];
      for(const list of lists){
        const seen={};let at=-1;
        for(const l of list){
          const id=geometry(l)+'#'+(seen[geometry(l)]=(seen[geometry(l)]||0)+1);
          let i=slots.findIndex(x=>x.id===id);
          if(i<0){slots.splice(at+1,0,{id,twin:{...l,alpha:0}});i=at+1;}
          at=Math.max(at,i);
        }
      }
      return lists.map(list=>{
        const seen={},byId=new Map();
        for(const l of list)byId.set(geometry(l)+'#'+(seen[geometry(l)]=(seen[geometry(l)]||0)+1),l);
        return slots.map(x=>byId.get(x.id)||x.twin);
      });
    };
    const K=ctl.states;
    const states=['default','hover','pressed','loading'];
    const specs={default:{base:'float'},hover:K.hover.elevation,pressed:K.pressed.elevation,loading:K.loading.elevation};
    const aligned=align(states.map(st=>boost(layersOf(specs[st]),st)));
    states.forEach((st,k)=>{
      const S=K[st]||{};
      out[`--pr-button-${st}-shadow`]=sketchOrder(aligned[k],true);
      /* The same list for a shell with no border, whose rim is the list's own top layer
         (prismata.css, "The rim as Sketch strokes it"): its inner layers start at the edge. */
      out[`--pr-button-${st}-glass`]=sketchOrder(aligned[k],false);
      out[`--pr-button-${st}-offset`]=`${fmt(S.translateY||0)}px`;
      out[`--pr-button-${st}-light-opacity`]=String(S.lightOpacity==null?1:S.lightOpacity);
    });
    out['--pr-button-pressed-pad-squeeze']=`${K.pressed.padSqueeze}px`;
    /* HP-1: in the modes the record names, a hovered primary or secondary pad and a finished checkout
       step's words are mixed toward black, so the label over hover's lights reads at 4.5:1. In every
       other mode they are the role as it is. */
    const HC=data.pointerStates.contrast,darker=HC.modes.includes(mode);
    const hoverInk=role=>darker?`rgb(${inkOf({role,toward:'black',amount:HC.amount}).join(', ')})`:tokens['--pr-'+role];
    for(const role of HC.pads)out[`--pr-button-hover-${role}`]=hoverInk(role);
    out['--pr-step-done-ink']=hoverInk('primary');
    /* Hover's convex shell, and the bulge across the pad (the face), whose edges are inner layers. */
    const convex=forMode(K.hover.convex);
    const stopOf=(st,at)=>({c:inkOf(st),a:forMode(st.alpha),at});
    out['--pr-button-hover-convex']=`linear-gradient(${K.hover.convex.angle}deg, ${straightStops([stopOf(convex.from,0),stopOf(convex.to,1)])})`;
    const face=K.hover.face[mode];
    out['--pr-button-hover-face']=`linear-gradient(${K.hover.face.angle}deg, ${straightStops(face.stops.map(st=>stopOf(st,st.at)))})`;
    out['--pr-button-hover-face-shadow']=sketchOrder(boost(face.inner.map(l=>({inner:true,x:l.x,y:l.y,blur:l.blur,rgb:inkOf(l),alpha:l.alpha})),'face'),false);
    /* R-44 2A, 3A and 4A. */
    out['--pr-quiet-dark-wash']=dark?rgbaOf(ruled.q10.lift.rgb,ruled.q10.lift.alpha):'transparent';
    out['--pr-button-danger-hover-rim']=dark?tokens['--pr-'+ruled.q14.rim]:'initial';
    const lit=dark?inkOf(ruled.q11.lit):[255,255,255];
    out['--pr-resin-inner-light']=`rgb(${lit.join(', ')})`;
    /* The shell's top inner light, as the float draws it: white in light, the
       palette's light in dark (R-34, R-44 4A). A box that draws one rim of its
       own (the outlined choice box) takes this instead of the white rim. */
    const topLight=data.elevation.float[mode].find(l=>l.inner);
    out['--pr-shell-rim-light']=(c=>rgbaOf(c.rgb,c.alpha))(parseColour(layerInk(topLight.ink)));
    /* Quiet: the material stays, the contrast and the light drop (the disabled opacity). */
    out['--pr-state-quiet-opacity']=String(K.disabled.opacity);
    /* The selected face's tint (R-31, R-39). */
    out['--pr-selected-tint']=rgbaOf(roleRgb(ctl.selectedTint.role),ctl.selectedTint.alpha[mode]);
    /* The skeleton: its bone (R-44 5A) and the band that crosses the group (R-8). */
    const bone=ctl.skeleton.bone[mode];
    out['--pr-skeleton-bone']=bone.toward?`rgb(${inkOf(bone).join(', ')})`:tokens['--pr-'+bone.role];
    const glint=ctl.skeleton.glint[mode].stops;
    out['--pr-skeleton-glint']=`linear-gradient(90deg, ${straightStops(glint.map(([at,role,a])=>({c:roleRgb(role),a,at})))})`;
    out['--pr-skeleton-glint-width']=fmt(ctl.skeleton.glint.width*100)+'%';
    /* The band as a fraction of the group's width, for the band's own size and travel (02-mechanisms s10). */
    out['--pr-skeleton-band']=String(ctl.skeleton.glint.width);
    /* The loading ring (R-6, R-12): the prismatic comet on an edge track, or on a tinted pad
       a comet of the label's ink on a track of it. */
    const P=K.loading.progress;
    /* the record's arc starts where Sketch's angular gradient does, at three o'clock; CSS starts at twelve */
    const comet=rgbOf=>`conic-gradient(from 90deg, ${P.arc.map(([at,role,a])=>`${rgbaOf(rgbOf(role),a)} ${fmt(at*100)}%`).join(', ')})`;
    out['--pr-loading-ring-arc-ink']=comet(roleRgb);
    const track=roleColour(P.track.role);
    out['--pr-loading-ring-track-ink']=rgbaOf(track.rgb,track.alpha);
    for(const [variant,ink] of Object.entries(P.inkOn)){
      out[`--pr-loading-ring-${variant}-arc-ink`]=comet(()=>roleRgb(ink));
      out[`--pr-loading-ring-${variant}-track-ink`]=rgbaOf(roleRgb(ink),P.inkTrackAlpha);
    }
    out['--pr-loading-ring-tinted-track']=out['--pr-loading-ring-primary-track-ink'];
    out['--pr-loading-ring-size']=P.size+'px';out['--pr-loading-ring-stroke']=P.stroke+'px';out['--pr-loading-ring-gap']=P.gap+'px';
    out['--pr-loading-ring-slot']=(P.size+P.gap)+'px';
    out['--pr-loading-ring-still-rotation']=P.frames[0]+'deg';
    /* Each track's delay (02-mechanisms §7), timed as the durations are: divided
       by the motion speed, and none at all with reduced motion, where every part
       takes its end value at once. */
    for(const way of ['enter','exit'])for(const tr of K.loading.transitions[way].tracks)
    {
      const t=v=>(s.reduceMotion?0:Math.round(Math.min(data.motion.maxDuration,v/s.motionSpeed)*100)/100)+'ms';
      out[`--pr-loading-${way}-${tr.part}-delay`]=t(tr.delay);
      /* R-7: each track's own confirmed length, so loading stays 340 and 380ms
         when the small timing tokens double (R-42). */
      out[`--pr-loading-${way}-${tr.part}-duration`]=t(tr.ms!=null?tr.ms:data.motion[tr.duration]);
    }
    /* An indeterminate bar held still (R-13): 40% of its track, centred. */
    const still=data.component.progressBar.stillSegment;
    out['--pr-progress-still-width']=fmt(still.width*100)+'%';
    out['--pr-progress-still-left']=fmt((still.centre-still.width/2)*100)+'%';
    return out;
  }
  /* Colour atmosphere below 100 (R-52, R-54), the baseline's formula (baseline/tools/atmosphere.mjs):
     a light or shade colour keeps its alpha and its OKLab lightness, and its OKLab a and b are
     multiplied by k. sRGB <-> OKLab by Ottosson's matrices, rounded per channel as the record is. */
  const linear=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};
  const encode=v=>{const e=v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;return Math.max(0,Math.min(255,Math.round(e*255)));};
  function drainRgb(c,k){
    if(k>=1)return c.slice();
    const [r,g,b]=c.map(linear);
    const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),q=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
    const L=.2104542553*l+.793617785*m-.0040720468*q,A=(1.9779984951*l-2.428592205*m+.4505937099*q)*k,B=(.0259040371*l+.7827717662*m-.808675766*q)*k;
    const l3=(L+.3963377774*A+.2158037573*B)**3,m3=(L-.1055613458*A-.0638541728*B)**3,s3=(L-.0894841775*A-1.291485548*B)**3;
    return [encode(4.0767416621*l3-3.3077115913*m3+.2309699292*s3),encode(-1.2684380046*l3+2.6097574011*m3-.3413193965*s3),encode(-.0041960863*l3-.7034186147*m3+1.707614701*s3)];
  }
  const hexOf=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
  function resolve(value={},mode='light'){
    const s=normalize(value);mode=mode==='dark'?'dark':'light';const p0=(typeof s.palette==='object'?s.palette:data.palettes[s.palette]).modes[mode];
    /* The atmosphere's level (R-52): backdrop alpha follows the level at 3.x's scale (a level is
       core 3.x's value / 0.9); the palette's light roles keep max(t, floor) of their chroma. */
    const atm=data.atmosphere,level=s.atmosphere,coreLevel=level*atm.coreFactor,keep=level<100?Math.max(level/100,atm.floor):1;
    const lightRoles=['decorative','companion','glow'];
    const p=keep<1?Object.assign({},p0,Object.fromEntries(lightRoles.filter(r=>p0[r]).map(r=>[r,hexOf(drainRgb(rgb(p0[r]),keep))]))):p0;
    const shade=c=>keep<1?drainRgb(c,keep):c;const e=s.elevation/100;const tint=s.translucency/100;const dark=mode==='dark';
    const ms=duration=>(s.reduceMotion?0:Math.round(Math.min(data.motion.maxDuration,duration/s.motionSpeed)*100)/100)+'ms';
    const tokens={};for(const [key,val] of Object.entries(p))tokens['--pr-'+camelToKebab(key)]=val;
    /* Coloured glass casts a coloured shadow. The light a material refracts is the light
       that reaches the surface beneath it, so the shadow carries the palette's companion
       hue instead of neutral grey. The mix is on the colour only. The alpha of each
       layer is preserved exactly, because tinting a shadow must not also deepen it. */
    const mixInto=(base,tint,amount)=>{
      const [br,bg,bb]=base,[tr,tg,tb]=rgb(tint);
      const m=(a,b)=>Math.round(a+(b-a)*amount);
      return [m(br,tr),m(bg,tg),m(bb,tb)];
    };
    const SHADOW_TINT=dark?0.40:0.34;
    const base=dark?[0,0,0]:[39,24,68];
    /* The shadow ink is a shade: mixed from the record's companion, then drained as a whole. */
    const tinted=shade(mixInto(base,p0.companion,SHADOW_TINT));
    const ink=alpha=>`rgba(${tinted[0]}, ${tinted[1]}, ${tinted[2]}, ${alpha})`;
    const shadow=ink(dark?'.55':'.18');const contact=ink(dark?'.50':'.15');const highlight=dark?'rgba(255,255,255,.17)':'rgba(255,255,255,.85)';
    /* The resting shadows are data (`elevation` in the token file). The elevation
       setting scales the shadows beneath a surface; its edge lines stay put. */
    const layerInk=({role,toward,amount,alpha,strength})=>{
      if(role==='contact')return alpha!=null?ink(alpha):strength!=null?ink(Number(((dark?.50:.15)*strength).toFixed(4))):contact;
      if(role==='cast')return alpha!=null?ink(alpha):strength!=null?ink(Number(((dark?.55:.18)*strength).toFixed(4))):shadow;
      if(role==='highlight')return alpha!=null?`rgba(255, 255, 255, ${alpha})`:highlight;
      /* Every elevation layer is a shade: its colour from the record's role, then drained. */
      const [r,g,b]=shade(toward?mixInto(rgb(p0[role]),toward==='black'?'#000000':'#ffffff',amount):rgb(p0[role]));
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };
    const px=n=>n===0?'0':n+'px';
    const num=v=>Number(v.toFixed(4));
    const resting=level=>data.elevation[level][mode].map(l=>{
      const x=l.x||0;
      return l.inner
        ?`inset ${px(x)} ${px(l.y)} ${px(l.blur)} ${layerInk(l.ink)}`
        :`${px(num(x*e))} ${px(num(l.y*e))} ${px(num(l.blur*e))} ${layerInk(l.ink)}`;
    }).join(', ');
    Object.assign(tokens,{
      '--pr-font':s.font==='manrope'?'Manrope, system-ui, sans-serif':'system-ui, sans-serif',
      '--pr-radius':s.radius+'px','--pr-space':s.density==='compact'?'14px':'20px',
      '--pr-reading':data.typography.readingSize+'px',
      /* The body's leading, the type scale's `body` step before density: the
         value `prismata.css` gives the page, so a recipe that reads the token
         sets the lines the page around it sets (D-41). */
      '--pr-leading':String(data.typography.scale.body.leading),
      '--pr-foundation-muted':p.text,
      '--pr-plastic-inactive':data.material.plasticInactive[mode],
      '--pr-atmosphere-one':rgba(p0.decorative,coreLevel/100*(dark?.29:.24)),
      '--pr-atmosphere-two':rgba(p0.companion,coreLevel/100*(dark?.23:.19)),
      /* Plastic is opaque, so it cannot refract; it emits. This is the palette's own
         glow carried by the foundation, at the intensity the active scheme's atmosphere
         setting asks for: the base glow of the primary plus the scheme's tint. */
      '--pr-atmosphere-glow':rgba(p0.glow,coreLevel/100*(dark?.18:.14)),
      /* P-46 A: the level, the share of chroma light and shade keep, and the colours at 100, so a
         product can scope another level in plain CSS (prismata.css, where relative colour is supported). */
      /* The spacing floors for the density (R-41, R-46), small controls' values, and the field
         rim (R-50): what prismata.css clamps to (P-47 A). */
      ...Object.fromEntries(Object.entries(data.floors[s.density]).filter(([,v])=>typeof v==='number').map(([k,v])=>['--pr-floor-'+camelToKebab(k),v+'px'])),
      ...Object.fromEntries(Object.entries(data.floors[s.density].small).map(([k,v])=>['--pr-floor-small-'+camelToKebab(k),v+'px'])),
      '--pr-field-rim':data.floors.fieldRim[s.density]+'px',
      /* The spacing steps for the density (RS-1): how far apart two things sit by their relationship.
         They are lengths in px on purpose: spacing does not grow when text is enlarged (S-11). */
      ...(data.steps?Object.fromEntries(Object.entries(data.steps[s.density]).flatMap(([k,v])=>typeof v==='number'?[['--pr-step-'+camelToKebab(k),v+'px']]:[['--pr-step-'+camelToKebab(k)+'-min',v.min+'px'],['--pr-step-'+camelToKebab(k)+'-max',v.max+'px']])):{}),
      '--pr-target-min':data.target.min+'px',
      /* The sizing contract (prismata.json sizing): each minimum and maximum for the density, so the
         stylesheet keeps them; the bubble's maximum is a share of its thread. */
      ...Object.fromEntries(['min','max'].flatMap((side)=>Object.entries((data.sizing||{})[side]||{}).map(([k,v])=>['--pr-sizing-'+side+'-'+camelToKebab(k),k==='bubble'?(v*100)+'%':(typeof v==='object'?v[s.density]:v)+'px']))),
      '--pr-atmosphere-level':String(level/100),'--pr-atmosphere-hue':String(Math.max(level/100,atm.floor)),
      '--pr-decorative-base':p0.decorative,'--pr-companion-base':p0.companion,'--pr-glow-base':p0.glow,
      '--pr-atmosphere-one-base':rgba(p0.decorative,atm.coreFactor*(dark?.29:.24)),
      '--pr-atmosphere-two-base':rgba(p0.companion,atm.coreFactor*(dark?.23:.19)),
      '--pr-atmosphere-glow-base':rgba(p0.glow,atm.coreFactor*(dark?.18:.14)),
      '--pr-frost-fill':s.reduced?p.surface:rgba(p.surface,Math.min(.94,tint+.1)),
      '--pr-glass-fill':s.reduced?p.surface:rgba(p.surface,data.material.glassOpacity),
      '--pr-content-fill':s.reduced?p.surface:rgba(p.surface,data.material.contentOpacity),
      '--pr-content-own-base':p.contentOwnSurface||p.primarySoft,
      '--pr-content-own-fill':s.reduced?(p.contentOwnSurface||p.primarySoft):rgba(p.contentOwnSurface||p.primarySoft,data.material.contentOpacity),
      '--pr-content-feather':s.reduced?'0px':data.material.contentFeather+'px',
      /* How far the Haze content fill is held back from a Resin surface's own
         rim. The fill and its feather are tokens, and the inset is published
         with them: a platform library that reads only the tokens could
         otherwise carry every Haze token and still paint no fill. */
      '--pr-haze-inset':data.component.haze.inset+'px',
      /* Control geometry: 26px boxes, a 44×28 track, .55 for a disabled
         control. The same numbers are published as tokens a platform library
         reads, and two statements of one value is the drift CONTRACT §1
         forbids, so `prismata.css` reads these and its literal is the fallback
         only. */
      '--pr-action-disabled-opacity':String(data.component.action.disabledOpacity),
      '--pr-choice-box-size':data.component.choice.boxSize+'px',
      '--pr-choice-box-radius':data.component.choice.boxRadius+'px',
      '--pr-switch-track-width':data.component.switch.trackWidth+'px',
      '--pr-switch-track-height':data.component.switch.trackHeight+'px',
      /* Chart geometry. A chart's colours vary with the palette and arrive with
         the other roles above; these do not vary at all. They are published
         here because the catalogue says "line weight follows the stroke scale"
         and "point size is a scale, not an arbitrary radius", and a scale
         left to each renderer becomes two scales. */
      '--pr-chart-line-stroke':data.component.chart.lineStroke+'px',
      '--pr-chart-stroke':data.component.chart.stroke+'px',
      '--pr-chart-fine-stroke':data.component.chart.fineStroke+'px',
      '--pr-chart-hairline':data.component.chart.hairline+'px',
      '--pr-chart-point-min':data.component.chart.pointMin+'px',
      '--pr-chart-point-max':data.component.chart.pointMax+'px',
      '--pr-chart-bar-radius':data.component.chart.barRadius+'px',
      '--pr-chart-cell-gap':data.component.chart.cellGap+'px',
      '--pr-chart-ring-thickness':String(data.component.chart.ringThickness),
      '--pr-chart-fill-opacity':String(data.component.chart.fillOpacity),
      '--pr-chart-link-opacity':String(data.component.chart.linkOpacity),
      '--pr-chart-gauge-sweep':data.component.chart.gaugeSweep+'deg',
      '--pr-progress-ring-stroke':data.component.progress.ringStroke+'px',
      /* R-65: a glyph is drawn this many times its box (the sprite's paths carry it); R-66 gives it room */
      '--pr-icon-scale':String(data.component.icon.scale),
      /* R-66: a symbol well grows by icon.well around its 1.5x glyph; R-67: a field holding the magnifier or calendar takes icon.field */
      '--pr-symbol-well-size':(32+data.component.icon.well)+'px',
      '--pr-icon-field':data.component.icon.field+'px',
      '--pr-content-muted':p.muted,
      '--pr-content-own-text':p.onPrimarySoft,
      '--pr-stone-feather':s.reduced?'0px':data.material.stoneFeather+'px',
      /* Scrollbars.
         The thumb is ink, not material. A thumb painted in the material's own
         surface colour is invisible: a white thumb at 62% over a white Frost
         panel is a white panel. The Frost thumb is the palette's ink, as the
         panel's own text is, and the Resin thumb is the palette's primary,
         because Resin is the floating control plane and a scrollbar there is a
         control. Both clear 3:1 against surface, surfaceAlt and canvas in every
         palette and both modes, which validate-tokens asserts.
         The track stays a faint channel so the panel shows through. */
      '--pr-scrollbar-width':data.component.scrollbar.width+'px',
      '--pr-scrollbar-thumb-min':data.component.scrollbar.thumbMinLength+'px',
      '--pr-scrollbar-inset':data.component.scrollbar.inset+'px',
      '--pr-scroll-fade':data.component.scrollArea.fadeDepth+'px',
      /* The scroll area's own scrollbar, the one the baseline draws: 6pt across, 8pt in
         from the viewport's side and from both ends. */
      '--pr-scroll-area-inset':data.component.scrollArea.inset+'px',
      /* An overlay's pointer, and the widths past which an anchored surface stops
         being anchored to anything. */
      '--pr-overlay-arrow-size':data.component.overlayArrow.size+'px',
      '--pr-overlay-arrow-radius':data.component.overlayArrow.radius+'px',
      '--pr-overlay-max-width':data.component.overlay.maxWidth+'px',
      '--pr-overlay-tooltip-max-width':data.component.overlay.tooltipMaxWidth+'px',
      /* Focus, as two properties rather than as a recipe each platform retypes.
         Prismata's focus is a crisp 2px primary core at 3px offset inside a
         four-layer feathered halo. `prismata.css` writes it out longhand, which
         works for a stylesheet that can use `:focus-visible` on a native
         element and is no use to a library styling a shell that wraps one.
         Published here so there is one recipe, in one place, and CONTRACT §1
         is kept. */
      /* The inner edge a control's well is drawn with. A Card and a Slider both
         read it, so it belongs to the system; the preview's own `controls.css`
         is a layer a library must not load. */
      '--pr-control-edge':rgba(p.outline,0.18),
      /* The two tints the Resin control sheen is built from. Like
         `--pr-control-edge` above, they are published here so the sheen ships
         with the library and does not live only in the preview's
         `controls.css`. Adopted 21 September 2026 with the rest of D-11.

         `--pr-control-color` is the decorative tint that gives the control its
         body; `--pr-control-light` is the glow that lights its top-left corner.
         Both go down in dark mode, the opposite of the focus feathers. On a
         deep canvas the sheen is already reading against very little, and
         holding it at the light-mode strength makes a control look lit from
         inside rather than lit from above. */
      /* `color-mix` rather than a resolved `rgba`, the one place in this theme
         that departs from the convention, for two measured reasons. A resolved
         `rgba` alpha is quantised to 8 bits by the time a browser serialises it
         (0.126 comes back as 0.125), and an A/B of the site against this
         library put a worst channel delta of 2 on the playground's controls
         from that alone. And a mix keeps the tint tracking `--pr-glow` and
         `--pr-decorative`, so a product that retints either gets a sheen that
         follows, where a resolved value would not. The preview writes these as
         mixes, so a mix is also what makes the adoption exact. */
      '--pr-control-color':`color-mix(in srgb,var(--pr-decorative) ${dark?7:8.4}%,transparent)`,
      '--pr-control-light':`color-mix(in srgb,var(--pr-glow) ${dark?9.8:12.6}%,transparent)`,
      '--pr-focus-core':p.primary,
      '--pr-focus-core-width':'2px',
      '--pr-focus-core-offset':'3px',
      /* The four feather colours, `--pr-focus-feather-1` to `-4`, published
         rather than inlined into `--pr-focus-ring`. A named property can be
         compared by a gate, and a product can retint the falloff without
         restating the whole recipe (D-11).

         Dark mode lifts them: 56/38/22/11 against light's 46/30/17/8. Without
         the lift the falloff goes thin against a deep canvas. Meridian decided
         on 21 September 2026 that the library carries it. */
      ...Object.fromEntries((dark?[56,38,22,11]:[46,30,17,8])
        .map((pct,i)=>[`--pr-focus-feather-${i+1}`,rgba(p.primary,pct/100)])),
      /* The broad layer's colour, and the one part of focus that is not the
         primary: it is `--pr-decorative`, so the lift under a focused control
         carries the palette's own shadow hue instead of tinting everything
         purple. */
      '--pr-focus-shadow':rgba(p.decorative,0.27),
      /* Six layers: the four-layer halo, then two that lift.

         Spreads are 1/3/6/11, not 2/6/12/22: the halo was halved at Meridian's
         request, and 2/6/12/22 is the withdrawn recipe.

         The pair beneath, `0 8px 18px` directional and `0 22px 40px` broad, is
         the lift a focused control makes, which `components.md` describes as
         Prismata's own behaviour. Meridian decided on 21 September that the
         library carries them, so this is the whole recipe and the preview's
         copy is redundant.

         Written as `var()` references to the properties above, the shape the
         preview uses. It keeps the recipe readable at the point of use and
         lets the two be compared layer by layer. */
      '--pr-focus-ring':[
        ...[[6,1,1],[16,3,2],[30,6,3],[54,11,4]]
          .map(([blur,spread,n])=>`0 0 ${blur}px ${spread}px var(--pr-focus-feather-${n})`),
        /* The directional layer borrows the second feather instead of naming a
           fifth colour: a lift that is a shade of the halo above it reads as
           the same light source. */
        '0 8px 18px var(--pr-focus-feather-2)',
        '0 22px 40px var(--pr-focus-shadow)',
      ].join(','),
      /* The spacing scale and the shell's geometry. Neither varies with palette,
         mode or density; they are published as custom properties so a product
         writing plain CSS reaches the same values the libraries compile against.
         `--pr-space` above is the density-aware padding step and is separate. */
      ...Object.fromEntries(Object.entries(data.spacing).map(([k,v])=>['--pr-spacing-'+k,v+'px'])),
      /* The type scale, derived here rather than in each platform library. Density
         tightens leading and never the size: shrinking text at higher density
         trades legibility for space, which Prismata does not do. */
      ...Object.fromEntries(Object.entries(data.typography.scale).flatMap(([step,v])=>{
        const lead=Math.round(v.leading*(s.density==='compact'?0.92:1)*1000)/1000;
        return [
          ['--pr-text-'+step+'-size',Math.round(data.typography.readingSize*v.ratio*100)/100+'px'],
          ['--pr-text-'+step+'-leading',String(lead)],
          ['--pr-text-'+step+'-tracking',v.tracking],
          ['--pr-text-'+step+'-weight',String(v.weight)],
        ];
      })),
      ...Object.fromEntries(Object.entries(data.component.layout).map(
        ([k,v])=>['--pr-layout-'+k.replace(/([a-z0-9])([A-Z])/g,'$1-$2').toLowerCase(),v+'px'])),
      '--pr-scrollbar-frost-thumb':s.reduced?p.text:rgba(p.text,0.55),
      '--pr-scrollbar-resin-thumb':s.reduced?p.primary:rgba(p.primary,0.80),
      '--pr-scrollbar-track':s.reduced?p.surfaceAlt:rgba(p.outline,0.12),
      /* A scroll area has no material, so its scrollbar is neither Frost's nor Resin's: the
         baseline draws it in the palette's muted ink, the thumb at 60% on a track at 16%. */
      '--pr-scroll-area-thumb':s.reduced?p.muted:rgba(p.muted,0.60),
      '--pr-scroll-area-track':s.reduced?p.surfaceAlt:rgba(p.muted,0.16),
      '--pr-overlay-dim':rgba(data.material.mirageColor,data.material.mirageOpacity),
      '--pr-mirage-fill':rgba(data.material.mirageColor,data.material.mirageOpacity),
      '--pr-label-fill':s.reduced?p.surface:rgba(p.surface,dark?data.material.labelVeilDark:data.material.labelVeil),
      '--pr-frost-blur':s.reduced?'0px':data.material.frostBlur+'px','--pr-glass-blur':s.reduced?'0px':data.material.glassBlur+'px',
      '--pr-frost-saturation':data.material.frostSaturation+'%','--pr-glass-saturation':data.material.glassSaturation+'%','--pr-grain-opacity':String(data.material.grainOpacity),
      '--pr-frost-distortion':String(data.material.frostDistortion),'--pr-frost-depth':String(data.material.frostDepth),
      '--pr-resin-distortion':String(data.material.resinDistortion),'--pr-resin-depth':String(data.material.resinDepth),
      '--pr-glass-brightness':s.reduced?'1':String(data.material.glassBrightness[mode]),
      '--pr-edge':rgba(p.outline,dark?.34:.25),'--pr-rim':highlight,
      '--pr-dialog-rim':dark?'rgba(255, 255, 255, 0.4)':highlight,
      /* The two inks the composed shadows are built from, exported so a one-off
         shadow can be made of Prismata's ink instead of a literal.

         Prismata's shadow ink is palette-tinted: the base violet mixed with the
         palette's companion, so a shadow in Ion is a different colour from a
         shadow in Fuchsia, and it darkens in dark mode. A literal cannot do
         either. `controls.css` carries eleven hard-coded `#080b24…` values, a
         fixed dark navy, and those eleven shadows are the one part of the
         preview that does not follow the palette. Naming the ink makes
         replacing them a substitution (D-9). */
      '--pr-shadow-contact':contact,
      '--pr-shadow-cast':shadow,
      '--pr-shadow-content':resting('content'),
      '--pr-shadow-panel':resting('panel'),
      '--pr-shadow-float':resting('float'),
      '--pr-shadow-raised':resting('raised'),
      '--pr-shadow-dipped':resting('dipped'),
      '--pr-press':ms(data.motion.press),'--pr-state':ms(data.motion.state),'--pr-spatial':ms(data.motion.spatial),
      '--pr-exit':ms(data.motion.exit),'--pr-motion-enabled':s.reduceMotion?'0':'1',
      '--pr-travel-panel':data.motion.distance.panel+'px','--pr-travel-floating':data.motion.distance.floating+'px','--pr-travel-content':data.motion.distance.content+'px','--pr-travel-exit':data.motion.distance.exit+'px',
      '--pr-ease-enter':data.motion.easing.enter,'--pr-ease-settle':data.motion.easing.settle,'--pr-ease-exit':data.motion.easing.exit
    });
    for(const [name,pair] of Object.entries(data.status[mode])){tokens[`--pr-${name}-ink`]=pair.ink;tokens[`--pr-${name}-surface`]=pair.surface;}
    for(const name of ['material','liquid','flow','departure'])tokens['--pr-'+name]=ms(data.motion[name]);
    for(const name of ['depth','feather'])tokens['--pr-travel-'+name]=data.motion.distance[name]+'px';
    tokens['--pr-motion-max-travel']=data.motion.maxTravel+'px';
    tokens['--pr-motion-speed']=String(s.motionSpeed);
    tokens['--pr-motion-max-duration']=data.motion.maxDuration+'ms';
    // Named material exports, retaining legacy variables for existing adopters.
    const aliases={'plastic-fill':'canvas','resin-fill':'glass-fill','resin-blur':'glass-blur','resin-saturation':'glass-saturation','haze-fill':'content-fill','haze-feather':'content-feather','haze-own-fill':'content-own-fill','stone-fill':'label-fill'};
    for(const [name,legacy] of Object.entries(aliases))tokens['--pr-'+name]=tokens['--pr-'+legacy];
    const ownOverlay=(steps)=>{
      let c=rgb(p.canvas);
      for(const [colorRgb,a] of steps)c=c.map((v,i)=>v*(1-a)+colorRgb[i]*a);
      const r=c.map(v=>Math.round(v));
      return `rgba(${r[0]}, ${r[1]}, ${r[2]}, ${data.overlay.accessible.opacity})`;
    };
    const surfRgb=rgb(p.surface),mirageRgb=rgb(data.material.mirageColor);
    const resinFill=rgba(p.surface,data.material.glassOpacity);
    const halfMirage=rgba(data.material.mirageColor,data.material.mirageOpacity*data.overlay.glimmer.dim);
    const frostAlpha=Math.min(.94,tint+.1),frostFill=rgba(p.surface,frostAlpha);
    const oasisFill=rgba(p.surface,data.material.contentOpacity*data.overlay.oasis.opacity);
    const stoneAlpha=dark?data.material.labelVeilDark:data.material.labelVeil,stoneFill=rgba(p.surface,stoneAlpha);
    const skyPaint=`var(--pr-atmosphere-image) ${p.canvas}`;
    const overlays={
      glimmer:`linear-gradient(${resinFill}, ${resinFill}), ${halfMirage}`,
      reverie:frostFill,
      oasis:oasisFill,
      aura:stoneFill,
      sky:skyPaint,
    };
    const accessibleOverlays={
      glimmer:ownOverlay([[mirageRgb,data.material.mirageOpacity*data.overlay.glimmer.dim],[surfRgb,data.material.glassOpacity]]),
      reverie:ownOverlay([[surfRgb,frostAlpha]]),
      oasis:ownOverlay([[surfRgb,data.material.contentOpacity]]),
      aura:ownOverlay([[surfRgb,stoneAlpha]]),
      sky:skyPaint,
    };
    for(const name of ['glimmer','reverie','oasis','aura','sky']){
      tokens['--pr-overlay-'+name]=s.reduced?accessibleOverlays[name]:overlays[name];
      tokens['--pr-overlay-'+name+'-accessible']=accessibleOverlays[name];
    }
    tokens['--pr-overlay-grain']=s.reduced?'none':'initial';
    Object.assign(tokens,stateTokens(s,mode,p,tokens,e,layerInk));
    return tokens;
  }
  function exportCSS(value={}){
    const s=normalize(value);const rules=(mode,selector)=>`${selector} {\n  color-scheme: ${mode};\n${Object.entries(resolve(s,mode)).map(([k,v])=>`  ${k}: ${v};`).join('\n')}\n}`;
    const defaultMode=s.mode==='dark'?'dark':'light';
    /* A generated palette is an entry of its own, not a name among the authored six. */
    const palette=typeof s.palette==='object'?s.palette:data.palettes[s.palette];
    const allOverlays=['glimmer','reverie','oasis','aura','sky'];
    const overlayRule=`:root:not([data-prismata-overlay]) {\n  --pr-overlay-name: ${s.overlay};\n`+allOverlays.map(n=>`  --pr-overlay-is-${n}: ${n===s.overlay?'':'initial'};`).join('\n')+'\n}';
    return `/* Prismata ${data.version} · ${palette.name}\n   Generated from explicit semantic tokens. Pair with assets/prismata.css.\n   Set data-prismata-mode="light" or "dark" on <html> to override.\n   This token export is not an accessibility certification. */\n`+
      rules(defaultMode,':root')+'\n'+overlayRule+'\n'+rules('light',':root[data-prismata-mode="light"]')+'\n'+rules('dark',':root[data-prismata-mode="dark"]')+
      (s.mode==='system'?'\n@media (prefers-color-scheme: dark) {\n'+rules('dark',':root:not([data-prismata-mode="light"])')+'\n}':'')+
      (s.reduceMotion?'\n*, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } button:hover, button:active { transform: none !important; }\n':'')+
      (s.reduced?'\n.pr-frost::before, :is(.pr-resin,.pr-glass)::before, :is(.pr-resin,.pr-glass)::after { display: none; }\n.pr-frost, :is(.pr-resin,.pr-glass) { backdrop-filter: none; -webkit-backdrop-filter: none; border-color: var(--pr-outline); }':'')+'\n';
  }
  function exportJSON(value={}){const state=normalize(value);return {system:'Prismata',version:data.version,materials:data.materials,motion:data.motion,configuration:state,resolved:{light:resolve(state,'light'),dark:resolve(state,'dark')},scope:'Theme configuration and resolved CSS variables. Requires component behavior and application-level accessibility verification.'};}
  function audit(value={},mode='light'){
    const t=resolve(value,mode);const pairs=[['Body / content','text','surface'],['Body / foundation','text','canvas'],['Supporting text / content','muted','surface'],['Primary label / action','on-primary','primary'],['Selected content','on-primary-soft','primary-soft'],['Input outline / content','outline','surface']];
    /* The secondary pairs, when the palette has them: every authored palette does
       from 3.1, every generated one always has. A hand-made palette object may not. */
    if(t['--pr-secondary'])pairs.push(['Secondary label / action','on-secondary','secondary'],['Secondary container','on-secondary-soft','secondary-soft']);
    for(const name of ['success','attention','danger','info'])pairs.push([name[0].toUpperCase()+name.slice(1)+' status',name+'-ink',name+'-surface']);
    return pairs.map(([label,ink,bg])=>({label,foreground:t['--pr-'+ink],background:t['--pr-'+bg],ratio:contrast(t['--pr-'+ink],t['--pr-'+bg]),minimum:ink==='outline'?3:4.5}));
  }
  const api=Object.freeze({normalize,resolve,contrast,exportCSS,exportJSON,audit,version:data.version});
  root.Prismata=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
