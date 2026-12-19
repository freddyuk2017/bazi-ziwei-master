/* SongTarot3D · classic script. The adapter copies its input and never edits the source canvas.
   mount(node, { stem, gender, styleKey, realmIdx, pct, scores, history, seals, solarTerm, gzYear,
     isPublicFree, renderCultivationTarotCanvas(styleKey) | frontCanvas | artwork })
   update(patch), flip(), destroy(node) target the current mount. The returned handle
   also works independently. Await handle.ready after mount, or await update(patch). */
(function (global) {
  'use strict';
  const W = 1080, H = 1920, PI = Math.PI;
  const song = '"Songti TC","PMingLiU","Noto Serif TC","SimSun",serif';
  const kai = '"DFKai-SB","BiauKai","Kaiti TC","KaiTi","STKaiti",' + song;
  const seals = [
    ['chuwu','初悟','完成四問'], ['jianzhen','見真','誠答末問'], ['poju','破局','踐行一月'],
    ['zhizhi','知止','隔日精進'], ['shouheng','守恆','集齊三節'], ['yuanrong','圓融','達至四境']
  ];
  const tiers = [
    [.86,.08,0,'凡塵初悟','R・初入道途','初悟',28],
    [.68,.22,0,'定心立界','SR・漸入佳境','定心',54],
    [.45,.48,.55,'化煞為權','SSR・同頻僅佔 11%','化煞',76],
    [.28,.68,.85,'圓融宗師','SP・萬中無一 3%','圓融',94]
  ];
  // Snapshot of evo/manifest.json. No fetch is needed on opaque file: origins.
  const stems={jia:'甲木',yi:'乙木',bing:'丙火',ding:'丁火',wu:'戊土',ji:'己土',geng:'庚金',xin:'辛金',ren:'壬水',gui:'癸水'};
  const defaultSilk=stem=>['jia','bing','geng','ren'].includes(stem)?'jade':'ivory';
  const defaultLucky={
    jia:{wx:'喜火・水木相濟',color:'酒紅・墨綠',dir:'正南・正東',noble:'屬馬・屬兔'},
    yi:{wx:'喜火・暖木吐秀',color:'琥珀・青翠',dir:'正南・東南',noble:'屬蛇・屬虎'},
    bing:{wx:'喜水・既濟調候',color:'藏青・海藍',dir:'正北・正西',noble:'屬豬・屬鼠'},
    ding:{wx:'喜木・引火長明',color:'墨綠・原木',dir:'正東・東南',noble:'屬虎・屬兔'},
    wu:{wx:'喜木・疏土成器',color:'青翠・暖黃',dir:'正東・正南',noble:'屬虎・屬馬'},
    ji:{wx:'喜火・暖土生金',color:'酒紅・米杏',dir:'正南・西南',noble:'屬蛇・屬羊'},
    geng:{wx:'喜火・鍛金成器',color:'酒紅・香檳金',dir:'正南・正西',noble:'屬馬・屬猴'},
    xin:{wx:'喜水・淘洗生輝',color:'藏青・銀白',dir:'正北・正西',noble:'屬鼠・屬雞'},
    ren:{wx:'喜土・築堤成河',color:'大地棕・暖黃',dir:'西南・東北',noble:'屬龍・屬狗'},
    gui:{wx:'喜金・發源清流',color:'純白・香檳金',dir:'正西・西北',noble:'屬猴・屬雞'}
  };
  const scriptDir=new URL('./',document.currentScript?.src||document.baseURI);
  const dir=new URL('evo-v2/',scriptDir);
  const dirLegacy=new URL('evo/',scriptDir);
  const ranks=['一境','二境','三境','四境'];
  const verses=[
    ['心有稜角未曾藏，見山仍是山；','知己所短，方能踏出第一步。'],
    ['對外已識留分寸，對內漸能穩心神；','松崖聽瀑，唔再隨人起舞。'],
    ['對人極重體面，對事極講理據；','愈遇逆風變故，愈見沉穩定力。'],
    ['雲消霧散心如鏡，天上人間月共明；','長身靜立清風在，不爭不躁自逍遙。']
  ];
  const palettes = {
    ivory: {top:'#f7eed9',bottom:'#e5d2a9',ink:'#432e1d',gold:'#91672f',line:'#ab8548',red:'#a33222',muted:'#6c5437'},
    jade: {top:'#203e40',bottom:'#0f2427',ink:'#f4e5bb',gold:'#e0be7c',line:'#be995a',red:'#dd6446',muted:'#dac799'}
  };
  const clamp = (n,min,max) => Math.min(max, Math.max(min,Number(n)||0));
  const make = (tag, parent, css) => {
    const el = document.createElement(tag);
    if (css) el.style.cssText = css;
    if (parent) parent.appendChild(el);
    return el;
  };
  function canvas(w=W,h=H) {
    const el = make('canvas');
    el.width = w; el.height = h;
    return el.getContext('2d');
  }
  function seed(n) {
    return () => ((n = Math.imul(1664525,n) + 1013904223 >>> 0) / 4294967296);
  }
  function label(c,s,x,y,size,color,font=song,align='center',max=W) {
    c.fillStyle=color; c.font=size+'px '+font; c.textAlign=align; c.textBaseline='middle';
    c.fillText(String(s),x,y,max);
  }
  function column(c,s,x,y,size,step,color,font=kai) {
    Array.from(s).forEach((v,i)=>label(c,v,x,y+step*i,size,color,font));
  }
  function line(c,x,y,u,v,color,w=2) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.strokeStyle=color; c.lineWidth=w; c.stroke();
  }
  function rect(c,x,y,w,h,r,color,stroke=0) {
    c.beginPath();
    c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath();
    if (stroke) { c.strokeStyle=color; c.lineWidth=stroke; c.stroke(); }
    else { c.fillStyle=color; c.fill(); }
  }
  // A repeating field of threads and short fibres. Kept independent of image pixels
  // so an origin-restricted painting can still be displayed by the CSS renderer.
  let grain;
  function weave(c,level) {
    if (!grain) {
      const g=canvas(384,384), random=seed(83), data=g.createImageData(384,384);
      for (let i=0;i<data.data.length;i+=4) {
        const v=random()*200+28;
        data.data.set([v,v,v,44],i);
      }
      g.putImageData(data,0,0);
      for(let i=0;i<384;i+=4) {
        line(g,i,0,i,384,'#ffeaba24',1);
        line(g,0,i,384,i,'#291e1626',1);
      }
      for(let i=0;i<520;i++) {
        const x=random()*384,y=random()*384;
        line(g,x,y,x+random()*19-9,y+random()*14-7,'#68462142',.8);
      }
      grain=g.canvas;
    }
    c.save(); c.globalCompositeOperation='soft-light'; c.globalAlpha=level===0?1:.72;
    c.fillStyle=c.createPattern(grain,'repeat'); c.fillRect(0,0,W,H); c.restore();
  }
  function silk(c,p) {
    const wash=c.createLinearGradient(0,0,W*.7,H);
    wash.addColorStop(0,p.top); wash.addColorStop(1,p.bottom);
    c.fillStyle=wash; c.fillRect(0,0,W,H);
    const edge=c.createRadialGradient(485,780,260,490,900,1200);
    edge.addColorStop(0,'#120e0400'); edge.addColorStop(.74,'#35220808'); edge.addColorStop(1,'#1d100a46');
    c.fillStyle=edge; c.fillRect(0,0,W,H);
  }
  function grad(c,x,y,u,v,colors) {
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
  }
  // A shared iridescent profile for the shader and the offline CSS renderer.
  // Distances are in card widths, alpha controls the strength of each reflection.
  const nacre=[
    [-.43,'#ffc97900'],[-.34,'#ffd28755'],[-.27,'#ff939f94'],
    [-.19,'#ec82c6bf'],[-.12,'#9980f0d6'],[-.064,'#7baeffdf'],
    [-.024,'#b7f0fff2'],[0,'#fffff5ff'],[.026,'#fff6c9f0'],
    [.09,'#67edcde6'],[.16,'#52c7ecca'],[.23,'#a49aff9e'],
    [.29,'#ffc3d64d'],[.35,'#ffc9a400'],[.395,'#fbeece62'],[.43,'#fff0c900']
  ];
  const pearlPower=.36;
  const pearlEdge=['#ffdda0','#ffb5c8','#b4a2ed','#8ddcff','#98e8cf','#fff7bd','#f3aac6','#b7b6f2','#91dcd8'];
  function nacreMap(T){
    const c=canvas(512,1),g=c.createLinearGradient(0,0,512,0);
    for(const [x,color] of nacre)g.addColorStop(.5+x/.86,color);
    c.fillStyle=g;c.fillRect(0,0,512,1);
    const t=new T.CanvasTexture(c.canvas);
    t.encoding=T.sRGBEncoding;t.generateMipmaps=false;t.minFilter=T.LinearFilter;
    return t;
  }
  function dot(c,x,y,r,color,stroke=0){
    c.beginPath();c.arc(x,y,r,0,PI*2);
    if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  }
  function bold(c,s,x,y,size,color,align='left',max=W,font=song) {
    c.save();c.font='bold '+size+'px '+font;c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
    c.fillText(s,x,y,max);c.restore();
  }
  // Song dynasty continuous key-fret meander (回字錦邊) along a horizontal or vertical rail
  function keyFret(c,x1,y1,x2,y2,step,amp,color,lw){
    const horiz=Math.abs(y2-y1)<1,len=horiz?x2-x1:y2-y1;
    const count=Math.floor(len/step);
    if(count<1)return;
    const start=(horiz?x1:y1)+(len-count*step)/2;
    c.save();c.strokeStyle=color;c.lineWidth=lw;c.lineCap='square';c.lineJoin='miter';
    for(let i=0;i<count;i++){
      const s=start+i*step,a=amp*.82,u=step;
      c.beginPath();
      if(horiz){
        c.moveTo(s+2,y1+a);c.lineTo(s+2,y1-a);c.lineTo(s+u-4,y1-a);
        c.lineTo(s+u-4,y1+a*.45);c.lineTo(s+u*.42,y1+a*.45);
        c.lineTo(s+u*.42,y1-a*.35);c.lineTo(s+u*.68,y1-a*.35);
      }else{
        c.moveTo(x1+a,s+2);c.lineTo(x1-a,s+2);c.lineTo(x1-a,s+u-4);
        c.lineTo(x1+a*.45,s+u-4);c.lineTo(x1+a*.45,s+u*.42);
        c.lineTo(x1-a*.35,s+u*.42);c.lineTo(x1-a*.35,s+u*.68);
      }
      c.stroke();
    }
    c.restore();
  }
  // Song dynasty Ruyi auspicious cloud medallion (如意雲頭扣) at border midpoints
  function ruyiClasp(c,cx,cy,rot,scale,color,accent){
    c.save();c.translate(cx,cy);c.rotate(rot);c.scale(scale,scale);
    c.strokeStyle=color;c.lineWidth=2.6;c.lineJoin='round';c.lineCap='round';
    c.beginPath();
    c.moveTo(-48,0);c.bezierCurveTo(-34,-14,-16,-14,-10,-2);
    c.bezierCurveTo(-6,-14,6,-14,10,-2);
    c.bezierCurveTo(16,-14,34,-14,48,0);
    c.bezierCurveTo(34,14,16,14,10,2);
    c.bezierCurveTo(6,14,-6,14,-10,2);
    c.bezierCurveTo(-16,14,-34,14,-48,0);
    c.stroke();
    dot(c,0,0,4.5,accent||color);
    dot(c,-26,0,2.8,color);dot(c,26,0,2.8,color);
    c.restore();
  }
  // Song dynasty gentle palace arch spandrels (宋代寬肩圓拱頂部暗金祥雲紋) drawn cleanly outside the arch aperture
  function archSpandrels(c,p,l){
    if(!l)return;
    const isJade=p===palettes.jade;
    const col=l===3?(isJade?'#f5da8e':'#a8741c'):l===2?(isJade?'#e2bc6b':'#9c6b1c'):p.line;
    const alpha=[0,.28,.56,.78][l];
    c.save();c.globalAlpha=alpha;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';
    for(const dir of [1,-1]){
      c.save();c.translate(540,166);c.scale(dir,1);
      c.lineWidth=l===3?2.8:2.1;
      c.stroke(new Path2D('M-458 18 C-436 8,-408 12,-396 28 C-386 42,-402 52,-414 44'));
      c.stroke(new Path2D('M-458 92 C-444 82,-430 94,-434 114 C-438 132,-454 134,-458 120'));
      if(l>=2){
        c.stroke(new Path2D('M-456 260 Q-436 286,-452 318 M-456 760 Q-436 786,-452 818'));
        dot(c,-444,190,l===3?3.4:2.5,col);
        dot(c,-444,540,l===3?3.6:2.6,col);
        dot(c,-444,920,l===3?3.4:2.5,col);
      }
      if(l===3){
        dot(c,-414,22,3.2,'#fff5cc');
        dot(c,-444,370,3,'#fff5cc');
        dot(c,-444,710,3,'#fff5cc');
      }
      c.restore();
    }
    if(l>=2){
      c.beginPath();c.ellipse(540,242,430,86,0,PI*1.03,PI*1.97);
      c.setLineDash(l===3?[4,9]:[2,11]);c.lineWidth=l===3?3:2.1;c.stroke();c.setLineDash([]);
      ruyiClasp(c,540,152,0,l===3?.68:.52,col,l===3?'#fff6cc':col);
    }
    c.restore();
  }
  function border(c,p,l){
    if(!l){
      rect(c,30,30,1020,1860,30,p.line,2);
      rect(c,40,40,1000,1840,22,p.line+'55',1.2);
      return;
    }
    const isJade=p===palettes.jade;
    const gold=grad(c,0,0,W,H,l===3
      ?['#b68022','#fff2ba','#cb902a','#fff8d8','#a86e18']
      :['#a37024','#e4ba64','#b27820','#ffe49e','#956218']);
    const fretCol=l===3?(isJade?'#f4d888cc':'#9e6c1acc'):l===2?(isJade?'#e2ba64b0':'#9a691cb0'):p.line+'88';
    c.save();
    // Subtle dark brocade channel strip on Lv.3 & Lv.4 (strictly 30px outer rail!) so gold key-fret pops like Palace Museum mounting
    if(l>=2){
      rect(c,39,39,1002,1842,19,isJade?'#07171a85':'#9e732824',30);
    }
    if(l===3){
      const inlay=grad(c,0,0,W,H,pearlEdge);
      rect(c,14,14,1052,1892,32,inlay,11);
      rect(c,15,15,1050,1890,32,'#fffff4',2);
    }
    if(l>=2){c.shadowColor='#e9b64899';c.shadowBlur=14;}
    rect(c,24,24,1032,1872,24,gold,l===1?3:5);c.shadowBlur=0;
    rect(c,54,54,972,1812,15,gold,l===3?3.5:2.2);
    if(l===3){
      const inlay=grad(c,0,0,W,H,pearlEdge);
      rect(c,62,62,956,1796,12,inlay,2.2);
    }
    // Continuous Song key-fret brocade (回字萬字錦邊) running along all 4 rails for Lv.2 (subtle) -> Lv.4 (rich embossed)
    const padCorner=l===1?114:122,midGap=l>=2?66:34;
    if(l>=2){
      const step=l===3?26:30,amp=9.5,lw=l===3?2.4:2;
      keyFret(c,padCorner,39,540-midGap,39,step,amp,fretCol,lw);
      keyFret(c,540+midGap,39,W-padCorner,39,step,amp,fretCol,lw);
      keyFret(c,padCorner,H-39,540-midGap,H-39,step,amp,fretCol,lw);
      keyFret(c,540+midGap,H-39,W-padCorner,H-39,step,amp,fretCol,lw);
      keyFret(c,39,padCorner,39,960-midGap,step,amp,fretCol,lw);
      keyFret(c,39,960+midGap,39,H-padCorner,step,amp,fretCol,lw);
      keyFret(c,W-39,padCorner,W-39,960-midGap,step,amp,fretCol,lw);
      keyFret(c,W-39,960+midGap,W-39,H-padCorner,step,amp,fretCol,lw);
      // 4 Midpoint Ruyi Cloud Clasps (四邊如意雲頭扣)
      const claspScale=l===3?1.08:.86,claspAccent=l===3?'#fff7cc':gold;
      ruyiClasp(c,540,39,0,claspScale,gold,claspAccent);
      ruyiClasp(c,540,H-39,PI,claspScale,gold,claspAccent);
      ruyiClasp(c,39,960,-PI/2,claspScale,gold,claspAccent);
      ruyiClasp(c,W-39,960,PI/2,claspScale,gold,claspAccent);
    }else{
      // Lv.2 delicate beaded inner hairline + minimal midpoint diamonds
      c.setLineDash([6,10]);rect(c,39,39,1002,1842,18,fretCol,1.6);c.setLineDash([]);
      ruyiClasp(c,540,39,0,.62,p.gold,p.gold);
      ruyiClasp(c,540,H-39,PI,.62,p.gold,p.gold);
    }
    // Ornate Song Ruyi Cloud & Interlocking Fret Corners (四角如意祥雲角飾, compact clearance from text)
    const cScale=l===3?.74:l===2?.70:.64;
    for(const i of [1,-1])for(const j of [1,-1]){
      c.save();c.translate(i<0?W:0,j<0?H:0);c.scale(i,j);c.translate(12,12);c.scale(cScale,cScale);
      c.lineCap='round';c.lineJoin='round';
      // Backing silk plate inside corner so fret rail meets cleanly
      c.lineWidth=l===1?3.8:5.2;c.strokeStyle=l===3?'#c89226':p.gold;
      c.stroke(new Path2D('M24 148 V46 Q24 24 46 24 H148 M44 106 V44 H106'));
      if(l>=2){
        c.strokeStyle=l===3?'#e2aa32':'#bd8628';c.lineWidth=4.2;
        // Interlocking Song Hui-wen corner + curled Ruyi cloud head
        c.stroke(new Path2D('M44 126 V88 H64 V64 H88 V44 H126 M44 44 H76 V76 H44'));
        c.stroke(new Path2D('M48 104 Q82 98 96 70 C114 38 142 58 121 69 C112 73 106 62 117 61'));
        c.stroke(new Path2D('M74 96 Q68 122 55 129 M96 74 Q122 68 129 55'));
        dot(c,59,59,l===3?5:3.8,l===3?'#fff6cc':'#e6b85c');
        if(l===3){
          // Imperial outer cloud flourish + pearl filigree beads
          c.strokeStyle='#f3d27d';c.lineWidth=3.2;
          c.stroke(new Path2D('M24 166 Q16 118 62 94 M166 24 Q118 16 94 62 M84 88 Q108 78 152 66 M88 84 Q78 108 66 152'));
          dot(c,124,62,3.4,'#fff8d6');dot(c,62,124,3.4,'#fff8d6');
        }
      }
      c.restore();
    }
    c.restore();
  }
  function seal(c,name,x,y,w,h,solid,locked,p){
    const s=canvas(140,264),r=seed(name.charCodeAt(0)),red='#b42e1d';
    if(locked){
      s.setLineDash([10,7]);rect(s,5,5,130,254,10,p.line+'b0',3);
      s.globalAlpha=.52;
    }else{
      rect(s,3,3,134,258,10,solid?red:'#fff0ce');
      rect(s,5,5,130,254,10,solid?'#ffedcc':red,solid?4:8);
      rect(s,12,12,116,240,6,solid?'#efb595':red,2);
    }
    const ink=locked?p.line:solid?'#fff1dc':red;
    Array.from(name).forEach((v,i)=>{
      bold(s,v,70,78+i*111,94,ink,'center',106,kai);
      if(!locked){s.font='bold 94px '+kai;s.textAlign='center';s.textBaseline='middle';s.lineWidth=1.6;s.strokeStyle=ink;s.strokeText(v,70,78+i*111,106)}
    });
    if(!locked){
      s.globalCompositeOperation='destination-out';
      for(let i=0;i<750;i++)s.fillRect(r()*140,r()*264,2.6*r(),3.6*r());
    }
    c.drawImage(s.canvas,x-w/2,y-h/2,w,h);
  }
  // Version 2-M QR, byte payload https://songyundestiny.com, four-module quiet zone.
  const qr=["1111111001111010101111111", "1000001000111101101000001", "1011101010111011101011101", "1011101011100111001011101", "1011101010101010101011101", "1000001010100011001000001", "1111111010101010101111111", "0000000010010001100000000", "1011111001100111001111100", "0111010010010100100100010", "1101111110101001010111011", "1010010111011010110000001", "0100011000001110011110111", "1001110100101100100101010", "1010011010100111110111011", "1011100010000001100110001", "1000101100111111111110100", "0000000010110110100011000", "1111111001000000101010111", "1000001011010010100011000", "1011101010111101111110100", "1011101011110100011011111", "1011101011000111100001101", "1000001000111000111111001", "1111111010001110010111111"];
  function guestSingleChar(name){
    const s=String(name||'').trim();
    if(!s)return '';
    const cjk=s.match(/[\u4e00-\u9fff]/g);
    if(cjk&&cjk.length)return cjk[cjk.length-1];
    return Array.from(s)[0].toUpperCase();
  }
  function footer(c,o,p,back=false){
    const isPreview=o.displayMode==='preview'||!!o.isPreview;
    const id=isPreview
      ? ('PREVIEW · LV'+(o.realmIdx+1)+' · 非正式藏號')
      : ('NO. '+(o.serial||'SY-'+o.year+'-LV'+(o.realmIdx+1)+'-'+String(o.pct??0).padStart(3,'0')));
    const starTxt=o.ziweiStar?o.ziweiStar+' · ':'';
    const subCol=p===palettes.jade?'#eadbb7':'#523e1f';
    bold(c,id+(back&&!isPreview?' · '+starTxt+stems[o.stem]:''),106,1762,38,isPreview?(p===palettes.jade?'#f5cb6e':'#9e2a1e'):p.ink,'left',back?864:710,'Consolas,'+song);
    bold(c,back?'玄機合參・宋韻命格館':'songyundestiny.com · '+starTxt+stems[o.stem],106,1822,36,subCol,'left',back?520:706,'Georgia,'+song);
    if(back){bold(c,isPreview?'預覽模式・非正式藏品':'雙面古絹立體藏品',972,1822,33,subCol,'right',340,song);return}
    rect(c,830,1718,132,132,7,'#fff7e1');rect(c,830,1718,132,132,7,p.line,2);
    c.fillStyle='#201910';qr.forEach((row,y)=>[...row].forEach((b,x)=>{if(b==='1')c.fillRect(846+4*x,1734+4*y,4,4)}));
  }
  // Privacy-safe personal mark placed cleanly in the title band beside the vermilion realm seal (ZERO artwork overlap!)
  function personalColophon(c,o,p){
    const ch=o.guestChar||guestSingleChar(o.userName);
    const star=String(o.ziweiStar||'').trim();
    if(!ch&&!star)return;
    const isJade=p===palettes.jade;
    const x=846,cy=1408;
    c.save();
    rect(c,x-36,cy-52,72,104,12,isJade?'#0e2427cc':'#fbf3e0d8');
    rect(c,x-36,cy-52,72,104,12,p.line+'99',1.6);
    const colInk=isJade?'#f6e5bc':'#3c2814';
    if(star&&ch){
      bold(c,star.slice(0,2),x,cy-31,24,colInk,'center',62,kai);
      bold(c,star.slice(2,4)||stems[o.stem],x,cy-7,24,colInk,'center',62,kai);
      rect(c,x-18,cy+8,36,36,6,'#a82d1e');
      rect(c,x-15,cy+11,30,30,4,'#f7dfbe',1.3);
      bold(c,ch,x,cy+27,24,'#fff5e2','center',28,kai);
    }else if(star){
      bold(c,star.slice(0,2),x,cy-18,25,colInk,'center',62,kai);
      bold(c,star.slice(2,4)||'本命',x,cy+18,25,colInk,'center',62,kai);
    }else if(ch){
      rect(c,x-22,cy-22,44,44,7,'#a82d1e');
      rect(c,x-19,cy-19,38,38,5,'#f7dfbe',1.5);
      bold(c,ch,x,cy+1,29,'#fff5e2','center',36,kai);
    }
    c.restore();
  }
  // Tasteful diagonal Song ink watermark on BOTH front & back during preview mode (anti-screenshot-fake)
  function previewWatermark(c,o,back=false){
    const isPreview=o.displayMode==='preview'||!!o.isPreview;
    if(!isPreview)return;
    const isLocked=o.isLockedPreview!==undefined?!!o.isLockedPreview:!o.isRevisitPreview;
    c.save();
    c.translate(W/2,back?H*0.50:H*0.44);
    c.rotate(-0.34);
    rect(c,-420,-80,840,160,22,isLocked?'rgba(24,18,12,0.62)':'rgba(32,26,18,0.52)');
    rect(c,-408,-68,816,136,16,'rgba(242,208,132,0.78)',3);
    bold(c,isLocked?'僅 供 預 覽 ・ 待 修 解 鎖':'境 階 重 溫 ・ 預 覽 樣 本',0,-14,54,'#fff4d2','center',760,kai);
    label(c,o.previewHint||'修行達標即自動解鎖此境閃卡並移除水印',0,40,29,'#f2d89b',song,'center',760);
    c.restore();
  }
  function heading(c,o,p,back=false){
    const l=o.realmIdx,isPreview=o.displayMode==='preview'||!!o.isPreview;
    const s=back?(isPreview?'預覽樣本・'+ranks[l]:o.year+' '+(o.solarTerm||'冬至')+'・'+ranks[l]):tiers[l][4];
    const w=back?348:[250,270,348,316][l],x=968-w;
    bold(c,back?'修行印譜・背面詳錄':'玄機合參・宋韻修行牌',114,111,38,p.ink,'left',494);
    c.save();
    if(l>=2){c.shadowBlur=l===3?32:18;c.shadowColor=l===3?'#fffbd8':'#d09a4590'}
    const pigment=[p.line+'26',p.line+'38',grad(c,x,75,1004,150,['#b37718','#d8a13a','#a36612']),grad(c,x,75,1004,150,['#bd9345','#f6e0a1','#c8a258'])][l];
    rect(c,x,77,w,66,33,pigment);c.restore();
    rect(c,x,77,w,66,33,l===3?'#fff9db':p.line,2);
    bold(c,s,x+w/2,112,35,l===2?'#fff9e3':l===3?'#58380c':p.ink,'center',w-30,'Georgia,'+song);
  }
  function panel(c,x,y,w,h,p){
    rect(c,x,y,w,h,22,p===palettes.jade?'#07191c70':'#fff9e86b');
    rect(c,x,y,w,h,22,p.line+'88',2);
  }
  // Gentle Song Palace Arch (x:122..958 w=836, y:166..1340 h=1174, crown ry=76) — preserves Phoenix/Dragon/Moon & grounded feet!
  function arch(c){
    c.beginPath();
    c.moveTo(122,242);
    c.ellipse(540,242,418,76,0,PI,2*PI);
    c.lineTo(958,1316);
    c.quadraticCurveTo(958,1340,934,1340);
    c.lineTo(146,1340);
    c.quadraticCurveTo(122,1340,122,1316);
    c.closePath();
  }
  function front(c,o,p){
    const l=o.realmIdx;
    const isPreview=o.displayMode==='preview'||!!o.isPreview;
    const isLocked=o.isLockedPreview!==undefined?!!o.isLockedPreview:(isPreview&&!o.isRevisitPreview);
    const realPct=Number.isFinite(o.actualPct)?o.actualPct:o.pct;
    const unlockNeed=o.unlockNeed||(l===1?'40%':l===2?'64%':l===3?'88%':'起始境階');
    silk(c,p);weave(c,l);border(c,p,l);archSpandrels(c,p,l);heading(c,o,p);
    // Open unobstructed transparent aperture for the Song-Ink-80 painting plane (ZERO dark smudge / ZERO text over art!)
    arch(c);c.save();c.clip();c.clearRect(118,162,844,1184);c.restore();
    arch(c);c.strokeStyle=l===3?'#dda431':p.line;c.lineWidth=[2.5,3,3.5,5][l];c.stroke();
    // Clean Song title & vermilion seal band right below the arch (y=1356..1460)
    let scoreLine;
    if(isPreview){
      scoreLine=isLocked
        ? ('Lv.'+(l+1)+' / 4 ・ 預覽目標｜當前 '+realPct+'%（達 '+unlockNeed+' 解鎖）')
        : ('Lv.'+(l+1)+' / 4 ・ 境階重溫｜當前真實 '+realPct+'%');
    }else if(o.displayMode==='vault'){
      scoreLine='Lv.'+(l+1)+' / 4 ・ '+o.year+(o.solarTerm||'')+' 藏品｜'+(Number.isFinite(o.pct)?('先天死穴已化 '+o.pct+'%'):'歷史紀錄');
    }else{
      scoreLine='Lv.'+(l+1)+' / 4  ・  先天死穴已化 '+o.pct+'%';
    }
    const scoreCol=p===palettes.jade?'#f0d48e':'#7a5012';
    bold(c,scoreLine,104,1376,33,scoreCol,'left',688,'Georgia,'+song);
    bold(c,ranks[l]+'・'+tiers[l][3],104,1428,58,p.ink,'left',690,kai);
    personalColophon(c,o,p);
    seal(c,tiers[l][5],934,1408,68,108,true,false,p);
    const active=p===palettes.jade?'#ffda87':'#884e0a';
    ranks.forEach((name,i)=>{
      const x=96+267*i,y=1492;
      if(i<3)line(c,x+126,y,x+236,y,i<l?p.gold:p.line+'8a',i<l?4:2);
      if(i===l){
        c.save();c.shadowColor='#f5ba42';c.shadowBlur=19;
        dot(c,x,y,20,'#edb33d69');dot(c,x,y,18,'#edc261',3);c.restore();
      }
      dot(c,x,y,11,i<=l?'#d69c2b':p.muted+'8c',i<=l?0:2.5);
      bold(c,name,x+28,y+2,i===l?38:35,i<=l?active:p.muted+'c4');
    });
    panel(c,70,1532,940,164,p);
    const lines=Array.isArray(o.quote)&&o.quote.length===2?o.quote:verses[l];
    lines.forEach((s,i)=>bold(c,(i?'':'「')+s+(i?'」':''),540,1586+58*i,38,p.ink,'center',869));
    footer(c,o,p);
    previewWatermark(c,o,false);
  }
  function reverse(c,o,p){
    const l=o.realmIdx,bright=p===palettes.jade?'#f0bd56':'#b57815';
    const isPreview=o.displayMode==='preview'||!!o.isPreview;
    const isLocked=o.isLockedPreview!==undefined?!!o.isLockedPreview:(isPreview&&!o.isRevisitPreview);
    const realPct=Number.isFinite(o.actualPct)?o.actualPct:o.pct;
    const unlockNeed=o.unlockNeed||(l===1?'40%':l===2?'64%':l===3?'88%':'起始境階');
    silk(c,p);weave(c,l);border(c,p,l);heading(c,o,p,true);
    const block=(y,h,title,detail)=>{
      panel(c,70,y,940,h,p);
      bold(c,title,105,y+64,40,p.ink,'left',530);
      bold(c,detail,974,y+65,33,p===palettes.jade?'#e7d5ac':'#6a522c','right',396,song);
    };
    const gateDetail=isPreview
      ? (isLocked?('預覽｜當前 '+realPct+'%（達 '+unlockNeed+' 解鎖）'):('境階重溫｜當前真實 '+realPct+'%'))
      : (Number.isFinite(o.pct)?('先天死穴已化 '+o.pct+'%'):'歷史資料未存');
    block(192,435,'一、三關修行刻度',gateDetail);
    const hasGateData=Array.isArray(o.gatePct)&&o.gatePct.length===3;
    ['命格','事業','心境'].forEach((name,i)=>{
      const y=331+i*101;
      const locked=isPreview||(o.isPublicFree&&i>0);
      const missing=!locked&&o.displayMode==='vault'&&!hasGateData;
      const value=hasGateData?Math.round(clamp(o.gatePct[i],0,100)):Math.round(clamp(100*(o.scores?.[i]??0)/(o.gateMax||3),0,100));
      bold(c,name,108,y,39,p.ink);
      const rightTxt=isPreview?'預覽':(locked?'未啟':(missing?'未存':value+'%'));
      bold(c,rightTxt,970,y,40,(locked||missing)?p.gold:p.ink,'right');
      rect(c,110,y+32,860,18,9,p.line+'45');
      if(locked||missing){for(let x=120;x<965;x+=14)line(c,x,y+48,x+9,y+33,p.line+'aa',2)}
      else if(value)rect(c,110,y+32,860*value/100,18,9,grad(c,110,y,970,y,['#b58120','#e4b44b','#f7da8c']));
    });
    const lk={...(defaultLucky[o.stem]||defaultLucky.xin),...(o.lucky||{})};
    const prevRows=(o.history||[]).filter(r=>r?.dateStr).sort((a,b)=>a.dateStr.localeCompare(b.dateStr));
    const lastPrev=prevRows.length>1?prevRows[prevRows.length-2]:null;
    const delta=isPreview?null:(typeof o.prevDelta==='number'?o.prevDelta:(o.displayMode==='current'&&lastPrev&&Number.isFinite(o.pct)?o.pct-lastPrev.pct:null));
    const luckyBadge=isPreview
      ? '預覽模式・非正式紀錄'
      : (o.displayMode==='vault'?(o.year+' '+(o.solarTerm||'')+' 歷史藏品'):(delta!==null?(delta>0?'較上次 +'+delta+'%':delta<0?'較上次 '+delta+'%':'與上次持平'):(stems[o.stem]+'本命秘碼')));
    block(688,425,'二、本命開運密碼',luckyBadge);
    const luckyItems=[
      {tag:'五行',title:'喜用五行',val:lk.wx||'喜水・調候'},
      {tag:'色系',title:'開運色系',val:lk.color||'藏青・銀白'},
      {tag:'吉方',title:'開運吉方',val:lk.dir||'正北・正西'},
      {tag:'貴人',title:'貴人生肖',val:lk.noble||'屬鼠・屬雞'}
    ];
    const subBg=p===palettes.jade?'#0d2629b0':'#fffdf5b8';
    const tagBg=p===palettes.jade?'#c79a4430':'#a3322218';
    const tagCol=p===palettes.jade?'#f2d289':'#9c2f20';
    luckyItems.forEach((it,i)=>{
      const col=i%2,row=i>>1;
      const bx=104+col*448,by=802+row*148,bw=424,bh=132;
      rect(c,bx,by,bw,bh,18,subBg);
      rect(c,bx,by,bw,bh,18,p.line+'72',2);
      // Left antique seal badge
      rect(c,bx+18,by+22,56,88,10,tagBg);
      rect(c,bx+18,by+22,56,88,10,p.line+'88',1.6);
      column(c,it.tag,bx+46,by+47,26,38,tagCol,kai);
      // Label & crisp value
      label(c,it.title,bx+94,by+44,29,p.muted,song,'left',310);
      bold(c,it.val,bx+94,by+90,38,p.ink,'left',312,song);
    });
    const count=seals.filter(([id])=>o.seals?.includes(id)).length;
    block(1176,416,'三、朱砂閒章印譜（宋代直排）','已蓋 '+count+' / 6 印');
    seals.forEach(([id,name],i)=>{
      const x=164+150*i,locked=!o.seals?.includes(id);
      seal(c,name,x,1398,116,216,i%2===0,locked,p);
      label(c,locked?'待解鎖':name,x,1542,34,locked?p.muted+'ce':p.ink);
    });
    label(c,'輕點翻回畫面　・　開運密碼，六印留痕',540,1682,36,p.muted);
    footer(c,o,p,true);
    previewWatermark(c,o,true);
  }
  const cache=new Map();
  function loadImgDirect(src){
    if(!cache.has(src)){
      const im=new Image();im.src=src;
      const p=(typeof im.decode==='function'
        ? im.decode().then(()=>im)
        : new Promise((res,rej)=>{im.onload=()=>res(im);im.onerror=rej;})
      ).catch(e=>{cache.delete(src);throw e;});
      cache.set(src,p);
      if(cache.size>12)cache.delete(cache.keys().next().value);
    }
    return cache.get(src);
  }
  async function picture(o){
    let src=o.artwork??o.artworkSrc??o.frontCanvas??o.renderCultivationTarotCanvas;
    if(typeof src==='function')src=await src(o.styleKey,o);
    if(Array.isArray(src))src=src[o.realmIdx];
    const artId=o.stem+'_'+o.gender+'_lv'+(o.realmIdx+1);
    const resolver=global.SongArtworkResolver;
    const framing=o.framing||(resolver?resolver.getFraming(artId):null);
    if(!src){
      if(resolver&&typeof resolver.loadSongArtwork==='function'){
        const res=await resolver.loadSongArtwork({
          stemKey:o.stem,genderKey:o.gender,realmIdx:o.realmIdx,
          neutralFallbackUrl:o.neutralFallbackUrl||'',baseDir:scriptDir.href
        });
        return {img:res.img,framing:res.meta?.framing||framing,sourceTier:res.sourceTier,id:artId,url:res.url};
      }
      const fname=artId+'.webp';
      for(const [tier,u] of [['evo-v2',new URL(fname,dir).href],['evo-v1',new URL(fname,dirLegacy).href],['neutral-fallback',o.neutralFallbackUrl||'']]){
        if(!u)continue;
        try{ const im=await loadImgDirect(u); return {img:im,framing,sourceTier:tier,id:artId,url:u}; }catch(_){}
      }
      return {img:null,framing,sourceTier:'missing',id:artId,url:''};
    }
    if(typeof src!=='string')return {img:src,framing,sourceTier:'custom',id:artId,url:''};
    try{
      const im=await loadImgDirect(src);
      return {img:im,framing,sourceTier:'explicit',id:artId,url:src};
    }catch(_){
      return {img:null,framing,sourceTier:'missing',id:artId,url:src};
    }
  }
  const fill='position:absolute;inset:0;width:100%;height:100%;';
  // Local WebP can be displayed but cannot always be sampled by WebGL. Keep it
  // in an independent plane at the exact camera depth of the PBR aperture.
  function picturePlane(parent,artPack,palette){
    const art=artPack&&'img' in artPack?artPack.img:artPack;
    const framing=artPack&&artPack.framing?artPack.framing:null;
    const layer=make('div',parent,fill+'pointer-events:none;transform-style:flat;');
    const plane=make('div',layer,fill+'backface-visibility:hidden;will-change:transform');
    const crop=make('div',plane,'position:absolute;left:10.6%;top:8.2%;width:78.8%;height:62.2%;overflow:hidden');
    const img=make('canvas',crop,'position:absolute;width:104%;height:104%;top:-2%;left:-2%;will-change:transform');
    img.width=884;img.height=1244;
    const ctx=img.getContext('2d');
    const paperColor=(palette&&palette.top)||'#f2e8d2';
    if(art&&(art.naturalWidth||art.width)){
      const resolver=global.SongArtworkResolver;
      if(resolver&&typeof resolver.drawArtworkInBox==='function'){
        resolver.drawArtworkInBox(ctx,art,{x:0,y:0,w:img.width,h:img.height},framing,{paperColor});
      }else{
        const aw=art.naturalWidth||art.width,ah=art.naturalHeight||art.height;
        const scale=Math.max(img.width/aw,img.height/ah);
        ctx.drawImage(art,(img.width-aw*scale)/2,(img.height-ah*scale)*.5,aw*scale,ah*scale);
      }
    }else{
      ctx.fillStyle=paperColor;ctx.fillRect(0,0,img.width,img.height);
      label(ctx,'畫卷資源暫未載入',img.width/2,img.height/2-20,36,(palette&&palette.muted)||'#6c5437');
      label(ctx,'請檢查網絡或稍後重試',img.width/2,img.height/2+32,26,(palette&&palette.muted)||'#6c5437');
    }
    const cloud='radial-gradient(ellipse 32% 7% at 30% 55%,#fffcf155,transparent),radial-gradient(ellipse 28% 6% at 72% 50%,#fbf7ef44,transparent),radial-gradient(ellipse 17% 3% at 52% 60%,#fff9e838,transparent)';
    const mist=make('div',crop,fill+'width:200%;background:'+cloud+';background-size:50% 100%;opacity:.42;will-change:transform');
    return {layer,render(x,y,angle,perspective,z,motion){
      plane.style.transform='perspective('+perspective+'px) rotateX('+(-x)+'rad) rotateY('+(y+angle)+'rad) translateZ('+z+'px)';
      img.style.transform='translate3d('+motion.dx+'px,'+motion.dy+'px,0)';
      mist.style.transform='translate3d('+(-50*motion.fog)+'%,0,0)';
    }};
  }
  function cssView(host,faces,lv,art,palette){
    const paint=picturePlane(host,art,palette);
    const card=make('div',host,fill+'transform-style:preserve-3d;will-change:transform');
    const lights=faces.map((face,i)=>{
      const side=make('div',card,fill+'backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;border-radius:3.3% / 1.86%;transform:rotateY('+180*i+'deg) translateZ(.65px);box-shadow:0 0 0 1px #b69961;');
      make('img',side,fill).src=face.toDataURL('image/png');
      if(!lv)return null;
      const color=lv===3?nacre.map(([x,col])=>col+' '+(50+100*x/3.87)+'%').join(','):'transparent 40%,#e5aa3930 44%,#ffda83cc 49%,#fff2c7 51%,#ebae4133 57%,transparent 60%';
      const strength=[0,.14,.32,pearlPower][lv];
      const film=lv===3?make('div',side,fill+'mask-image:linear-gradient(#0009,#000 17%,#000 51%,#0006 61%,#0005 70%,#000a 77%,#0007 89%,#0003 96%,#000 99%);'):side;
      const light=make('div',film,fill+'width:300%;left:-100%;background:linear-gradient(116deg,'+color+');opacity:'+strength+';will-change:transform');
      const glint=light.cloneNode();film.appendChild(glint);
      let rim;
      if(lv===3){
        const trim=make('div',side,fill+'border-radius:inherit;padding:1.7%;box-sizing:border-box;mask:linear-gradient(black,black) content-box,linear-gradient(black,black);mask-composite:exclude;');
        rim=make('div',trim,fill+'height:200%;top:-50%;background:linear-gradient(145deg,'+pearlEdge.concat(pearlEdge).join(',')+');opacity:.54;will-change:transform');
      }
      return {light,glint,rim,strength};
    });
    return {
      render(x,y,angle,phase,motion){
        card.style.transform='perspective(1100px) rotateX('+(-x)+'rad) rotateY('+(y+angle)+'rad)';
        paint.render(x,y,angle,1100,.65,motion);
        for(const l of lights)if(l){
          l.light.style.transform='translateX('+(phase*33.333)+'%)';
          l.glint.style.opacity=Math.min(1,Math.abs(motion.tilt)*5)*l.strength;
          l.glint.style.transform='translateX('+(motion.tilt*88.33)+'%)';
          if(l.rim)l.rim.style.transform='translateY('+(motion.shell*17)+'%)';
        }
      },
      dispose(){paint.layer.remove();card.remove();}
    };
  }
  function normalMap(T) {
    const c=canvas(256,256),d=c.createImageData(256,256),rand=seed(174);
    for(let i=0;i<256*256;i++) {
      const a=127+(rand()-.5)*48+16*Math.sin(i*PI/2);
      const b=127+(rand()-.5)*48+12*Math.sin((i>>8)*PI/2);
      d.data.set([a,b,249,255],i*4);
    }
    c.putImageData(d,0,0);
    const t=new T.CanvasTexture(c.canvas);
    t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set(4,7); return t;
  }
  function webglView(host,onLost) {
    const T=global.THREE;
    if(!T) return null;
    const el=make('canvas');
    const context=el.getContext('webgl2',{alpha:true,antialias:true}) || el.getContext('webgl',{alpha:true,antialias:true});
    if(!context) return null;
    const renderer=new T.WebGLRenderer({canvas:el,context,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(global.devicePixelRatio||1,2));
    renderer.outputEncoding=T.sRGBEncoding;
    el.style.cssText='position:absolute;pointer-events:none';
    let paint;
    host.appendChild(el);
    el.addEventListener('webglcontextlost',onLost);
    const scene=new T.Scene(),group=new T.Group(),camera=new T.PerspectiveCamera(29,9/16,.1,100);
    camera.position.z=5;
    scene.add(group);
    scene.add(new T.AmbientLight(0xfffdf8,.67));
    const key=new T.DirectionalLight(0xfff6e5,.38);
    key.position.set(-3,4,4); scene.add(key);
    const rim=new T.DirectionalLight(0xf4f8ff,.18);
    rim.position.set(4,-2,-4); scene.add(rim);
    // 9:16 outline. Two planar UVs and a shallow, bevelled binding.
    const shape=new T.Shape(),w=9/16,r=.038,d=.016;
    shape.moveTo(-w+r,-1); shape.lineTo(w-r,-1); shape.quadraticCurveTo(w,-1,w,-1+r);
    shape.lineTo(w,1-r); shape.quadraticCurveTo(w,1,w-r,1);
    shape.lineTo(-w+r,1); shape.quadraticCurveTo(-w,1,-w,1-r);
    shape.lineTo(-w,-1+r); shape.quadraticCurveTo(-w,-1,-w+r,-1);
    const core=new T.ExtrudeGeometry(shape,{depth:d,steps:1,curveSegments:7,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:2});
    // Only the bevel and sidewall are opaque. The front has an open arch.
    core.setDrawRange(core.groups[1].start,core.groups[1].count);
    core.translate(0,0,-d/2);
    const edge=new T.MeshStandardMaterial({color:0xc79b56,metalness:.38,roughness:.52});
    group.add(new T.Mesh(core,edge));
    const plane=new T.ShapeGeometry(shape,7),pos=plane.attributes.position;
    for(let i=0;i<pos.count;i++) plane.attributes.uv.setXY(i,(pos.getX(i)/w+1)/2,(pos.getY(i)+1)/2);
    const normal=normalMap(T),sweep={value:0},tilt={value:0},tier={value:0};
    const spectrum={value:nacreMap(T)},shell={value:0};
    function finish(shader) {
      shader.uniforms.sweep=sweep; shader.uniforms.tilt=tilt; shader.uniforms.tier=tier;
      shader.uniforms.spectrum=spectrum; shader.uniforms.shell=shell;
      // Preserve fine seal cuts and type at single-density screen resolutions.
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <map_fragment>',T.ShaderChunk.map_fragment.replace('map, vUv )','map, vUv, -0.65 )'))
        .replace('#include <emissivemap_fragment>','totalEmissiveRadiance *= sampledDiffuseColor.rgb;');
      shader.fragmentShader='uniform float sweep, tier, tilt, shell; uniform sampler2D spectrum;\n'+shader.fragmentShader.replace('#include <output_fragment>',`
        vec2 edgeUV = min(vUv,1.0-vUv)*vec2(1.,1.77778);
        float rim = 1.-smoothstep(.015,.052,min(edgeUV.x,edgeUV.y));
        float wave = vUv.x-.85*vUv.y-.075-sweep;
        float glint = vUv.x-.85*vUv.y-.075-tilt*2.65;
        float beam = max(exp(-wave*wave*28.),smoothstep(.015,.21,abs(tilt))*exp(-glint*glint*25.));
        float intensity = (tier<.5 ? 0. : (tier<1.5 ? .14 : .32))*beam;
        vec3 foil = vec3(1.,.71,.24);
        float pigment=diffuseColor.a;
        float ink = smoothstep(.015,.23,diffuseColor.r);
        if(tier>2.5){
          // Use the stronger reflection at a crossing, so a drag never doubles
          // the exposure. The colour follows the moving band, including on tilt.
          float ripple=.012*sin(vUv.y*15.+shell*2.)+.006*sin(vUv.x*29.-shell*3.);
          vec4 pass=texture2D(spectrum,vec2(.5+(wave+ripple)/.86,.5));
          vec4 hand=texture2D(spectrum,vec2(.5+(glint+ripple)/.86,.5));
          hand.a*=smoothstep(.015,.21,abs(tilt));
          vec4 flash=mix(pass,hand,smoothstep(-.065,.065,hand.a-pass.a));
          intensity=flash.a*${pearlPower};
          foil=flash.rgb;
          // Reflected light on pale silk must retain colour instead of clipping
          // to white. Keep the lettering, seal and QR darker than the fabric.
          float legibility=mix(.38,1.,smoothstep(.40,.51,vUv.y))*(1.-.65*smoothstep(.88,.94,vUv.y));
          intensity*=mix(legibility,1.,rim);
          float reflectance=intensity*(.18+.70*ink+.19*rim);
          outgoingLight=mix(outgoingLight,foil,reflectance)+foil*reflectance*.22;
          float angle=10.*vUv.x+16.*vUv.y+shell*5.;
          vec3 pearl=.63+.37*cos(angle+vec3(0.,2.094,4.189));
          float inlay=1.-smoothstep(.012,.022,min(edgeUV.x,edgeUV.y));
          outgoingLight=mix(outgoingLight,pearl,.30*inlay)+.038*rim*pearl;
        }else{
          outgoingLight += intensity*foil*(.11+.35*ink+.74*rim);
        }
        float film = intensity*(1.-pigment)*.32;
        float alpha = pigment+film;
        outgoingLight=(outgoingLight*pigment+foil*film)/max(alpha,.0001);
        diffuseColor.a=alpha;
        #include <output_fragment>`);
    }
    const materials=[0,1].map(i=>{
      const mat=new T.MeshPhysicalMaterial({transparent:i===0,normalMap:normal,clearcoatRoughness:.57,emissive:0xffffff});
      mat.onBeforeCompile=finish;
      const mesh=new T.Mesh(plane,mat);
      mesh.rotation.y=PI*i; mesh.position.z=(i?-1:1)*.0102; group.add(mesh);
      return mat;
    });
    let width=0,lastDpr=0,distance=1100,depth=1;
    return {
      set(faces,lv,art,palette) {
        if(paint)paint.layer.remove();
        paint=picturePlane(host,art,palette);
        host.insertBefore(paint.layer,el);
        const [roughness,metalness,clearcoat]=tiers[lv];
        tier.value=lv;
        edge.roughness=roughness; edge.metalness=metalness;
        materials.forEach((mat,i)=>{
          mat.map?.dispose();
          const map=new T.CanvasTexture(faces[i]);
          map.encoding=T.sRGBEncoding; map.minFilter=T.LinearMipmapLinearFilter;
          mat.map=map;
          // Soft diffuse fill preserves painted pigment as the metallic fraction rises.
          mat.emissiveIntensity=[.14,.27,.50,.65][lv];
          mat.normalScale.setScalar([.15,.29,.22,.16][lv]);
          Object.assign(mat,{roughness,metalness,clearcoat,needsUpdate:true});
          renderer.initTexture(map);
          if(context.getError()!==context.NO_ERROR) throw Error('Texture unavailable');
        });
      },
      render(x,y,angle,phase,motion) {
        const size=host.clientWidth;
        if(!size) return;
        const dpr=Math.min(global.devicePixelRatio||1,2);
        if(size!==width||dpr!==lastDpr) {
          width=size; lastDpr=dpr;
          renderer.setPixelRatio(dpr);
          const mx=Math.ceil(width*.115),my=Math.ceil(width*.2),h=Math.round(width*16/9);
          const rw=Math.round(width)+2*mx,rh=h+2*my;
          renderer.setSize(rw,rh);
          el.style.left=-mx+'px'; el.style.top=-my+'px';
          camera.aspect=rw/rh;
          camera.position.z=rh/h/Math.tan(29*PI/360);
          camera.updateProjectionMatrix();
          distance=camera.position.z*h/2;depth=.0102*h/2;
        }
        paint.render(x,y,angle,distance,depth,motion);
        group.rotation.set(x,y+angle,0);
        sweep.value=phase; tilt.value=motion.tilt; shell.value=motion.shell;
        renderer.render(scene,camera);
      },
      dispose() {
        el.removeEventListener('webglcontextlost',onLost);
        for(const mat of materials){ mat.map?.dispose(); mat.dispose(); }
        spectrum.value.dispose(); normal.dispose(); edge.dispose(); core.dispose(); plane.dispose();
        paint?.layer.remove(); renderer.dispose(); el.remove();
      }
    };
  }
  function dust(host,lv,still){
    host.replaceChildren();
    if(still||lv<2)return;
    const rand=seed(563);
    for(let i=0;i<(lv===3?20:8);i++){
      const x=i%2?88+rand()*21:-9+rand()*21,y=10+rand()*87,s=1.6+rand()*2.7;
      const color=lv===3?['#f8cf89','#effff8','#ffdfec','#cef9e9','#e4d8ff'][i%5]:'#f8c662';
      const flake=make('i',host,'position:absolute;border-radius:50%;color:'+color+';background:currentColor;box-shadow:0 0 5px 1px currentColor;left:'+x+'%;top:'+y+'%;width:'+s+'px;height:'+s+'px;opacity:.48');
      flake.animate?.([{transform:'translate(0,26px) scale(.6)',opacity:0},{opacity:.76,offset:.48},
        {transform:'translate(9px,-66px) scale(.8)',opacity:0}],{duration:9000+rand()*11000,delay:-rand()*18000,iterations:Infinity});
    }
  }
  const mounted=new Map();
  let current;
  const gyro={
    listening:false,active:false,permission:'unknown',
    baseB:null,baseG:null,pitch:0,yaw:0,subs:new Set()
  };
  function hasGyroAPI(){ return typeof global.DeviceOrientationEvent!=='undefined'; }
  function needsGyroPermission(){
    return hasGyroAPI() && typeof global.DeviceOrientationEvent.requestPermission==='function'
      && gyro.permission!=='granted' && gyro.permission!=='denied';
  }
  function recenterGyro(){ gyro.baseB=null; gyro.baseG=null; }
  function onGyroEvent(e){
    if(typeof e.beta!=='number'||typeof e.gamma!=='number'||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma)) return;
    const orient=(global.screen&&global.screen.orientation&&typeof global.screen.orientation.angle==='number')
      ? global.screen.orientation.angle : (typeof global.orientation==='number'?global.orientation:0);
    let b=e.beta,g=e.gamma;
    if(orient===90){ const t=b; b=-g; g=t; }
    else if(orient===-90||orient===270){ const t=b; b=g; g=-t; }
    else if(orient===180){ b=-b; g=-g; }
    if(gyro.baseB===null||gyro.baseG===null){ gyro.baseB=b; gyro.baseG=g; }
    let db=b-gyro.baseB,dg=g-gyro.baseG;
    if(dg>90) dg-=180; else if(dg<-90) dg+=180;
    if(db>180) db-=360; else if(db<-180) db+=360;
    // Gentle posture auto-recentering so sitting/lying stays neutral
    gyro.baseB+=db*0.012; gyro.baseG+=dg*0.012;
    const dz=(v,d)=>Math.abs(v)<=d?0:(v>0?v-d:v+d);
    const maxRad=11.5*PI/180;
    const targetYaw=clamp(dz(dg,1.2)/26,-1,1)*maxRad;
    const targetPitch=-clamp(dz(db,1.2)/26,-1,1)*maxRad;
    gyro.pitch+=(targetPitch-gyro.pitch)*0.18;
    gyro.yaw+=(targetYaw-gyro.yaw)*0.18;
    gyro.active=true;
    for(const notify of gyro.subs) notify();
  }
  function startGyroListener(){
    if(gyro.listening||!hasGyroAPI()) return;
    global.addEventListener('deviceorientation',onGyroEvent,true);
    gyro.listening=true;
  }
  function stopGyroListener(){
    if(!gyro.listening) return;
    global.removeEventListener('deviceorientation',onGyroEvent,true);
    gyro.listening=false; gyro.active=false; gyro.pitch=0; gyro.yaw=0; recenterGyro();
  }
  async function enableGyro(){
    if(!hasGyroAPI()){ gyro.permission='unsupported'; return 'unsupported'; }
    if(gyro.permission==='denied') return 'denied';
    if(typeof global.DeviceOrientationEvent.requestPermission==='function'){
      if(gyro.permission!=='granted'){
        try {
          const res=await global.DeviceOrientationEvent.requestPermission();
          gyro.permission=res==='granted'?'granted':'denied';
          if(gyro.permission!=='granted') return 'denied';
        } catch (_) {
          gyro.permission='denied';
          return 'denied';
        }
      }
      recenterGyro(); startGyroListener();
    } else {
      gyro.permission='granted'; recenterGyro(); startGyroListener();
    }
    if(gyro.active) return 'granted';
    // Wait briefly (up to 700ms) for a genuine orientation reading so UI only confirms active sensors
    return await new Promise(resolve=>{
      let done=false;
      const finish=val=>{ if(done) return; done=true; gyro.subs.delete(onHit); clearTimeout(timer); resolve(val); };
      const onHit=()=>{ if(gyro.active) finish('granted'); };
      gyro.subs.add(onHit);
      const timer=setTimeout(()=>finish(gyro.active?'granted':'granted_no_sensor'),700);
    });
  }
  function mount(container,initial={}) {
    mounted.get(container)?.destroy();
    const prior=container.style.touchAction;
    container.style.touchAction='pan-y';
    const host=make('div',container,'position:relative;isolation:isolate;width:100%;aspect-ratio:9 / 16;touch-action:pan-y;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;');
    host.setAttribute('role','button'); host.tabIndex=0;
    const halo=make('div',host,fill+'border-radius:4% / 2.25%;pointer-events:none');
    const motes=make('div',host,fill+'pointer-events:none;z-index:2');
    const stage=make('div',host,fill+'transform-style:flat;pointer-events:none');
    stage.setAttribute('aria-hidden','true');
    const reduced=global.matchMedia('(prefers-reduced-motion: reduce)');
    let requested={},options={},art,faces,view,gpu=false,failed=false,dead=false,version=0,frame=0,prev=0;
    let tx=0,ty=0,x=0,y=0,vx=0,vy=0,angle=0,from=0,start=0,back=false,drag,skip=false,phase=0,pointerActive=false;
    const motion={dx:0,dy:0,fog:0,tilt:0,shell:0};
    function wake(){ if(!dead && !frame) frame=requestAnimationFrame(animate); }
    const onGyroWake=()=>{ if(!dead && visible && !document.hidden && !reduced.matches) wake(); };
    gyro.subs.add(onGyroWake);
    if(hasGyroAPI() && !needsGyroPermission() && !gyro.listening) startGyroListener();
    function fallback() {
      failed=true;
      if(dead||!faces) return;
      view?.dispose(); gpu=false;
      view=cssView(stage,faces,options.realmIdx,art,palettes[options.styleKey]); host.dataset.renderer='css';
      view.render(x,y,angle,phase,motion); wake();
    }
    function choose() {
      if(!faces||dead) return;
      const lv=options.realmIdx;
      const pal=palettes[options.styleKey]||palettes.ivory;
      dust(motes,lv,reduced.matches);
      halo.style.boxShadow='0 20px 36px #0007'+['',',0 0 10px #c9973833',',0 0 24px #e6ac464f',',0 0 15px #fffce17d,-6px -7px 32px #bcebd847,7px 6px 35px #e0c5ee50'][lv];
      if(!gpu || reduced.matches || options.forceCSS) {
        view?.dispose(); view=null; gpu=false;
      }
      try {
        if(!failed && !reduced.matches && !options.forceCSS) {
          // Read a single pixel before WebGL upload. Local images may taint either side.
          faces.forEach(f=>f.getContext('2d').getImageData(0,0,1,1));
          if(!view) {
            view=webglView(stage,fallback); gpu=!!view;
            if(!gpu) failed=true;
          }
        }
        if(gpu)view.set(faces,lv,art,pal);
      } catch (_) {fallback();return;}
      if(!gpu){view=cssView(stage,faces,lv,art,pal);view.render(x,y,angle,phase,motion)}
      host.dataset.renderer=gpu?'webgl':'css';
      wake();
    }
    async function update(patch={}) {
      if(dead) return;
      const token=++version;
      // Clear stale explicit artwork overrides whenever stem/gender/realmIdx changes without a new explicit artwork
      if(('stem' in patch || 'gender' in patch || 'realmIdx' in patch) && !('artwork' in patch) && !('artworkSrc' in patch) && !('frontCanvas' in patch)){
        delete requested.artwork; delete requested.artworkSrc; delete requested.frontCanvas;
      }
      requested={...requested,...patch};
      if('silk' in patch && !('styleKey' in patch))requested.styleKey=patch.silk;
      if('stem' in patch && !('styleKey' in patch) && !('silk' in patch))delete requested.styleKey;
      const next={...requested};
      if(!Object.hasOwn(stems,next.stem)){
        throw new Error('SongTarot3D: Invalid or missing stem: '+String(next.stem));
      }
      if(next.gender!=='m'&&next.gender!=='f'){
        throw new Error('SongTarot3D: Invalid or missing gender: '+String(next.gender));
      }
      next.realmIdx=Math.round(clamp(next.realmIdx,0,3));
      next.styleKey=Object.hasOwn(palettes,next.styleKey)?next.styleKey:defaultSilk(next.stem);
      next.displayMode=next.displayMode||(next.isPreview?'preview':'current');
      if(next.displayMode==='vault'&&next.pct===null){next.pct=null;}
      else{next.pct=Math.round(clamp(next.pct??tiers[next.realmIdx][6],0,100));}
      if(Number.isFinite(next.actualPct)){next.actualPct=Math.round(clamp(next.actualPct,0,100));}
      next.year=next.year||new Date().getFullYear();
      const source=await picture(next);
      if(dead||token!==version)return;
      const a=canvas(),b=canvas(),palette=palettes[next.styleKey];
      front(a,next,palette);reverse(b,next,palette);
      options=next;art=source;faces=[a.canvas,b.canvas];choose();
      host.dataset.art=next.stem+'_'+next.gender+'_lv'+(next.realmIdx+1);
      host.dataset.artVersion=source?.sourceTier||'unknown';
      host.dataset.silk=next.styleKey;
      host.dataset.displayMode=next.displayMode;
      host.dataset.serial=next.displayMode==='preview'||next.isPreview?('PREVIEW-LV'+(next.realmIdx+1)):(next.serial||'');
      host.dataset.pct=Number.isFinite(next.pct)?String(next.pct):'';
      host.dataset.year=String(next.year||'');
      host.dataset.previewWatermark=(next.displayMode==='preview'||next.isPreview)?'both':'none';
      if('back' in patch && !!patch.back!==back) flip();
      describe();
      if(global.SongArtworkResolver?.preloadAdjacentRealms && source?.sourceTier==='evo-v2'){
        global.SongArtworkResolver.preloadAdjacentRealms({stemKey:next.stem,genderKey:next.gender,realmIdx:next.realmIdx,baseDir:scriptDir.href});
      }
    }
    function describe() {
      host.dataset.side=back?'back':'front';
      host.setAttribute('aria-label',(back?'開運密碼與六印，翻回正面':'修行牌，翻轉背面'));
    }
    function flip(forceBack){
      if(dead) return back;
      const target=typeof forceBack==='boolean'?forceBack:!back;
      if(target===back) return back;
      back=target; from=angle; start=performance.now(); describe(); wake();
      options.onFlip?.(back);
      return back;
    }
    function animate(now) {
      frame=0;
      const dt=Math.min(.033,Math.max(0,(now-prev)/1000)); prev=now;
      const end=back?PI:0;
      const effTx=pointerActive?tx:(gyro.active?gyro.pitch:tx);
      const effTy=pointerActive?ty:(gyro.active?gyro.yaw:ty);
      if(reduced.matches) {x=y=tx=ty=vx=vy=0;angle=end;}
      else {
        // Exact critically damped spring, stable even after background throttling.
        const k=16,e=Math.exp(-k*dt),ax=vx+k*(x-effTx),ay=vy+k*(y-effTy);
        x=effTx+(x-effTx+ax*dt)*e; y=effTy+(y-effTy+ay*dt)*e;
        vx=(vx-k*ax*dt)*e; vy=(vy-k*ay*dt)*e;
        const t=clamp((now-start)/650,0,1);
        angle=from+(end-from)*(t<.5?4*t*t*t:1-4*(1-t)**3);
      }
      if(gpu && reduced.matches) choose();
      const auto=!reduced.matches && !document.hidden && visible;
      const clock=auto?now/1000:0,breath=Math.sin(clock*2*PI/9);
      motion.dx=clamp(y*18+1.7*breath,-5.5,5.5);
      motion.dy=clamp(x*17+1.2*Math.sin(clock*.81),-5,5);
      motion.fog=clock%20/20;
      const touch=y*.9-x*.56;
      phase=auto?(clock%4/4-.5)*3.6+touch:1.8;
      if(auto&&options.realmIdx===3)phase=((clock+1.12)%4/4-.5)*2.86+touch*.18;
      motion.shell=.72*Math.sin(clock*1.28)+touch;
      motion.tilt=touch;
      const px=clamp(x+.004*breath,-.27925,.27925),py=clamp(y+.008*Math.sin(clock*.84),-.27925,.27925);
      halo.style.transform='perspective('+(gpu?(stage.clientHeight/2+Math.ceil(stage.clientWidth*.2))/Math.tan(29*PI/360):1100)+'px) rotateX('+(-px)+'rad) rotateY('+(py+angle)+'rad)';
      halo.style.opacity=motes.style.opacity=String(Math.abs(Math.cos(angle))**3);
      try {view?.render(px,py,angle,phase,motion);} catch(err) {if(gpu) fallback();else throw err;}
      if(auto||Math.abs(x-effTx)+Math.abs(y-effTy)+Math.abs(vx)+Math.abs(vy)>.0001||angle!==end) wake();
    }
    function reset(){tx=ty=0;drag=null;pointerActive=false;wake();}
    host.onpointerdown=e=>{
      skip=false; drag={x:e.clientX,y:e.clientY}; pointerActive=true;
    };
    host.onpointermove=e=>{
      if(reduced.matches||(!drag && e.pointerType!=='mouse')) return;
      const b=host.getBoundingClientRect(),limit=16*PI/180;
      if(drag){
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(Math.hypot(dx,dy)>6) skip=true;
        const inImm=!!(host.closest && host.closest('.is-immersive-active'));
        if(e.pointerType!=='mouse' && !inImm && Math.abs(dy)>Math.abs(dx)) return;
      }
      pointerActive=true;
      tx=-limit*clamp(2*(e.clientY-b.top)/b.height-1,-1,1);
      ty= limit*clamp(2*(e.clientX-b.left)/b.width-1,-1,1); wake();
    };
    host.onpointerleave=reset;
    host.onpointercancel=()=>{skip=true;reset();};
    host.onpointerup=e=>{drag=null;if(e.pointerType!=='mouse') reset();};
    host.onclick=e=>{if(!skip||!e.detail) flip();skip=false;};
    host.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat) flip();}};
    let visible=true;
    const observer=global.IntersectionObserver && new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;wake();});
    observer?.observe(host);
    const resize=global.ResizeObserver && new ResizeObserver(()=>{if(host.isConnected&&host.clientWidth>0)visible=true;wake();}); resize?.observe(host);
    global.addEventListener('resize',wake); document.addEventListener('visibilitychange',wake);
    reduced.addEventListener('change',choose);
    function refresh() {
      if(dead) return;
      if(observer){try{observer.unobserve(host);observer.observe(host);}catch(_){}}
      const r=host.getBoundingClientRect();
      visible=!!(host.isConnected && r.width>0 && r.height>0);
      wake();
    }
    function destroy() {
      if(dead) return;
      dead=true; cancelAnimationFrame(frame); observer?.disconnect(); resize?.disconnect();
      global.removeEventListener('resize',wake); document.removeEventListener('visibilitychange',wake);
      reduced.removeEventListener('change',choose);
      gyro.subs.delete(onGyroWake);
      if(gyro.subs.size===0) stopGyroListener();
      view?.dispose(); view=faces=null; host.remove(); container.style.touchAction=prior;
      mounted.delete(container);
      if(current===handle) current=Array.from(mounted.values()).pop();
    }
    const handle={update,flip,refresh,destroy,get renderer(){return host.dataset.renderer;},get side(){return back?'back':'front';}};
    mounted.set(container,handle); current=handle; handle.ready=update(initial); return handle;
  }
  global.SongTarot3D={stems:Object.freeze(stems),defaultSilk,mount,update:o=>current?.update(o),flip:()=>current?.flip(),
    destroy:node=>(node?mounted.get(node):current)?.destroy(),
    needsGyroPermission,enableGyro,recenterGyro,
    getGyroStatus:()=>({supported:hasGyroAPI(),needsPermission:needsGyroPermission(),permission:gyro.permission,active:gyro.active})};
})(window);


