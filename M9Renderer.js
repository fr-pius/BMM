(function(root) {
  'use strict';

  const DEFAULTS = {
    vNumber:{x:14.5,y:7.7,w:22,h:5,angle:0},
    vTitle:{x:50,y:76.2,w:60,h:5,angle:0},
    vDescription:{x:50,y:84.3,w:76,h:8,angle:0},
    vBriefDescription:{x:50,y:93,w:70,h:4.5,angle:0},
    vDate:{x:84.7,y:7.9,w:22,h:5,angle:0},
    vChild:{x:50,y:5.8,w:52,h:3.5,angle:0},
    vCornerLeft:{x:10.5,y:92.5,w:15.5,h:3.2,angle:45},
    vCornerRight:{x:89.5,y:92.5,w:15.5,h:3.2,angle:-45},
    vBottomText:{x:49,y:99,w:66,h:2.8,angle:0}
  };

  const FIELD_SPECS=[
    ['vNumber','number','number','number'],
    ['vTitle','title','title','title'],
    ['vDescription','description','description','description'],
    ['vBriefDescription','briefDescription','briefDescription','brief'],
    ['vDate','date','date','date'],
    ['vChild','child','child','child'],
    ['vCornerLeft','cornerLeft','cornerLeft','corner'],
    ['vCornerRight','cornerRight','cornerRight','corner'],
    ['vBottomText','bottomText','bottomText','footer']
  ];

  function clamp(n,min,max) {
    return Math.min(max,Math.max(min,Number.isFinite(n)?n:min));
  }

  function frameProfile(source) {
    const rare=/(?:^|\/)rara\.png(?:[?#].*)?$/i.test(String(source||''));
    return rare ? {
      vNumber:{x:14.5,y:8},vDate:{x:84.3,y:8.2},vTitle:{x:50,y:75.2},
      vDescription:{x:50,y:83.8},vBriefDescription:{x:50,y:93.4}
    } : {
      vNumber:{x:14.5,y:7.7},vDate:{x:84.7,y:7.9},vTitle:{x:50,y:76.2},
      vDescription:{x:50,y:84.3},vBriefDescription:{x:50,y:93,w:70}
    };
  }

  function geometry(el,card,defaults) {
    const d=defaults[el.id]||{};
    return {
      x:Number.isFinite(parseFloat(el.style.left))?parseFloat(el.style.left):d.x,
      y:Number.isFinite(parseFloat(el.style.top))?parseFloat(el.style.top):d.y,
      w:el.offsetWidth/card.clientWidth*100,
      h:el.offsetHeight/card.clientHeight*100,
      angle:Number.isFinite(parseFloat(el.dataset.angle))?parseFloat(el.dataset.angle):(d.angle||0),
      align:'center'
    };
  }

  function applyGeometry(el,g,card,defaults,fit) {
    const d=defaults[el.id]||{};
    const x=Number.isFinite(Number(g.x))?clamp(Number(g.x),0,100):d.x;
    const y=Number.isFinite(Number(g.y))?clamp(Number(g.y),0,100):d.y;
    const corner=['vCornerLeft','vCornerRight'].includes(el.id);
    const w=corner?15.5:g.w, h=corner?3.2:g.h;
    el.style.left=x+'%'; el.style.top=y+'%';
    const angle=Number.isFinite(Number(g.angle))?Number(g.angle):(d.angle||0);
    el.dataset.angle=String(angle);
    el.style.transform='translate(-50%, -50%) rotate('+angle+'deg)';
    el.style.width=w+'%'; el.style.height=h+'%';
    el.style.right='auto'; el.style.bottom='auto';
    (fit||fitFontToBox)(el,card);
  }

  function fitFontToBox(el,card,maxAutoFontCqw) {
    if(!el||!card||!card.clientWidth||!el.offsetWidth||!el.offsetHeight)return;
    if(!maxAutoFontCqw) maxAutoFontCqw=el.dataset.field==='number'?14:12;
    const rightAligned=el.dataset.field==='bottomText';
    const style=getComputedStyle(el),px=v=>parseFloat(v)||0;
    const borderX=px(style.borderLeftWidth)+px(style.borderRightWidth);
    const borderY=px(style.borderTopWidth)+px(style.borderBottomWidth);
    const boxWidth=Math.max(1,el.offsetWidth-borderX);
    const boxHeight=Math.max(1,el.offsetHeight-borderY);
    const text=rightAligned?(el.querySelector('.bottom-text-content')?.textContent||''):Array.from(el.childNodes).filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.textContent).join('');
    const probe=document.createElement('div');
    Object.assign(probe.style,{
      position:'fixed',left:'-10000px',top:'0',width:boxWidth+'px',height:'auto',
      minWidth:'0',maxWidth:'none',boxSizing:'border-box',margin:'0',border:'0',
      display:'block',overflow:'visible',textAlign:rightAligned?'right':'center',whiteSpace:rightAligned?'nowrap':'pre-wrap',
      overflowWrap:'anywhere',wordBreak:'normal',hyphens:'none',
      fontFamily:style.fontFamily,fontWeight:style.fontWeight,fontStyle:style.fontStyle,
      letterSpacing:style.letterSpacing,textTransform:style.textTransform,
      lineHeight:'1.1',padding:'0'
    });
    probe.textContent=text;document.body.appendChild(probe);
    let low=1,high=Math.max(1,(maxAutoFontCqw||12)/100*card.clientWidth),best=1;
    for(let i=0;i<24;i++){
      const mid=(low+high)/2;probe.style.fontSize=mid+'px';
      probe.style.padding=(card.clientWidth*.002)+'px '+(card.clientWidth*.0035)+'px';
      const measured=probe.getBoundingClientRect();
      if(measured.height<=boxHeight+.25&&probe.scrollWidth<=boxWidth+.25){best=mid;low=mid;}
      else high=mid;
    }
    probe.remove();
    el.style.fontSize=(best*.97)+'px';
    el.style.padding=(card.clientWidth*.002)+'px '+(card.clientWidth*.0035)+'px';
    if(rightAligned){
      // Mesmo mecanismo validado no editor: o alinhamento atua sobre um span próprio.
      const content=el.querySelector('.bottom-text-content');
      el.style.display='block';
      el.style.textAlign='left';
      el.style.whiteSpace='nowrap';
      el.style.textTransform='none';
      el.style.lineHeight='1.2';
      if(content){
        content.style.display='block';
        content.style.width='100%';
        content.style.textAlign='right';
        content.style.whiteSpace='nowrap';
      }
    }else{
      el.style.display='grid';el.style.placeItems='center';el.style.textAlign='center';
    }
  }

  // Padrão legado da faixa inferior antes da revisão visual de dezembro/2026.
  // Permite distinguir a antiga geometria padrão de uma posição personalizada.
  const LEGACY_BOX_DEFAULTS = {
    vBottomText:[
      {x:50,y:97.35,w:84,h:3.2,angle:0},
      {x:69,y:99,w:66,h:2.8,angle:0}
    ]
  };

  function savedGeometryOverrides(id,saved,model) {
    if(!saved || typeof saved!=='object') return {};
    const savedBaseline=model.boxDefaults&&model.boxDefaults[id];
    const baselines=savedBaseline?[savedBaseline]:(LEGACY_BOX_DEFAULTS[id]||[]);
    if(!baselines.length) return saved;
    const keys=['x','y','w','h','angle'];
    const matchesBaseline=baselines.some(baseline=>keys.every(key=>{
      const value=Number(saved[key]);
      const previous=Number(baseline[key]??(key==='angle'?0:NaN));
      return Number.isFinite(value)&&Number.isFinite(previous)&&Math.abs(value-previous)<=.01;
    }));
    if(matchesBaseline) return {};
    const baseline=baselines[0];
    const overrides={};
    keys.forEach(key=>{
      const value=Number(saved[key]);
      const previous=Number(baseline[key]??(key==='angle'?0:NaN));
      if(Number.isFinite(value)&&(!Number.isFinite(previous)||Math.abs(value-previous)>.01)){
        overrides[key]=value;
      }
    });
    return overrides;
  }

  const RENDERER_CSS=`
      .bmm-render-card{box-sizing:border-box;position:relative;isolation:isolate;overflow:hidden;flex:none;width:var(--bmm-card-w,7.5cm);height:var(--bmm-card-h,10.5cm);background:var(--bmm-frame-bg,var(--frame-bg,transparent));container-type:inline-size;box-shadow:0 12px 35px #0008;touch-action:pan-y}
      .bmm-render-card *{box-sizing:border-box}
      .bmm-render-card:before{content:"";position:absolute;z-index:0;left:8%;top:8%;width:84%;height:84%;background:var(--bmm-frame-bg,var(--frame-bg,transparent));pointer-events:none}
      .bmm-render-art-window{position:absolute;z-index:1;left:10%;top:9%;width:80%;height:61.5%;display:flex;align-items:center;justify-content:center;overflow:hidden;pointer-events:none;background:var(--bmm-frame-bg,var(--frame-bg,transparent))}
      .bmm-render-art-window img{display:block;width:100%;height:100%;object-fit:contain;object-position:center}
      .bmm-render-frame{position:absolute;z-index:5;inset:0;display:block;width:100%;height:100%;object-fit:fill;pointer-events:none}
      .bmm-render-txt{position:absolute;z-index:8;overflow:hidden;overflow-wrap:anywhere;min-width:0;padding:.20cqw .35cqw;color:#fff1c9;text-shadow:0 1px 3px #000;line-height:1.1;display:grid;place-items:center;text-align:center;white-space:pre-wrap;cursor:pointer;user-select:text;border:1px dashed transparent}
      .bmm-render-txt.selected{border-color:#79d6ff;background:#0b1a2a20}
      .bmm-render-number{font-size:4cqw;font-weight:800}
      .bmm-render-date{font-size:2.6cqw;font-weight:750}
      .bmm-render-title{font-size:4cqw;font-weight:800}
      .bmm-render-description{font-size:2.65cqw;font-weight:700;color:#ffffff;text-shadow:0 1px 2px #08050d,0 0 3px #08050d,0 0 6px #08050d,0 1px 9px #08050d}
      .bmm-render-brief{font-family:Georgia,'Times New Roman',serif;font-size:2.15cqw;font-style:italic;font-weight:700;color:#ffffff;text-shadow:0 1px 2px #08050d,0 0 3px #08050d,0 0 6px #08050d,0 1px 9px #08050d}
      .bmm-render-child{font-size:2.1cqw;font-weight:750}
      .bmm-render-corner{font-size:2.4cqw;font-weight:750;color:#fff8e8;text-shadow:0 0 1px #24182d,0 1px 3px #24182d,0 0 5px #24182d}
      .bmm-render-footer{font-size:2.15cqw;white-space:nowrap;text-transform:uppercase;text-align:right;color:#ffffff;font-weight:700;text-shadow:0 1px 2px #08050d,0 0 3px #08050d,0 0 6px #08050d,0 1px 9px #08050d}
    `;

  function createFieldElement(spec,data,editor) {
    const [id,key,fieldKey,cls]=spec;
    const fields=data.fields||{},personal=data.personalizacao||{};
    const el=document.createElement('div');
    el.className=(editor?'txt ':'')+'bmm-render-txt bmm-render-'+cls;
    el.dataset.field=key;
    el.id=id;
    let value=fields[fieldKey]||'';
    if(key==='child')value=personal.nome||(editor?fields.child:'')||'';
    if(key==='date')value=personal.data||(editor?fields.date:'')||'';
    if(key==='date' && /^\\d{4}-\\d{2}-\\d{2}$/.test(String(value))) {
      const parts=String(value).split('-'); value=parts[2]+'/'+parts[1]+'/'+parts[0];
    }
    if(key==='bottomText'){
      const content=document.createElement('span');
      content.className='bottom-text-content';
      content.textContent=String(value);
      el.appendChild(content);
    }else{
      el.textContent=String(value);
    }
    if(editor){
      const handle=document.createElement('span');
      handle.className='handle';
      handle.setAttribute('aria-hidden','true');
      el.appendChild(handle);
    }
    return el;
  }

  function createEditorFields(container,model) {
    if(!container)throw new Error('Contêiner do editor não informado.');
    const data=model||{};
    container.classList.add('bmm-render-card');
    let style=container.querySelector(':scope > style[data-bmm-renderer-style]');
    if(!style){
      style=document.createElement('style');
      style.dataset.bmmRendererStyle='true';
      style.textContent=RENDERER_CSS;
      container.prepend(style);
    }
    const fragment=document.createDocumentFragment();
    FIELD_SPECS.forEach(spec=>fragment.appendChild(createFieldElement(spec,data,true)));
    const frame=container.querySelector('#frame');
    container.querySelectorAll('.txt').forEach(el=>el.remove());
    container.insertBefore(fragment,frame||null);
    const defaults=JSON.parse(JSON.stringify(DEFAULTS));
    const profile=frameProfile(model?.frameUrl||'');
    Object.keys(profile).forEach(key=>{defaults[key]={...defaults[key],...profile[key]};});
    FIELD_SPECS.forEach(([id])=>{
      const el=container.querySelector('#'+id);
      applyGeometry(el,defaults[id],container,defaults,(node)=>fitFontToBox(node,container));
    });
    return FIELD_SPECS.map(([id])=>container.querySelector('#'+id));
  }

  function createCard(container,model) {
    if(!container)throw new Error('Contêiner do renderizador não informado.');
    const data=model||{},fields=data.fields||{},personal=data.personalizacao||{};
    const card=document.createElement('div');
    card.className='bmm-render-card';
    const style=document.createElement('style');
    style.textContent=RENDERER_CSS;

    const size=Number(data.cardSize||7.5);
    if(![6.3,7.5,8,9].includes(size))throw new Error('Dimensão inválida no modelo.');
    card.style.setProperty('--bmm-card-w',size+'cm');
    card.style.setProperty('--bmm-card-h',(size*1.4)+'cm');
    card.style.setProperty('--bmm-frame-bg',data.frameBg||'transparent');
    const imageSource=data.imageDataUrl||data.imageUrl||'';
    if(imageSource){
      const artWindow=document.createElement('div');artWindow.className='bmm-render-art-window';
      const art=document.createElement('img');art.alt='Ilustração da figurinha';
      art.src=imageSource;artWindow.appendChild(art);card.appendChild(artWindow);
    }
    const specs=FIELD_SPECS;
    const defaults=JSON.parse(JSON.stringify(DEFAULTS));
    const profile=frameProfile(data.frameUrl||'');
    Object.keys(profile).forEach(key=>{defaults[key]={...defaults[key],...profile[key]};});
    specs.forEach(spec=>card.appendChild(createFieldElement(spec,data,false)));
    const frame=document.createElement('img');frame.className='bmm-render-frame';frame.alt='Moldura';
    if(data.frameUrl){
      frame.crossOrigin='anonymous';
      frame.src=data.frameUrl;
      card.appendChild(frame);
    }
    container.replaceChildren(style,card);
    const boxes=data.boxes||{};
    specs.forEach(([id])=>{
      const el=card.querySelector('#'+id);
      const saved=boxes[id]||{};
      const overrides=savedGeometryOverrides(id,saved,data);
      applyGeometry(el,{...defaults[id],...overrides},card,defaults,(node)=>fitFontToBox(node,card));
    });
    const frameUrl=String(data.frameUrl||'').trim();
    const waitImage=(image,label)=>new Promise((resolve,reject)=>{
      if(image.complete&&image.naturalWidth){resolve();return;}
      if(!image.src){reject(new Error('A imagem '+label+' não possui endereço válido.'));return;}
      const timeout=setTimeout(()=>finish(new Error('Tempo esgotado ao carregar '+label+'.')),15000);
      const finish=error=>{
        clearTimeout(timeout);image.removeEventListener('load',onLoad);image.removeEventListener('error',onError);
        error?reject(error):resolve();
      };
      const onLoad=()=>finish();const onError=()=>finish(new Error('Não foi possível carregar '+label+'.'));
      image.addEventListener('load',onLoad,{once:true});image.addEventListener('error',onError,{once:true});
      if(image.complete&&image.naturalWidth)finish();
    });
    const art=card.querySelector('.bmm-render-art-window img');
    const ready=Promise.all([
      art?waitImage(art,'a ilustração do Drive'):Promise.resolve(),
      frameUrl?waitImage(frame,'a moldura do GitHub'):Promise.resolve()
    ]).then(()=>{
      if(frameUrl){
        try{
          const canvas=document.createElement('canvas');canvas.width=500;canvas.height=700;
          const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(frame,0,0,500,700);
          const bands=[[0,0,1,.08],[0,.92,1,.08],[.08,.08,.08,.84],[.92,.08,.08,.84]];
          const samples=[];
          bands.forEach(([rx,ry,rw,rh])=>{
            const pixels=ctx.getImageData(Math.floor(rx*500),Math.floor(ry*700),Math.max(1,Math.floor(rw*500)),Math.max(1,Math.floor(rh*700))).data;
            for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]>=180)samples.push([pixels[i],pixels[i+1],pixels[i+2]]);
          });
          if(samples.length){
            const median=values=>{values.sort((a,b)=>a-b);const mid=Math.floor(values.length/2);return values.length%2?values[mid]:Math.round((values[mid-1]+values[mid])/2);};
            const rgb=[0,1,2].map(channel=>median(samples.map(pixel=>pixel[channel])));
            const hex='#'+rgb.map(value=>value.toString(16).padStart(2,'0')).join('');
            card.style.setProperty('--bmm-frame-bg',hex);
          }
        }catch(error){/* Molduras com CORS restrito mantêm fundo transparente. */}
      }
      specs.forEach(([id])=>fitFontToBox(card.querySelector('#'+id),card));
    });
    return {card,ready};
  }

  root.BMMCardRenderer={version:6,schemaVersion:4,defaults:DEFAULTS,clamp,frameProfile,geometry,applyGeometry,fitFontToBox,createEditorFields,createCard};
})(typeof window!=='undefined'?window:this);
