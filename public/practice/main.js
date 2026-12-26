const $=id=>document.getElementById(id),el=(p,tag,text='',cls='')=>{let n=document.createElement(tag);p.append(n);n.textContent=text;n.className=cls;return n},btn=(p,text,fn,active)=>{let b=el(p,'button',text,active?'on':'');b.onclick=fn;return b},empty=id=>{$(id).replaceChildren();return $(id)}
let group='全部',current=data.find(x=>x.k===location.hash.slice(1))||data[0],items=data,band=2,mode='范文',timer,drafts={}
function list(){
 const key=$('query').value.trim().toLowerCase()
 items=data.filter(x=>(group==='全部'||x.group===group)&&[x.name,x.desc,x.prompt,x.k].join(' ').toLowerCase().includes(key))
 let filters=empty('filter')
 for(let g of ['全部','议论','书信','图表','双语'])btn(filters,g,()=>{group=g;list();if(items.length)select(items[0],false)},group===g)
 $('count').textContent=items.length?'共 '+items.length+' 项 · 其中双语阅读 '+items.filter(x=>x.text).length+' 篇':'没有匹配项，请调整关键词'
 const p=empty('list')
 items.forEach(x=>{let b=btn(p,x.name,()=>select(x),x===current);el(b,'small',x.group+' · '+x.desc)})
 let i=items.indexOf(current)
 $('prev').disabled=i<=0;$('next').disabled=i>=items.length-1
 $('prev').onclick=()=>select(items[i-1]);$('next').onclick=()=>select(items[i+1])
}
function select(x,close=true){
 if(!x)return
 current=x;mode='范文';history.replaceState(null,'','#'+x.k);list();show()
 if(close){$('side').classList.remove('open');window.scrollTo(0,0)}
 let a=$('list').querySelector('.on');if(a)$('list').scrollTop=a.offsetTop-$('list').offsetTop
}
function show(){
 const a=current,p=empty('task');clearInterval(timer)
 $('title').textContent=a.name;$('meta').textContent=a.group+'  /  '+a.desc
 empty('modes');empty('read')
 if(a.text){el(p,'span','双语精读 · 逐段对照','label');a.text.forEach(([en,zh])=>{el(p,'div',en,'en');el(p,'div',zh,'tip')});$('modes').style.display='none';return}
 $('modes').style.display='flex'
 el(p,'span','WriteWise 改编练习 · 非官方原文','label')
 el(p,'div',a.prompt,'en')
 a.img.forEach(src=>{let img=el(p,'img');img.src=src;img.alt=a.name;img.onclick=()=>{$('big').src=src;$('zoom').showModal()}})
 if(a.img.length)el(p,'small','点击放大 · 练习图中的估读数值仅供比较')
 panel()
}
function panel(){
 clearInterval(timer)
 const a=current,r=empty('read'),m=empty('modes')
 for(let v of ['范文','写作练习'])btn(m,v,()=>{mode=v;panel()},mode===v)
 if(mode==='范文'){
  let line=el(r,'div','','row');el(line,'strong','目标分数');let tabs=el(line,'div','','tags')
  ;[7,7.5,8,8.5,9].forEach((v,i)=>btn(tabs,String(v),()=>{band=i;panel()},band===i))
  let [essay,intro,why]=a.samples[band];el(r,'small',essay.trim().split(/\s+/).length+' words · 教学目标，仅供参考')
  for(let [label,text] of [['开头思路',intro],['分档解析',why]]){if(label==='分档解析')el(r,'div',essay,'en');let t=el(r,'div','','tip');el(t,'b',label);el(t,'div',text)}
 }else{
  let key='ww-v21-'+a.k,seconds=a.group==='议论'?2400:1200,start=0,line=el(r,'div','','row'),clock=el(line,'strong'),toggle=btn(line,'开始计时',()=>{if(start){seconds=Math.max(0,seconds-Math.floor((Date.now()-start)/1000));start=0;toggle.textContent='继续计时'}else{start=Date.now();toggle.textContent='暂停'}})
  let paint=()=>{let t=seconds-(start?Math.floor((Date.now()-start)/1000):0);clock.textContent=t>0?Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):'时间到';if(t<=0)toggle.disabled=true}
  timer=setInterval(paint,500);paint()
  let input=el(r,'textarea');input.placeholder='Start writing here…';input.setAttribute('aria-label','英文作文')
  try{input.value=localStorage.getItem(key)||''}catch{}input.value=drafts[key]??input.value
  let note=el(r,'small');input.oninput=()=>{let msg='草稿仅保存在本机';drafts[key]=input.value;try{localStorage.setItem(key,input.value)}catch{msg='草稿仅本次打开有效'}note.textContent=(input.value.match(/\S+/g)||[]).length+' words · '+msg};input.oninput()
  btn(r,'下载草稿',()=>{let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([input.value],{type:'text/plain'}));link.download=a.name+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)})
 }
}
$('query').oninput=list;list();show()
