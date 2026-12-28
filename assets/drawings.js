/* Original, schematic geometry. All dimensions in these sketches are illustrative. */
(() => {
  const paper = document.querySelector('#drawing');
  const TAU = 2 * Math.PI;
  const aspect = .682;
  const f = v => Math.round(v*100)/100;
  const pt = (x,y) => f(x)+','+f(y);
  const ink='#52565c', soft='#43494f';
  function surface(name,stops,tilt=0){
    return `<linearGradient id="${name}" x1="0" y1="0" x2="${tilt}" y2="1">${stops.map(([offset,color])=>`<stop offset="${offset}%" stop-color="#${color}"/>`).join('')}</linearGradient>`;
  }
  const defs='<defs>'+
    surface('edge',[[0,'696e73'],[1.2,'b0b4b6'],[3,'e8e9ea'],[6,'acb0b4'],[11,'64686b'],[13,'767c82'],[20,'e6e7e8'],[23,'fafafa'],[28,'d2d3d4'],[42,'85898c'],[54,'65696d'],[56,'5b6064'],[65,'303337'],[70,'282b30'],[82,'666b70'],[91,'404347'],[96,'25262b'],[100,'56595c']])+
    surface('face',[[0,'f6f7f7'],[26,'b1b6ba'],[48,'eef0f1'],[68,'c0c4c8'],[81,'9b9fa3'],[100,'c7c8cc']],.51)+
    surface('inner',[[0,'141719'],[15,'303337'],[38,'101215'],[64,'414548'],[83,'a8adb2'],[93,'53575a'],[100,'74777b']])+
    surface('rim',[[0,'676c71'],[23,'f7f7f8'],[36,'85898c'],[58,'eaeaea'],[73,'7e8389'],[80,'fafafa'],[100,'91959b']],.6)+
    '<radialGradient id="shadow"><stop stop-color="#111215" stop-opacity=".22"/><stop offset="1" stop-color="#121316" stop-opacity="0"/></radialGradient></defs>';
  let shapes, id;
  function path(d, color=soft, width=1, opacity=1, attr='') {
    shapes.push(`<path d="${d}" stroke="${color}" stroke-width="${width}" opacity="${opacity}" ${attr}/>`);
  }
  function ring(x,r,fill='none',width=1.2,color=ink,opacity=1,y=0,dash=''){
    shapes.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r*aspect)}" ry="${f(r)}" fill="${fill}" stroke="${color}" stroke-width="${width}" opacity="${opacity}" stroke-dasharray="${dash||'none'}"/>`);
  }
  function arc(x,r,front=false) {
    return 'M'+pt(x,-r)+'A'+pt(r*aspect,r)+' 0 0 '+(front?'0':'1')+' '+pt(x,r);
  }
  function clip(x,r,y=0) {
    const ref = 'hole'+id++;
    shapes.push(`<clipPath id="${ref}"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(aspect*r)}" ry="${f(r)}"/></clipPath><g clip-path="url(#${ref})">`);
  }
  function metal(x1,r1,x2,r2,mode='edge',hatch=0) {
    const d=arc(x1,r1)+'L'+pt(x2,r2)+'A'+pt(aspect*r2,r2)+' 0 0 0 '+pt(x2,-r2)+'Z';
    path(d,ink,.7,1,'fill="url(#'+mode+')"');
    if(hatch) {
      let lines='', light='';
      const length=Math.abs(x2-x1);
      for(let i=1;i<length;i+=1.6){
        lines+=arc(x1-i,r1);
        light+=arc(x1-i+.45,r1);
      }
      path(lines,'#171819',.45,.16);
      path(light,'#ffffff',.52,.21);
    }
  }
  function turn(rear,front,r,bevel=4){
    ring(rear,r-bevel,'url(#face)',.75);
    metal(rear,r-bevel,rear-bevel,r,'rim');
    metal(rear-bevel,r,front+bevel,r,'edge',1);
    metal(front+bevel,r,front,r-bevel,'rim');
    ring(front,r-bevel,'url(#face)',.74);
    let texture='';
    for(let j=r-bevel-1;j>10;j-=2)texture+=arc(front,j)+arc(front,j,true);
    path(texture,ink,.5,.23);
    ring(front,r-bevel-1,'none',1.25,'#fff',.88);
  }
  function bore(x, y, r, depth, step=0, thread=false){
    ring(x,r,'url(#rim)',1.35,ink,1,y);
    const inner = r-(r>50?4:1.7);
    ring(x+1,inner,'url(#inner)',.9,ink,1,y);
    clip(x+1,inner,y);
    const n = thread ? 5 : (r>40 ? 40 : 8);
    let lines='';
    if(thread) {
      for(let j=1;j<n;j++) ring(x+1+j*2,r-1,'none',.7,soft,.89,y);
    } else {
      for(let k=0;k<=n;k++){
        const angle=(.5+k/n)*Math.PI;
        const u=x+1+inner*aspect*Math.cos(angle),v=y+inner*Math.sin(angle);
        lines+='M'+pt(u,v)+'h'+depth;
      }
      path(lines,'#eee',.45,.29);
    }
    ring(x+depth,inner,'#17181a',1,soft,.95,y);
    if(step) {
      ring(x+depth,inner-.5,'url(#face)',.8,ink,.9,y);
      ring(x+depth,step,'#15161a',1,ink,.95,y);
      if(step>20){
        ring(x+depth+4,step-2,'url(#inner)',1,ink,1,y);
        ring(x+depth+44,step-2,'#17181a',1,soft,.8,y);
      }
    }
    shapes.push('</g>');
  }
  function flange(){
    shapes.push('<g transform="translate(408 307) rotate(-28)">');
    turn(216,184,140,5);
    turn(184,168,130,2);
    turn(168,123,140,3);
    turn(123,77,155,5);
    turn(89,65,214,3);
    turn(77,0,241,5);
    path(arc(65,241),ink,2.3,.76);
    path(arc(62,241),'#fff',1,.82);
    path(arc(14,241),ink,1,.65);
    for(const r of [226,222,151,146])ring(0,r,'none',1,ink,.84);
    for(let i=0;i<8;i++){
      const a=TAU*(i+.5)/8, b=TAU*i/8, r=186;
      bore(r*aspect*Math.cos(a),r*Math.sin(a),27,14,16);
      bore(r*aspect*Math.cos(b),r*Math.sin(b),9.5,12,0,true);
    }
    turn(0,-13,139,3);
    ring(-13,131,'none',.95);
    turn(-13,-32,119,4);
    turn(-32,-66,112,3);
    turn(-66,-75,107,1);
    turn(-75,-91,112,2);
    turn(-91,-100,107,1);
    turn(-100,-142,112,4);
    for(const r of [99,96,84])ring(-142,r,'none',.8);
    bore(-142,0,77,29,59);
    shapes.push('</g>');
  }
  function roller(){
    shapes.push('<g transform="translate(410 311) rotate(-28)">');
    turn(345,283,59,4);
    turn(283,230,75,3);
    turn(230,206,95,3);
    turn(206,180,158,5);
    for(let i=0;i<15;i++){
      const x=180-24*i;
      turn(x,x-9,146,2);
      turn(x-9,x-24,158,1.8);
    }
    turn(-180,-206,158,5);
    turn(-206,-229,95,3);
    turn(-229,-278,75,4);
    turn(-278,-342,59,4);
    bore(-342,0,23,18,14,true);
    shapes.push('</g>');
  }
  function pin(){
    shapes.push('<g transform="translate(400 316) rotate(-28)">');
    turn(314,279,63,9);
    turn(279,117,72,4);
    for(let i=134;i<277;i+=9) {
      path(arc(i,72),'#202125',3,.8);
      path(arc(i-3,72),'#fff',1.1,.77);
    }
    turn(117,93,63,4);
    turn(93,-30,101,5);
    turn(-30,-87,126,4);
    turn(-87,-111,101,4);
    turn(-111,-132,69,3);
    turn(-132,-287,77,4);
    turn(-287,-303,67,6);
    bore(-303,0,21,15,10);
    shapes.push('</g>');
  }
  const drawings=[flange,roller,pin];
  const descriptions=[
    ['法兰轴套、台阶轴套按图加工。\n根据装配要求，确认内外径公差和同轴度。','Flanged and stepped bushings made to your drawing for the required shaft and housing fit.'],
    ['热辊和槽辊按工作面要求加工。\n重点确认辊径、槽距和表面粗糙度。','Specify the working diameter, groove pitch and surface finish for heated and grooved rollers.'],
    ['定位销按装配图定制。\n确认定位段直径、配合长度和端部倒角。','Locating pins made to assembly drawings, with the locating diameter, fit length and chamfer specified for each part.']
  ];
  const options=[...document.querySelectorAll('.picker button')];
  let index=0;
  function label(){
    const english = document.documentElement.lang==='en';
    const name=options[index].textContent;
    paper.setAttribute('aria-label', name+(english?' illustration':'结构示意图'));
    document.querySelector('#part-name').textContent=name;
    document.querySelector('#part-description').textContent=descriptions[index][Number(english)];
    document.querySelector('#ask-part').dataset.rfq=String(index);
  }
  function render(number) {
    index=number;
    id=0;
    shapes=[defs,'<ellipse cx="395" cy="580" rx="285" ry="32" fill="url(#shadow)"/>'];
    drawings[index]();
    paper.innerHTML=shapes.join('');
    options.forEach((option,i)=>option.setAttribute('aria-pressed',String(i===index)));
    label();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches && paper.animate)
      paper.animate([{opacity:.45,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:310,easing:'ease-out'});
  }
  options.forEach((option,i)=>option.onclick=()=>{if(i!==index)render(i)});
  document.addEventListener('languagechange',label);
  render(0);
})();
