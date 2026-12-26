import {useState,useEffect} from 'react'
import './study.css'
type Config={goal:number,days:number,step:number,minutes:number,exam:string}
type Phase={focus:string,tip:string}
type Job={title:string,time:number,to:string,at:number}
type Plan=Config & {start:number,created:number,phases:Phase[],ai:boolean,jobs:Job[][],marks:Record<string,boolean>}
type Report={overall:number,criteria:{name:string,band:number,reasonZh:string}[],nextStepZh:string}
type Props={home:boolean,goal:string,exam:string,reports:Report[],wrong:string[],attempts:{ok:boolean,word:string}[],go:(to:string,exam:string)=>void,saveGoal:(v:string)=>void,ask:(data:object)=>Promise<Phase[]>}
const key='ww-study-27'
export function loadPlan():Plan|undefined{try{const p=JSON.parse(localStorage.getItem(key)||'null');if(p?.jobs?.length&&p.marks&&p.phases)return p}catch{}}
const day=86400000
function today(){const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/day}
function date(n:number){const d=new Date(n*day);return (d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日'}
const focus:Record<string,string>={task:'审题与回应',logic:'论证与衔接',grammar:'语法准确性',lexis:'词汇与搭配'}
const drills:Record<string,string>={task:'圈出题目的每个要求，写下对应的要点',logic:'给一个观点补上原因、例子和结果',grammar:'改写三句话，检查主谓一致、时态和冠词',lexis:'挑三个常用搭配，各写一句话'}
const cadence:Record<number,string>={1:'每天',2:'每两天',3:'每三天',7:'每周'}
function build(c:Config,phases:Phase[],ai:boolean,wrong:number):Plan{
 const {days,step,minutes,goal,exam}=c
 const jobs:Job[][]=[]
 for(let a=0;a<days;a+=step){
  const n=Math.min(step,days-a),i=jobs.length,phase=phases[Math.floor(i*3/Math.ceil(days/step))]
  const list:Job[]=[]
  const add=(at:number,title:string,time:number,to:string)=>list.push({at,title,time,to})
  for(let j=0;j<n;j++){
   const k=a+j, small=k%3===1,kind=small?'Task 1':'Task 2',label=small?(exam==='A'?'图表概述':'书信目的与语气'):'议论文立场'
   const study=small?'small':'large'
   const full=small?20:40
   const high=goal>=7.5
   let left=minutes
   if(minutes>=full&&(k%3!==0||k===days-1)){
    add(k,'限时完成一篇 '+kind,full,small?'one':'two');left-=full
   }else if(k%3===0){
    add(k,drills[phase.focus],10,phase.focus==='lexis'?'words':study);left-=10
   }else{
    add(k,k%6===5?'写一个主体段，给论点补充具体事例':'练习'+label+'，独立写出开头',10,k%6===5?'large':small?'intro1':'intro2');left-=10
   }
   if(left>=15){add(k,high?'对照范文，重写一段并删去冗余表达':'读一段范文，标出主题句和支撑细节',Math.min(20,left-5),study);left-=list.at(-1)!.time}
   if(left>=5){add(k,wrong&&k===0?'从错词本复习易错表达':'练习 5 个词组并口头造句',5,wrong&&k===0?'retry':'words');left-=5}
   if(left>=10)add(k,'检查一段旧作或范文，记录两处可改进的表达',Math.min(20,left),'review')
  }
  jobs.push(list)
 }
 return {...c,jobs,phases,ai,start:today(),created:Date.now(),marks:{}}
}
function tone(p:number){return p===1?'#087652':p===0?'#c32939':p>=.7?'#647809':p>=.35?'#996300':'#b54a09'}
export function Study({home,goal,exam,reports,wrong,attempts,go,saveGoal,ask}:Props){
 const [p,set]=useState(loadPlan),[edit,editing]=useState(!p),[busy,wait]=useState(false),[error,msg]=useState('')
 const [now,tick]=useState(today),[view,select]=useState<number|null>(null)
 useEffect(()=>{const t=setInterval(()=>tick(today()),15000);return()=>clearInterval(t)},[])
 const [c,change]=useState<Config>({days:p?.days??28,step:p?.step??7,goal:+goal,exam:p?.exam??(exam==='Academic'?'A':'G'),minutes:p?.minutes??30})
 const mean=reports.length?Math.round(10*reports.reduce((a,r)=>a+r.overall,0)/reports.length):null
 const acc=attempts.length?Math.round(100*attempts.filter(x=>x.ok).length/attempts.length):null
 const ranks=Object.keys(focus).flatMap((f,i)=>{
  const items=reports.flatMap(r=>r.criteria||[]).filter(x=>['Task','Coherence','Lexical','Grammatical'][i]===x.name.split(' ')[0]&&Number.isFinite(x.band))
  return items.length?[{f,avg:items.reduce((s,x)=>s+x.band,0)/items.length,reason:items[0].reasonZh}]:[]
 }).sort((a,b)=>a.avg-b.avg)
 const weak=ranks[0]?.f??'unknown'
 const first=acc!==null&&acc<65?'lexis':ranks[0]?.f??'task'
 const fallback=[first,first==='logic'?'task':'logic',c.goal>=7.5?'grammar':first].map((f,i)=>({focus:f,tip:['先找准薄弱点。','练习把想法串成段落。','最后回看一遍自己的修改。'][i]+drills[f]+'。'}))
 function persist(plan:Plan){try{localStorage.setItem(key,JSON.stringify(plan));msg('')}catch{msg('浏览器存储不足，进度暂时只在本页有效。')}set(plan)}
 async function create(ai:boolean){
  if(busy||!c.days||c.days>180||!Number.isInteger(c.days))return
  wait(true);msg('')
  try{
   const phases=ai?await ask({...c,mean,weak,accuracy:acc,wrong:wrong.length}):fallback
   if(!Array.isArray(phases)||phases.length!==3||!phases.every(x=>Object.hasOwn(focus,x.focus)&&typeof x.tip==='string'))throw Error()
   if(p) localStorage.setItem(key+'-backup',JSON.stringify(p))
   persist(build(c,phases,ai,wrong.length));saveGoal(String(c.goal));editing(false);select(null);tick(today())
  }catch(e){msg(e instanceof Error&&e.message.startsWith('提示')?e.message:'生成未完成，原计划未改变。可选择本地生成，或稍后重试。')}
  finally{wait(false)}
 }
 const jump=(to:string)=>go(to,p?.exam||c.exam)
 if(!p&&home)return <button className="wwStart" onClick={()=>jump('plan')}>设定写作目标，安排第一周练习 <b>制定学习计划 →</b></button>
 if(!p||edit){
 const periods=Math.ceil(c.days/c.step)
 return <section className="wwStudy"><div className="wwHead"><h1>{p?'重新安排练习':'你想在多久内，写到几分？'}</h1>{p&&<button disabled={busy} onClick={()=>{editing(false);msg('')}}>保留原计划</button>}</div>
 <div className="wwSheet"><div className="wwForm"><fieldset disabled={busy}>
 <legend>01　写作目标</legend>
 <div className="wwPick"><label>考试类型<select value={c.exam} onChange={e=>change({...c,exam:e.target.value})}><option value="A">学术类 Academic</option><option value="G">培训类 General</option></select></label>
 <label>目标分数<select value={c.goal} onChange={e=>change({...c,goal:+e.target.value})}>{Array.from({length:11},(_,i)=>4+i/2).map(b=><option key={b} value={b}>Band {b.toFixed(1)}</option>)}</select></label></div>
 <h3>02　准备时间</h3><div className="wwPick"><label>备考天数（1–180）<input type="number" min="1" max="180" value={c.days||''} onChange={e=>change({...c,days:+e.target.value})}/></label>
 <label>每天可用时间<select value={c.minutes} onChange={e=>change({...c,minutes:+e.target.value})}>{[15,30,45,60,90].map(t=><option value={t} key={t}>{t} 分钟</option>)}</select></label></div>
 <h3>03　多久安排一次任务？</h3><div className="wwCadence">{[1,2,3,7].map(s=><button key={s} aria-pressed={s===c.step} onClick={()=>change({...c,step:s})}>{cadence[s]}</button>)}</div>
 </fieldset><aside><small>计划预览</small><h2>Band {c.goal.toFixed(1)}</h2>
 {c.days>=1&&c.days<=180&&Number.isInteger(c.days)?<><p>{date(now)} — {date(now+c.days-1)} · {periods} 期</p>
 <p>{cadence[c.step]}一组任务，每天最多 {c.minutes} 分钟。{c.minutes<40?'短时练习以分段写作和复盘为主。':'安排限时写作和针对性复盘。'}</p>
 <p>建议从「{focus[first]}」开始。{wrong.length>0?'还有 '+wrong.length+' 个错词可以复习。':''}</p>
 {p&&<p>生成后从今天重新计时，旧计划将备份到本机。</p>}
 <button className="wwPrimary" disabled={busy} onClick={()=>create(false)}>本地生成计划</button>
 <button className="wwAlt" disabled={busy} onClick={()=>create(true)}>{busy?'正在生成，请稍候…':'用 DeepSeek 定制重点'}</button>
 <small>本地生成不耗额度。AI 版使用 1 次生成额度，仅发送设置和统计摘要，按阶段定制重点与建议，时间表由本地安排。</small></>:<p>请填写 1 至 180 之间的整数。</p>}
 {error&&<p role="alert">{error}</p>}</aside></div></div></section>
 }
 const {jobs,start,days,step,marks}=p
 const elapsed=Math.max(0,now-start),end=elapsed>=days,idx=Math.min(jobs.length-1,Math.floor(elapsed/step)),v=view??idx
 const done=(i:number)=>jobs[i].filter((_,j)=>marks[i+'-'+j]).length
 const backlog=jobs.slice(0,idx).reduce((s,l,i)=>s+l.length-done(i),0)
 const total=jobs.flat().length,finished=jobs.reduce((s,_,i)=>s+done(i),0)
 const remaining=jobs[idx].length-done(idx)+backlog
 const due=jobs.slice(0,idx+1).flat().length
 const pct=(due-remaining)/due,color=tone(pct)
 const open=jobs.findIndex((l,i)=>done(i)<l.length)
 const phase=p.phases[Math.floor(v*3/jobs.length)]
 const status=remaining?(end?'已到期':step===1?'今天':step===7?'本周':'本期')+'还差 '+remaining+' 项':finished===total?'计划全部完成':'已完成当期任务'
 const notice=<div className="wwNotice" style={{borderColor:color,background:color+'0b'}}>
 <div><small>目标 {Number(goal).toFixed(1)}　·　{end?'计划已结束':'剩 '+(days-elapsed)+' 天（含今天）'}　·　总进度 {finished}/{total}</small>
 <h2 style={{color}}>{status}</h2><p>{backlog?'含之前未完成的 '+backlog+' 项。':''}{remaining?jobs[open].find((_,j)=>!marks[open+'-'+j])?.title:finished===total?'回看这段时间的写作变化。':'可以休息一下，也可以提前练习。'}</p></div>
 <div className="wwRing"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" stroke="#e1e6eb"/><circle cx="50" cy="50" r="44" stroke={color} pathLength="100" strokeDasharray={pct*100+' 100'} transform="rotate(-90 50 50)"/></svg><b style={{color}}>{Math.floor(100*pct)}%</b></div>
 {home?<button onClick={()=>jump('plan')}>查看计划 →</button>:backlog>0&&<button onClick={()=>select(open)}>补前期任务 →</button>}</div>
 if(home)return notice
 const windowStart=Math.max(0,Math.min(v-3,jobs.length-7))
 return <section className="wwStudy"><div className="wwHead"><h1>我的学习计划</h1><button onClick={()=>{change({...c,goal:+goal});editing(true)}}>调整计划</button></div>
 {notice}{error&&<p role="alert">{error}</p>}
 <div className="wwSheet"><div className="wwSummary">
 <div><small>{date(start)} — {date(start+days-1)}</small><b>{days} 天 · {cadence[step]}</b>{p.exam==='A'?'学术类':'培训类'} · 每天最多 {p.minutes} 分钟</div>
 <div><small>近期作文估分 · 最近 {reports.length} 篇</small><b>{mean===null?'暂无批改':(mean/10).toFixed(1)+' / 9'}</b>{ranks.length?'优先关注 '+focus[weak]+' · '+ranks[0].avg.toFixed(1):'批改后显示薄弱项'}</div>
 <div><small>词汇正确率 · 最近 {attempts.length} 次作答</small><b>{acc===null?'待练习':acc+'%'}</b><button onClick={()=>jump('wrong')}>错词 {wrong.length} 个 {wrong.slice(0,2).join('、')} →</button></div>
 </div>
 {reports.length>0&&<details><summary>查看近期作文问题和改进建议</summary>{reports.map((r,i)=><p key={i}>第 {i+1} 篇（由近到远） · {r.overall} 分　{r.criteria?.slice().sort((a,b)=>a.band-b.band)[0]?.reasonZh} {r.nextStepZh}</p>)}</details>}
 <div className="wwHead"><h2>{step===1?'每日任务':step===7?'每周任务':'分期任务'}</h2><button onClick={()=>select(null)}>回到本期</button></div>
 <div className="wwPath"><button disabled={!v} onClick={()=>select(v-1)} aria-label="上一期">‹</button>
 {jobs.slice(windowStart,windowStart+7).map((l,n)=>{const i=windowStart+n;return <button aria-pressed={i===v} key={i} onClick={()=>select(i)}><b style={{color:i>idx&&!done(i)?'#64748b':tone(done(i)/l.length)}}>{done(i)===l.length?'✓':i+1}</b><small>{i===idx&&!end?'本期':done(i)+'/'+l.length}</small></button>})}
 <button disabled={v===jobs.length-1} onClick={()=>select(v+1)} aria-label="下一期">›</button></div>
 <label>查看任务　<select value={v} onChange={e=>select(+e.target.value)}>{jobs.map((_,i)=><option value={i} key={i}>第 {i+1} 期 · {date(start+i*step)}{step>1?' – '+date(start+Math.min(days,(i+1)*step)-1):''}　{done(i)}/{jobs[i].length}</option>)}</select></label>
 <p className="wwTip"><b>{p.ai?'DeepSeek':'本地建议'} · {focus[phase.focus]}　</b>{phase.tip}</p>
 {jobs[v].map((item,j)=>{const id=v+'-'+j;return <div key={id}>{(!j||jobs[v][j-1].at!==item.at)&&<h3>{date(start+item.at)}　{jobs[v].filter(x=>x.at===item.at).reduce((s,x)=>s+x.time,0)} 分钟</h3>}
 <div className="wwRow"><label><input type="checkbox" checked={!!marks[id]} onChange={()=>persist({...p,marks:{...marks,[id]:!marks[id]}})}/><span>{item.title}</span></label><small>{item.time} 分钟</small><button onClick={()=>jump(item.to)}>去练习 →</button></div></div>})}
 <p>完成后勾选任务，进度保存在当前浏览器。上方圆环统计截至本期的完成率。</p>
 </div></section>
}
