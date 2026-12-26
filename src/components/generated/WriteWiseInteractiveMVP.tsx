import "./lab.css"
const slotPattern=/\[([^\[\]]+)\]/g
const hints:[RegExp,string][]=[
 [/paraphrase|^issue$|^topic$/,"改写争议主题"],[/second topic sentence/,"第二个中心句"],[/topic sentence|main point|central claim/,"段落中心句"],
 [/question (one|1)/,"回应第一问"],[/question (two|2)/,"回应第二问"],[/view a/,"观点一"],[/view b/,"观点二"],[/position|preferred view|judgement/,"写明你的立场"],
 [/start year/,"起始年份"],[/end year/,"结束年份"],[/year/,"年份"],[/place\/time/,"地点和时间"],[/place|location/,"地点或对象"],[/group|categor|subject/,"比较对象"],[/trend|pattern/,"主要趋势"],[/contrast|exception/,"显著差异或例外"],[/stage|step/,"具体步骤"],[/process/,"生产流程"],[/feature|change/,"主要特征或变化"],[/purpose/,"说明写信目的"],[/name/,"姓名"],[/measure/,"指标或措施"],[/advantage.*disadvantage/,"利或弊"],[/disadvantage|drawback|cost|risk/,"代价或风险"],[/benefit|advantage|gain/,"具体好处"],[/example|illustrat/,"具体例子"],[/reason|cause|driver/,"说明原因"],[/condition|limitation/,"适用条件"],[/effect|impact|outcome|result|consequence/,"具体影响"],[/explain|mechanism/,"解释原因或过程"],[/link|connect/,"扣回题目"],[/problem/,"具体问题"],[/claim|point|view/,"具体观点"],[/context/,"背景信息"],[/number/,"数量"],[/direction/,"变化方向"],[/^end$/,"终点"],[/beginning/,"起点"]]
function Pattern({value}:{value:string}){
 return <div className="labPattern">{value.split(slotPattern).map((part,i)=>i%2?<span key={i} title={part}>{hints.find(([r])=>r.test(part.toLowerCase()))?.[1]||"　　　　"}</span>:part)}</div>
}
type PickState={source:string;volume:string;test:string;query:string;id:string;category:string}
const emptyPick=(source="cambridge"):PickState=>({source,volume:"",test:"",query:"",id:"",category:""})
function englishType(q:CatalogQuestion){
  const label=(q.primaryType||q.question_type||"").trim()
  return /[A-Za-z]/.test(label) && !/[一-鿿]/.test(label) ? label : ""
}
const typeSections = [
  {title:"Task 1 · 学术类小作文", groups:["academic_task1"]},
  {title:"Task 2 · 大作文", groups:["task2_essay"]},
  {title:"书信类 · 培训类小作文", groups:["general_task1","general_letter_style","general_letter_purpose"]}
]
function BankTypeOptions({english,categories}:{english:string[],categories:QuestionCategory[]}){
  return <>
    <option value="全部">全部题型</option>
    {english.length>0&&<optgroup label="英文题型">{english.map(type=><option key={type} value={"en:"+type}>{type}</option>)}</optgroup>}
    {typeSections.map(({title,groups})=>{
      const items=groups.flatMap(group=>categories.filter(c=>c.category_group===group)
        .sort((a,b)=>a.sort_order-b.sort_order))
      return items.length>0&&<optgroup key={title} label={title}>
        {items.map(c=><option key={c.slug} value={c.slug}>{c.name_zh} · {c.name_en}</option>)}
      </optgroup>
    })}
  </>
}
function bankSource(q:CatalogQuestion){return ["cambridge","writewise_original"].includes(q.source_kind)?q.source_kind:"other"}
function pickFor(q:CatalogQuestion){return {...emptyPick(bankSource(q)),id:q.id,volume:String(volumeOf(q)||""),test:testOf(q)}}
function paperText(q:CatalogQuestion){
 return q.adapted?q.prompt:figureFor(q)?.prompt||(q.rights_status==="metadata_only"?"":q.prompt)
}
function BankPicker({rows,books,state,update,select,free,loading,failed,links,cats}:{
 rows:CatalogQuestion[];books:number[];state:PickState;update:(x:PickState)=>void;select:(q:CatalogQuestion)=>void;free?:boolean;loading:boolean;failed:string;links:CategoryLink[];cats:QuestionCategory[]
}){
 const {source,volume,test,query,id,category}=state
 const choices=rows.filter(q=>bankSource(q)===source&&(!volume||String(volumeOf(q))===volume))
 const ids=new Set(choices.map(q=>q.id)),available=new Set(links.filter(l=>ids.has(l.question_id)).map(l=>l.category_id));const tests=[...new Set(choices.map(testOf).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
 const found=choices.filter(q=>(!test||testOf(q)===test)&&(!category||links.some(l=>l.question_id===q.id&&l.category_id===category))&&[...names(q),q.title,q.prompt,q.question_type,q.primaryType].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
 const change=(x:Partial<PickState>)=>update({...state,id:"",...x})
 return <div className="labPick">
 <div className="labNav">{[...(free?[["free","自由练习"]]:[]),["cambridge","剑桥题库"],["writewise_original","WriteWise 原创"],["other","其他来源真题"]].map(([key,title])=><button key={key} aria-pressed={key===source} onClick={()=>update(emptyPick(key))}>{title}</button>)}</div>
 {source!=="free"&&<>{source==="cambridge"&&<div className="labBooks">{["",...books.map(String)].map(n=><button key={n} aria-pressed={n===volume} onClick={()=>change({volume:n,test:"",category:"",query:""})}>{n?"剑 "+n:"全部"}</button>)}</div>}
 <div className="labFilters">{source==="cambridge"&&<select aria-label="试卷" value={test} onChange={e=>change({test:e.target.value})}><option value="">全部 Test</option>{tests.map(t=><option key={t} value={t}>Test {t}</option>)}</select>}
 <select aria-label="筛选题型" value={category} onChange={e=>change({category:e.target.value})}><option value="">全部题型</option>{cats.filter(c=>available.has(c.id)).map(c=><option key={c.id} value={c.id}>{c.name_zh}</option>)}</select>
 <input aria-label="搜索题目" placeholder="搜索中文或英文" value={query} onChange={e=>change({query:e.target.value})}/></div>
 {loading||failed?<p>{loading?"正在加载题库…":"暂时无法连接题库，请刷新页面。"}</p>:<label>练习题目 · {found.length} 道<select aria-label="练习题目" value={id} onChange={e=>{const q=found.find(x=>x.id===e.target.value);if(q)select(q);else change({})}}>
 <option value="">{found.length?"请选择一道题":"当前组合无题，请换册数或考试类型"}</option>{found.map(q=><option key={q.id} value={q.id}>{source==="cambridge"?"剑 "+volumeOf(q)+" · Test "+testOf(q)+" · ":""}{names(q).join(" / ")}</option>)}</select></label>}
 </>}
 </div>
}
type IntroReport={status:string;summary:string;checks:{name:string;note:string;level:string}[];rewrite:string;why:string}
function IntroReview({draft,prompt,exam,task,kind,goal,setGoal}:{draft:string;prompt:string;exam:Exam;task:Task;kind:string;goal:number;setGoal:(g:number)=>void}){
 const [busy,wait]=useState(false),[error,fail]=useState("")
 const [last,save]=useState<{key:string;data:IntroReport}|null>(null)
 const key=JSON.stringify([goal,exam,task,kind,prompt,draft])
 const report=key===last?.key?last.data:null
 const lock=useRef(false)
 async function review(){
  if(lock.current)return
  fail("")
  if(prompt.trim().length<8)return fail("请先选择一道题，或补充英文题干。")
  if((draft.match(/[a-z]+/gi)||[]).length<4||draft.trim().split(/\s+/).length>160)return fail("请只写英文开头，长度为 4 至 160 词。")
  lock.current=true;wait(true)
  try{
   const res=await fetch(SUPABASE_URL+"/functions/v1/writewise-intro",{method:"POST",headers:{apikey:SUPABASE_PUBLISHABLE_KEY,"Content-Type":"application/json"},body:JSON.stringify({browserId:getAiBrowserId(),goal,exam,task,kind,prompt:prompt.slice(0,3200),draft}),signal:AbortSignal.timeout(55000)})
   const data=await res.json()
   if(!res.ok||!Array.isArray(data.checks))return fail(data.message||"暂时无法点评，请稍后重试。")
   save({key,data})
  }catch{fail("连接超时或网络异常，请重试。")}finally{wait(false);lock.current=false}
 }
 return <div className="labReview">
 <div className="labLine"><label>目标档 <select value={goal} onChange={e=>setGoal(+e.target.value)}>{Array.from({length:11},(_,i)=>4+i/2).map(n=><option key={n} value={n}>{n.toFixed(1)}</option>)}</select></label>
 <Button disabled={busy} onClick={review}>{busy?"正在点评…":report?"重新点评":"DeepSeek 点评开头 →"}</Button></div>
 <small>按题自动存草稿。提交时将题干和开头发送给 DeepSeek，仅评估开头，不推算全文分数。</small>
 {error&&<p role="alert" className="text-red-700">{error}</p>}
 {report&&<section aria-live="polite"><h3>目标 Band {goal.toFixed(1)}　{report.status}</h3><p>{report.summary}</p>
 {report.checks.map((c,i)=><div className="labCheck" key={i}><b>{c.name}</b><strong data-level={c.level}>{c.level}</strong><p>{c.note}</p></div>)}
 {report.rewrite&&<><h4>{report.rewrite.trim()===draft.trim()?"建议保留原句":"建议改写"}</h4><div className="labPattern">{report.rewrite}</div></>}<p>{report.why}</p></section>}
 </div>
}

import {titles} from "./titles"
import "./bank.css"
function testOf(q:CatalogQuestion){return q.title.match(/Test (\d+|[A-Z])\b/i)?.[1]||String(q.test_number||"")}
function volumeOf(q:CatalogQuestion){return Number(q.title.match(/^Cambridge IELTS (\d+)/)?.[1]||0)}
function orderQuestions(a:CatalogQuestion,b:CatalogQuestion){
 const rank=(q:CatalogQuestion)=>Number(testOf(q))||100+(testOf(q).charCodeAt(0)||0)
 return volumeOf(a)-volumeOf(b)||rank(a)-rank(b)||a.exam_type.localeCompare(b.exam_type)||a.task_type.localeCompare(b.task_type)||a.title.localeCompare(b.title,"en",{numeric:true})
}
function names(q:CatalogQuestion){
 return titles[q.id]||[q.topic||q.title,q.title]
}
function TitlePair({q}:{q:CatalogQuestion}){
 const [cn,en]=names(q)
 return <div className="wwPair"><strong>{cn}</strong>{en!==cn&&<span lang="en">{en}</span>}</div>
}
import {Study,loadPlan} from "./Study"
import {expand,fragile,type Definition,type Pair} from "./wordPack"
function norm(s:string){return s.trim().toLowerCase().replace(/\s+/g," ").replace(/’/g,"'")}
function membership(ids:string[],id:string,on:boolean){return on?[...new Set([...ids,id])]:ids.filter(s=>s!==id)}
function readLocal(key:string){try{return JSON.parse(localStorage.getItem(key)||"{}")||{}}catch{return {}}}
function shuffle<T>(list:T[]){const result=[...list];for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]]}return result}
import { taskOneMaterials } from "./taskOneMaterials";
import { TaskOneVisual, Plot, Pies } from "./TaskOneVisual";
import { useEffect, useMemo, useRef, useState } from "react";
type GradingReport = {
  assessedAt?: string;
  overall: number;
  criteria: {
    name: string;
    band: number;
    reasonZh: string;
  }[];
  corrections: {
    original: string;
    revised: string;
    reasonZh: string;
  }[];
  expressions: string[];
  nextStepZh: string;
};
type GeneratedQuestion = {
 exam?:Exam;  id: string;
  task: "task1" | "task2";
  topic: string;
  difficulty: string;
  questionType: string;
  title: string;
  prompt: string;
  sample: string;
};
const essayQuestionTypes = ["Agree or Disagree", "Discuss Both Views", "Advantages and Disadvantages", "Problems and Solutions", "Causes and Solutions", "Two-part Questions"];
const questionDifficultyLabels: Record<string, string> = {
  beginner: "基础",
  medium: "中等",
  advanced: "进阶"
};
type SavedEssay = {
  id: string;
  exam_type: Exam;
  task_type: Task;
  mode: "exam" | "practice";
  title: string | null;
  prompt_snapshot: string | null;
  content: string;
  word_count: number;
  time_spent_seconds: number;
  status: "draft" | "submitted";
  submitted_at: string | null;
  created_at: string;
  updated_at: string;
};
type Page = "dashboard" | "library" | "writewiseBank" | "otherBank" | "task1Learning" | "task2Learning" | "templateCenter" | "introLab" | "questionDetail" | "practice" | "vocabularyStudio" | "myEssays" | "writing" | "report" | "notebook" | "progress" | "plan" | "landing" | "settings" | "admin";
type Exam = "Academic" | "General Training";
type Task = "Task 1" | "Task 2";
type CambridgeBook = {
  id: string;
  volume_no: number;
  edition_type: "combined" | "academic" | "general_training";
  title: string;
  publication_year: number | null;
};
type QuestionCategory = {
  id: string;
  slug: string;
  category_group: string;
  exam_type: "Academic" | "General Training" | "Both";
  task_type: Task;
  parent_slug: string | null;
  name_en: string;
  name_zh: string;
  description_zh: string | null;
  sort_order: number;
};
type CategoryLink = {
  question_id: string;
  category_id: string;
  is_primary: boolean;
};
type CatalogQuestion = {
  adapted?: boolean;
  primaryType?: string;
  secondaryType?: string;
  components?: string;
  plotKind?: string;

  id: string;
  exam_type: Exam;
  task_type: Task;
  topic: string | null;
  question_type: string | null;
  title: string;
  prompt: string;
  instructions: string | null;
  difficulty: string;
  suggested_minutes: number;
  minimum_words: number;
  source_name: string | null;
  source_url: string | null;
  rights_status: string;
  source_kind: string;
  verification_status: "unverified" | "source_checked" | "officially_verified";
  source_edition: string | null;
  book_id: string | null;
  test_number: number | null;
  question_number: number | null;
  source_page: number | null;
};
type CatalogModelEssay = {
  parallel?: string[][];
  delivery_id?: string;
  rev?: number;
  id: string;
  question_id: string | null;
  exam_type: Exam;
  task_type: Task;
  title: string;
  essay_text: string;
  target_band: number | null;
  chinese_translation: string | null;
  introduction_analysis_zh: string | null;
  paragraph_analysis: unknown;
  grammar_notes_zh: string | null;
  score_rationale_zh: string | null;
};
type VocabularyTopic = {
  id: string;
  slug: string;
  name_en: string;
  name_zh: string;
  description_zh: string | null;
  sort_order: number;
};
type VocabularyEntry = {
  id: string;
  topic_id: string;
  entry_type: "word" | "phrase" | "sentence";
  term: string;
  meaning_zh: string;
  subtopic: string | null;
  part_of_speech: string | null;
  ipa: string | null;
  definition_en: string | null;
  usage_notes_zh: string | null;
  example_sentence: string | null;
  example_translation_zh: string | null;
  synonyms: string[];
  collocations: string[];
  target_band: number | null;
  sort_order: number;
};
type FrameworkSection = {
  section: string;
  purpose_zh: string;
  template: string;
  explanation_zh: string;
};
type FrameworkNote = {
  title: string;
  detail: string;
};
type EssayFramework = {
  id: string;
  slug: string;
  exam_type: "Academic" | "General Training" | "Both";
  task_type: Task;
  category_id: string | null;
  target_band: number;
  title: string;
  overview_zh: string;
  sections: FrameworkSection[];
  language_notes: FrameworkNote[];
  example_prompt: string | null;
  sort_order: number;
};
type WritingTemplate = {
  id: string;
  slug: string;
  exam_type: "Academic" | "General Training" | "Both";
  task_type: Task;
  category_id: string | null;
  section_type: string;
  target_band: number | null;
  title: string;
  template_text: string;
  translation_zh: string | null;
  usage_notes_zh: string | null;
  example_text: string | null;
};
function getAiBrowserId() {
  const previous = window.localStorage.getItem("writewise-grading-browser");
  if (previous) return previous;
  const browserId = crypto.randomUUID();
  window.localStorage.setItem("writewise-grading-browser", browserId);
  return browserId;
}
const SUPABASE_URL = "https://rzcsotmxmhiigyxmyzoo.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_DK_W29C4H_TPh-j964yLew_1bJ_6v8x";
async function fetchPublicRows<T>(table: string, query: string): Promise<T[]> {
  const response = await fetch(SUPABASE_URL + "/rest/v1/" + table + "?" + query, {
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY
    }
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.message || body?.hint || "读取 " + table + " 失败（" + response.status + "）");
  return Array.isArray(body) ? body as T[] : [];
}
type AdminSession = {
  access_token: string;
  expires_at: number;
  user: {
    id: string;
    email?: string;
    role?: "owner" | "admin";
  };
};
type AdminImportPreview = {
  rowNumber: number;
  record: Record<string, string>;
  errors: string[];
  duplicate: boolean;
};
type AdminBatch = {
  id: string;
  created_at: string;
  file_name: string | null;
  status: string;
  total_rows: number;
  valid_rows: number;
  duplicate_rows: number;
  invalid_rows: number;
  source_kind: string | null;
  source_edition: string | null;
};
type AdminQueueRow = {
  id: string;
  batch_id: string;
  row_number: number;
  payload: Record<string, string>;
  status: "pending_review" | "invalid" | "duplicate" | "approved" | "rejected" | "published";
  validation_errors: string[];
  duplicate_of: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  published_question_id: string | null;
  created_at: string;
};
type AdminQueueResponse = {
  batches: AdminBatch[];
  rows: AdminQueueRow[];
};
const ADMIN_SESSION_STORAGE_KEY = "writewise-admin-session";
const ADMIN_FUNCTION_URL = SUPABASE_URL + "/functions/v1/question-bank-admin";
async function requestQuestionBankAdmin<T>(accessToken: string, payload: Record<string, unknown>): Promise<T> {
  const response = await fetch(ADMIN_FUNCTION_URL, {
    method: "POST",
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: "Bearer " + accessToken,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = body?.error || body?.message || body?.msg || "管理员请求失败（" + response.status + "）";
    throw new Error(message);
  }
  return body as T;
}
function parseQuestionCsv(text: string): Record<string, string>[] {
  const input = text.replace(/^\uFEFF/, "");
  const matrix: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === "\"") {
      if (quoted && input[i + 1] === "\"") {
        cell += "\"";
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (ch === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((ch === "\n" || ch === "\r") && !quoted) {
      row.push(cell);
      if (row.some(value => value.trim() !== "")) matrix.push(row);
      row = [];
      cell = "";
      if (ch === "\r" && input[i + 1] === "\n") i++;
    } else {
      cell += ch;
    }
  }
  if (quoted) throw new Error("CSV 格式错误：存在未闭合的双引号。");
  row.push(cell);
  if (row.some(value => value.trim() !== "")) matrix.push(row);
  if (matrix.length < 2) throw new Error("CSV 至少需要一行表头和一行题目记录。");
  const headers = matrix[0].map(value => value.trim());
  if (headers.some(value => !value)) throw new Error("CSV 表头不能包含空列名。");
  if (new Set(headers).size !== headers.length) throw new Error("CSV 表头存在重复字段，请检查文件。");
  return matrix.slice(1).map((values, index) => {
    const record: Record<string, string> = {};
    headers.forEach((header, column) => {
      record[header] = (values[column] || "").trim();
    });
    if (values.length > headers.length && values.slice(headers.length).some(value => value.trim())) {
      throw new Error("CSV 第 " + (index + 2) + " 行的列数多于表头，请检查逗号或引号。");
    }
    return record;
  });
}
function parseQuestionImportFile(text: string, fileName: string): Record<string, string>[] {
  const lowerName = fileName.toLowerCase();
  if (lowerName.endsWith(".csv")) return parseQuestionCsv(text);
  if (lowerName.endsWith(".json")) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error("JSON 格式错误，请检查逗号、引号和括号。");
    }
    const records = Array.isArray(parsed) ? parsed : (parsed as any)?.records;
    if (!Array.isArray(records)) throw new Error("JSON 顶层必须是数组，或包含 records 数组。");
    return records.map((item, index) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        throw new Error("JSON 第 " + (index + 1) + " 条记录必须是对象。");
      }
      const record: Record<string, string> = {};
      Object.entries(item as Record<string, unknown>).forEach(([key, value]) => {
        record[key] = value === null || value === undefined ? "" : typeof value === "string" ? value : String(value);
      });
      return record;
    });
  }
  throw new Error("仅支持 .csv 或 .json 文件。");
}
function buildQuestionImportPreview(rows: Record<string, string>[], defaults: Record<string, string>, categories: QuestionCategory[], existingQuestions: CatalogQuestion[]): AdminImportPreview[] {
  const seen = new Map<string, number>();
  return rows.map((raw, index) => {
    const record = {
      ...defaults,
      ...raw
    };
    ["source_kind", "source_name", "source_edition"].forEach(key => {
      if (!String(record[key] || "").trim()) record[key] = defaults[key] || "";
    });
    const errors: string[] = [];
    const value = (key: string) => (record[key] || "").trim();
    const examType = value("exam_type");
    const taskType = value("task_type");
    const sourceKind = value("source_kind");
    const rights = value("rights_status");
    const title = value("title");
    const edition = value("source_edition");
    const categorySlug = value("category_slug");
    const isMetadataOnly = rights === "metadata_only";
    if (!["Academic", "General Training"].includes(examType)) errors.push("exam_type 必须是 Academic 或 General Training。");
    if (!["Task 1", "Task 2"].includes(taskType)) errors.push("task_type 必须是 Task 1 或 Task 2。");
    if (!["cambridge", "official_sample", "writewise_original", "user_contributed", "other_source"].includes(sourceKind)) errors.push("source_kind 不合法。");
    if (!["metadata_only", "licensed", "user_supplied", "original"].includes(rights)) errors.push("rights_status 不合法。");
    if (!title) errors.push("title 不能为空。");
    if (!value("question_type")) errors.push("question_type 不能为空。");
    if (!value("source_name")) errors.push("source_name 不能为空。");
    if (!edition) errors.push("source_edition 不能为空。");
    if (!categorySlug) errors.push("category_slug 不能为空。");
    const category = categories.find(item => item.slug === categorySlug && item.task_type === taskType && (item.exam_type === examType || item.exam_type === "Both"));
    if (categorySlug && !category) errors.push("category_slug 与考试类型或 Task 不匹配。");
    if (isMetadataOnly) {
      if (value("prompt") || value("instructions")) errors.push("metadata_only 记录不能包含原题正文或原题说明。");
    } else if (!value("prompt")) {
      errors.push("prompt 不能为空，除非 rights_status 为 metadata_only。");
    }
    if ((rights === "licensed" || rights === "user_supplied") && !value("licence_note")) errors.push("licensed / user_supplied 必须填写 licence_note。");
    if (rights === "original" && sourceKind !== "writewise_original") errors.push("original 版权状态仅用于 WriteWise 原创题。");
    if (sourceKind === "writewise_original" && rights !== "original") errors.push("WriteWise 原创题必须使用 rights_status=original。");
    if (sourceKind === "official_sample" || sourceKind === "other_source") {
      try {
        if (new URL(value("source_url")).protocol !== "https:") errors.push("source_url 必须使用 HTTPS。");
      } catch {
        errors.push("官方样题或其他来源必须填写有效 HTTPS source_url。");
      }
    }
    const sourcePage = Number(value("source_page"));
    const questionNumber = Number(value("question_number"));
    if (!(sourcePage > 0) && !(questionNumber > 0)) errors.push("source_page 或 question_number 至少填写一项。");
    if (sourceKind === "cambridge") {
      if (!(Number(value("book_volume")) > 0)) errors.push("Cambridge 题目必须填写 book_volume。");
      if (!(Number(value("test_number")) > 0)) errors.push("Cambridge 题目必须填写 test_number。");
      if (!(questionNumber > 0)) errors.push("Cambridge 题目必须填写 question_number。");
    }
    const requestedVerification = value("verification_status");
    if (requestedVerification && requestedVerification !== "unverified") errors.push("新导入题目必须从 unverified 开始，不能在文件中自行标记已核验。");
    record.verification_status = "unverified";
    const duplicateKey = [sourceKind, edition, examType, taskType, title.toLowerCase()].join("|");
    const existingDuplicate = existingQuestions.some(item => item.source_kind === sourceKind && (item.source_edition || "") === edition && item.exam_type === examType && item.task_type === taskType && item.title.trim().toLowerCase() === title.toLowerCase());
    const batchDuplicate = seen.has(duplicateKey);
    if (existingDuplicate) errors.push("与现有题库记录重复。");
    if (batchDuplicate) errors.push("与本文件第 " + seen.get(duplicateKey) + " 行重复。");
    if (duplicateKey.split("|").some(part => !part)) {
      if (!errors.some(message => message.includes("title") || message.includes("source_edition"))) errors.push("重复检查所需的来源、版本、考试类型、Task 和标题信息不完整。");
    } else if (!batchDuplicate) {
      seen.set(duplicateKey, index + 2);
    }
    return {
      rowNumber: index + 2,
      record,
      errors,
      duplicate: existingDuplicate || batchDuplicate
    };
  });
}
const nav = [{
  id: "dashboard",
  label: "学习总览",
  icon: "▦"
}, {
  id: "library",
  label: "剑桥题库",
  icon: "▤"
}, {
  id: "writewiseBank",
  label: "WriteWise 原创题",
  icon: "✦"
}, {
  id: "otherBank",
  label: "其他来源真题",
  icon: "◎"
}, {
  id: "task1Learning",
  label: "小作文专题",
  icon: "▧"
}, {
  id: "task2Learning",
  label: "大作文专题",
  icon: "✎"
}, {
  id: "templateCenter",
  label: "模板中心",
  icon: "▣"
}, {
  id: "introLab",
  label: "开头专项训练",
  icon: "Aa"
}, {
  id: "vocabularyStudio",
  label: "主题词汇库",
  icon: "字"
}, {
  id: "practice",
  label: "全文计时写作",
  icon: "◷"
}, {
  id: "myEssays",
  label: "我的作文",
  icon: "▧"
}, {
  id: "progress",
  label: "成绩分析",
  icon: "⌁"
}, {
  id: "plan",
  label: "学习计划",
  icon: "☑"
}] as const;
const questions = [{
  exam: "Academic",
  task: "Task 1",
  topic: "Environment",
  type: "Line graph",
  title: taskOneMaterials.find(item => item.kind === "Line Graph")!.prompt,
  level: "中等",
  time: "20 分钟"
}, {
  exam: "Academic",
  task: "Task 1",
  topic: "Process",
  type: "Process diagram",
  title: taskOneMaterials.find(item => item.kind === "Process Diagram")!.prompt,
  level: "中等",
  time: "20 分钟"
}, {
  exam: "Academic",
  task: "Task 2",
  topic: "Education",
  type: "Opinion essay",
  title: "Some people think university education should be free for everyone. To what extent do you agree or disagree?",
  level: "中等",
  time: "40 分钟"
}, {
  exam: "Academic",
  task: "Task 2",
  topic: "Technology",
  type: "Discussion essay",
  title: "Some people believe technology makes communication easier, while others think it reduces the quality of relationships. Discuss both views and give your opinion.",
  level: "较难",
  time: "40 分钟"
}, {
  exam: "General Training",
  task: "Task 1",
  topic: "Daily life",
  type: "Formal letter",
  title: "Write a letter to a local council about a problem with public transport in your area.",
  level: "中等",
  time: "20 分钟"
}, {
  exam: "General Training",
  task: "Task 1",
  topic: "Work",
  type: "Informal letter",
  title: "Write a letter to a friend explaining why you cannot attend an event and suggesting another time to meet.",
  level: "基础",
  time: "20 分钟"
}, {
  exam: "General Training",
  task: "Task 2",
  topic: "Society",
  type: "Advantages & disadvantages",
  title: "Many people now choose to work from home. Do the advantages outweigh the disadvantages?",
  level: "中等",
  time: "40 分钟"
}];
const progressCriteria = [{
  label: "任务完成度 / 任务回应",
  names: ["Task Achievement", "Task Response"]
}, {
  label: "连贯与衔接",
  names: ["Coherence and Cohesion"]
}, {
  label: "词汇资源",
  names: ["Lexical Resource"]
}, {
  label: "语法多样性与准确性",
  names: ["Grammatical Range and Accuracy"]
}];
function averageBand(values: number[]) {
  return values.length ? (values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1) : "—";
}
function Pill({
  children,
  tone = "slate"
}: {
  children: React.ReactNode;
  tone?: "slate" | "blue" | "green" | "amber";
}) {
  const styles = {
    slate: "bg-slate-100 text-slate-600",
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700"
  };
  return <span className={"inline-flex rounded-full px-2.5 py-1 text-xs font-medium " + styles[tone]}>{children}</span>;
}
type ChartPanel = {name:string; unit:string; max:number; labels:string[]; rows:[string,...number[]][]; column?:boolean};
function ExamPlot({panel:p}:{panel:ChartPanel}) {
  const colors=["#174680","#087669","#b45309","#774bad"];
  const dx=544/(p.column?p.labels.length:p.labels.length-1);
  const x=(i:number)=>58+dx*(i+(p.column?0.5:0));
  const y=(n:number)=>254-224*n/p.max;
  const w=dx*.72/p.rows.length;
  return <figure className="my-4 rounded-lg border border-slate-300 p-3">
    <figcaption className="text-center text-sm font-bold">{p.name} ({p.unit})</figcaption>
    <div className="overflow-x-auto"><svg viewBox="0 0 640 290" className="w-full min-w-[440px]" role="img" aria-label={p.name} fontSize={14}>
    {Array.from({length:6},(_,i)=>p.max*i/5).map(n=><g key={n}><path d={"M58 "+y(n)+"h544"} stroke="#cbd5e1"/><text x={50} y={y(n)+5} textAnchor="end">{n}</text></g>)}
    {p.labels.map((l,i)=><text key={l} x={x(i)} y={277} textAnchor="middle">{l}</text>)}
    {p.rows.map(([label,...v],j)=><g key={label} fill={colors[j]}>
    {!p.column&&<polyline fill="none" stroke={colors[j]} strokeWidth={3} points={v.map((n,i)=>x(i)+","+y(n)).join(" ")}/>}
    {v.map((n,i)=>p.column?<rect key={i} x={x(i)+w*(j-p.rows.length/2)} y={y(n)} height={254-y(n)} width={w-2}><title>{label+" "+n}</title></rect>:<circle key={i} cx={x(i)} cy={y(n)} r={4}><title>{label+" "+n}</title></circle>)}</g>)}
    </svg></div>
    <div className="flex flex-wrap justify-center gap-3 text-xs font-medium">{p.rows.map(([l],i)=><span key={l} style={{color:colors[i]}}>■ {l}</span>)}</div>
    <details className="mt-3 text-xs"><summary className="cursor-pointer">展开读数对照 · {p.unit}</summary><div className="overflow-x-auto"><table className="w-full text-center tabular-nums"><thead><tr><th>Group</th>{p.labels.map(l=><th className="p-2" key={l}>{l}</th>)}</tr></thead><tbody>{p.rows.map(([l,...v])=><tr key={l}><th>{l}</th>{v.map((n,i)=><td className="p-2" key={i}>{n}</td>)}</tr>)}</tbody></table></div></details>
  </figure>
}
const stepArt: Record<string,string> = {
 cane:"M10 55H90M30 55L26 10M47 55V6M65 55L70 12M20 24L34 23M40 23H54M60 26L75 28M40 40H54M60 42L74 44M26 18Q12 4 5 10M47 16Q57 0 64 6M69 18Q78 4 89 9",
 cut:"M6 48H42L34 19H17ZM15 29H37M16 50a6 6 0 1 0 12 0a6 6 0 1 0-12 0M42 43L53 34M44 47L56 40M75 55L62 22Q84 7 92 20L65 28M58 6V55",
 crush:"M10 10H90L72 32H28ZM36 31a12 12 0 1 0 .1 0M64 31a12 12 0 1 0 .1 0M32 43H40M36 39V47M60 43H68M64 39V47M46 59H54",
 filter:"M15 8H85L57 38V52H43V38ZM29 22H71M37 28H63M43 34H57M50 54V59",
 heat:"M18 22H82L74 46H26ZM25 31H75M31 55H69M35 17Q27 11 35 5M50 17Q42 11 50 5M65 17Q57 11 65 5",
 spin:"M24 13Q50 2 76 13V46Q50 59 24 46ZM24 13Q50 26 76 13M12 30Q50 48 88 30L80 28M88 30L82 37",
 sugar:"M10 51L39 23L53 35L65 21L91 51ZM32 40L38 36M55 44L60 39M67 32L71 36M32 11H72L67 6M72 11L67 16",
 bin:"M23 20H77L72 55H28ZM18 20H82M39 15V4H49V15M39 42L49 28L60 44H44M55 45L61 44L60 37",
 truck:"M5 10H60V44H5ZM60 23H76L91 35V44H60M22 44a7 7 0 1 0 .1 0M72 44a7 7 0 1 0 .1 0M21 32L32 16L45 32Z",
 sort:"M8 32H92M13 38H42V55H13ZM58 38H87V55H58ZM14 17L24 25L40 7M65 8L81 24M81 8L65 24",
 block:"M20 20L48 7L80 19V44L50 57L20 43ZM20 20L50 33L80 19M50 33V57M34 14L64 26V50M35 50V26L63 13",
 wash:"M12 12V52H88V12M13 27Q23 19 33 27T53 27T73 27T88 27M30 38L39 42M56 36L64 41M42 9L46 15M62 7L58 16",
 pellet:"M10 12H55V35H10ZM55 20H70V28H55M66 39h4M76 33h4M81 44h4M60 46h4M70 52h4M45 54H93",
 raw:"M18 12H41L37 22Q57 55 42 55H12Q3 55 22 22ZM20 21H39M52 55L70 32L92 55ZM65 49H67M73 44H75M79 51H81",
 goods:"M6 53V25L12 18V10H20V18L26 25V53ZM35 19L45 12Q50 22 55 12L66 19L61 29L59 27V53H41V27L38 29ZM73 34H94L91 53H76ZM70 33H96",
 silo:"M12 51V15L29 5L46 15V51ZM54 51V15L71 5L88 15V51ZM12 19H46M54 19H88M24 51V58M76 51V58",
 mix:"M12 23H88Q82 55 50 55T12 23M50 5V39M38 31Q50 46 62 31M27 8L31 16M74 8L70 16",
 roll:"M32 6a12 12 0 1 0 .1 0M32 32a12 12 0 1 0 .1 0M6 31H51L88 43H54L36 36",
 strips:"M12 9L71 42M17 16L76 49M23 23L82 56M27 8L86 41M45 9L92 34",
 disc:"M12 29a38 18 0 1 0 76 0a38 18 0 1 0-76 0M12 29V38Q50 70 88 38V29M23 26Q33 18 43 26T63 26T78 26M22 34Q32 26 42 34T62 34T77 34",
 cup:"M25 21H75L68 55H32ZM30 34H70M36 4L40 13M56 9L62 5M48 13H52",
 seal:"M25 16H75L68 55H32ZM20 11H80V16H20ZM39 26H61V43H39ZM44 32H56M44 37H56"
};
function ProcessSheet({steps}:{steps:string[][]}) {
 if(steps[0][0]==="well") return <div className="overflow-x-auto"><svg role="img" aria-label="Geothermal power plant" viewBox="0 0 720 380" className="min-w-[590px] w-full" fontSize="16" fill="#163555">
 <rect y="163" width="720" height="217" fill="#f3ede4"/><path d="M0 163H720" stroke="#766550" strokeWidth="3"/>
 <path d="M35 80V145H145V80M36 91H144V144H36Z" fill="#bae6fd" stroke="#165899" strokeWidth="2"/>
 <path d="M100 145V305H232" stroke="#1668aa" strokeWidth="12" fill="none"/><path d="M88 226H112L100 248Z" fill="#1668aa"/>
 <path d="M232 305H340V134" stroke="#bc492a" strokeWidth="12" fill="none"/><path d="M328 245H352L340 223Z" fill="#bc492a"/>
 {[0,1,2,3,4,5].map(i=><path key={i} d={i%2?"M0 0l17 11 20-8-10-19-20 1Z":"M0 0l20 7 17-11-18-13Z"} transform={"translate("+(110+i*37)+" 306)"} fill="#dd9c65" stroke="#904825"/>)}
 <g fill="#e1eaf2" stroke="#234160" strokeWidth="2"><rect x="295" y="58" width="90" height="85" rx="20"/><circle cx="488" cy="99" r="36"/><rect x="562" y="76" width="76" height="46" rx="7"/></g>
 <path d="M385 99H452L441 93M452 99L441 105M524 99H562M488 99L469 80M488 99L509 80M488 99V126M638 99H680L666 91M680 99L666 107" stroke="#234160" strokeWidth="4" fill="none"/>
 <text x="25" y="61">1 · Cold water</text><text x="120" y="200">2 · Injection well</text><text x="24" y="251">4.5 km</text><text x="107" y="351">3 · Geothermal zone (hot rocks)</text><text x="358" y="248">Production well · hot water</text><text x="268" y="40">4 · Condenser</text><text x="391" y="85">Steam</text><text x="454" y="152">Turbine</text><text x="538" y="51">5 · Generator</text><text x="624" y="148">Electricity</text>
 </svg></div>;
 return <ol className="grid grid-cols-2 gap-y-4 sm:grid-cols-3">{steps.map(([icon,label],i)=><li className="relative pr-5 text-center" key={label}>
 <svg viewBox="0 0 100 62" className="mx-auto h-20 w-full" fill="#e8f4fa" stroke="#16456a" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={stepArt[icon]}/></svg>
 <div className="text-sm leading-5"><b>{i+1}.</b> {label}</div>
 {i<steps.length-1&&<span className="absolute right-0 top-6 text-xl text-teal-700" aria-hidden="true"><span className="sm:hidden">{i%2?"↵":"→"}</span><span className="hidden sm:inline">{i%3===2?"↵":"→"}</span></span>}
 </li>)}</ol>
}

type MapPair={site:string; dates:[string,string]; notes:string};
function MapViews({pair}:{pair:MapPair}){
 const {site,dates}=pair;
 const water="#cce9f5", green="#e2efdb",tan="#fff0cb",grey="#5c7080";
 const path=(d:string,w=2,c=grey,fill="none",dash?:string)=><path d={d} stroke={c} strokeWidth={w} fill={fill} strokeDasharray={dash}/>;
 const text=(x:number,y:number,v:string,size=14)=><text x={x} y={y} fontSize={size} textAnchor="middle" paintOrder="stroke" stroke="#fff" strokeWidth="3" strokeLinejoin="round">{v.split("/").map((l,i)=><tspan key={i} x={x} dy={i?16:0}>{l}</tspan>)}</text>;
 const box=(x:number,y:number,w:number,h:number,l="",f=tan,r=4)=><g><rect x={x} y={y} width={w} height={h} rx={r} fill={f} stroke={grey}/>{l&&text(x+w/2,y+h/2+5-(l.split("/").length-1)*8,l)}</g>;
 const road=(d:string)=><>{path(d,15,grey)}{path(d,12,"#fff")}</>;
 const ring=(x:number,y:number,r:number)=><circle cx={x} cy={y} r={r} stroke={grey} strokeWidth={9} fill={green}/>;
 const palm=(x:number,y:number)=><g transform={"translate("+x+" "+y+")"}>{path("M0 10Q4 2 0-5",3,"#80643a")}{path("M-12 0Q-7-10 0-5Q6-12 12 0M-6-12L0-5L8 3",3,"#28765a")}</g>;
 function draw(now:boolean){
 switch(site){
 case "hospital":return <>
 {road("M290 150V311M60 277H548M164 39H416V150H164ZM372 150V188"+(now?"M416 91H468M290 150L206 202V225L290 277":""))}
 {box(202,61,176,64,"City Hospital","#cee4ff")}{text(290,44,"Ring Road")}
 {box(338,179,128,80,now?"Staff parking":"Staff + public/parking")}
 {now?<>{box(460,51,118,83,"Public/parking")}{box(84,181,137,64,"Bus station")}{ring(290,150,20)}{ring(290,277,20)}</>:<>{[185,217,248].map(y=><g key={y}>{[265,315].map(x=><circle key={x} cx={x} cy={y} r="6" fill="#125ab1"/>)}</g>)}{text(162,221,"● Bus stop")}</>}
 <g transform="translate(294 214) rotate(-90)">{text(0,0,"Hospital Rd",12)}</g>{text(427,282,"City Road")}</>;
 case "library":return <>
 {box(35,12,530,278,"","#f9f8ef",0)}
 {box(35,12,now?215:180,now?102:80,now?"Storytelling · Two sofas/Children’s fiction":"CDs · Videos/Computer games",green,0)}
 {box(365,12,200,80,now?"Lecture room":"Children’s books",green,0)}
 {box(35,204,180,86,now?"Computer room":"Reading room/Newspapers/Magazines",water,0)}
 {box(365,204,200,86,now?"Café":"Enquiry desk/Tickets · Returns",water,0)}
 {text(136,155,now?"All reference books":"Adult fiction")}
 {text(459,now?118:155,now?"Adult fiction":"Adult non-fiction")}
 {now?<>{box(399,128,124,27,"Information desk")}{[405,450,495].map(x=><g key={x}>{box(x,161,22,18)}</g>)}{text(460,195,"Self-service machines",13)}</>:<>{[115,180].map(y=><g key={y}><circle cx={290} cy={y} r={21} fill={tan} stroke={grey}/>{[0,90,180,270].map(a=><rect key={a} transform={"rotate("+a+" 290 "+y+")"} x={282} y={y-29} width={16} height={5} fill={grey}/>)}</g>)}{text(290,236,"Tables & chairs")}</>}
 {path("M252 290H327",6,"white")}{text(290,308,"Entrance ↑")}</>;
 case "park":return <>
 {box(22,28,542,245,"",green,0)}{text(292,19,"Arnold Avenue")}{text(292,306,"Eldon Street")}{text(292,43,"Entrance")}{text(292,268,"Entrance")}
 {box(57,30,113,41,"Rose garden","#f7d8df",18)}
 {now?<>{[40,50,60,70].map(r=><path key={r} d={"M120 "+(155-r)+"a"+r+" "+r+" 0 0 0 0 "+2*r} stroke="#657585" strokeWidth="5" fill="none"/>)}{text(141,150,"Concert/amphitheatre")}
 {box(239,110,106,82,"Rose/garden","#f7d8df")}{text(292,96,"Seats")}{text(292,215,"Seats")}{text(215,155,"Seats",12)}{text(370,155,"Seats",12)}
 {box(360,31,76,45,"Café")}{box(446,31,110,96,"Children’s/play area")}
 {box(403,202,143,50,"Water feature",water,24)}{text(492,287,"Underground parking ↖",13)}
 </>:<>{box(57,228,113,43,"Rose garden","#f7d8df",18)}{box(358,30,108,43,"Rose garden","#f7d8df",18)}{box(470,39,89,80,"Pond for/water plants",water,28)}
 {box(78,116,94,63,"Musicians’/stage")}{box(258,116,68,68,"Fountain",water,34)}{box(365,226,145,44,"Glasshouse")}
 {[[45,92],[45,214],[206,50],[207,255],[538,168]].map(([x,y])=><g key={y}>{text(x,y,"Seats")}</g>)}</>}</>;
 case "island":return <>
 <rect width="600" height="320" fill={water}/>
 {path("M90 164Q65 159 50 177L92 204Z",1,"#b29557",tan)}
 {path("M88 162Q148 139 190 109T322 81Q430 78 470 31Q544 4 581 72Q601 120 503 186L466 215Q417 183 357 203L221 248Q131 253 87 205Z",2,"#467c62",green)}
 {text(68,189,"Beach",12)}{text(164,57,"Sea")}{text(498,266,"Sea")}
 {[[163,176],[187,186],[159,164],[429,85],[452,77],[472,63],[487,82],[508,76],[470,146],[483,170],[498,159]].map(([x,y])=><g key={x}>{palm(x,y)}</g>)}
 {now&&<>{path("M84 184H122M122 184a54 34 0 1 0 108 0a54 34 0 1 0-108 0M312 144a47 30 0 1 0 94 0a47 30 0 1 0-94 0",2,"#334155","none","4 4")}
 {path("M263 110V144M263 144a36 23 0 1 0 .1 0M263 190L328 227",5,"#88632e")}
 {path("M328 227L343 256M312 268L380 242",6,"#995e36")}
 {box(218,92,90,25,"Restaurant")}{text(264,172,"Reception",13)}{text(363,276,"Pier")}{text(46,145,"Swimming",12)}
 {[[127,157],[161,140],[201,132],[127,211],[165,228],[203,221],[306,142],[321,110],[351,99],[381,99],[406,110],[416,141],[395,171],[358,183],[325,176]].map(([x,y])=><g key={x+"-"+y} transform={"translate("+x+" "+y+")"}>{box(-7,-3,14,12,"","#fff")}{path("M-10-3L0-11L10-3Z",1,grey,"#944c33")}</g>)}
 {[265,411].map(x=><g key={x} transform={"translate("+x+" 250)"}>{path("M-13 0H13L8 6H-7ZM0-25V-3H-12Z",1,grey,"white")}</g>)}
 {text(300,306,"⌂ Accommodation     ··· Footpath     ━ Vehicle track")}</>}</>;
 case "norbiton":return <>
 {path("M0 29Q80 66 302 56T600 80V0H0Z",0,grey,green)}
 {path("M0 29Q80 66 302 56T600 80",14,"#7ab9db")}{text(127,56,"River")}{text(445,33,"Farmland")}
 {path("M63 56V258",2,grey,"none","7 6")}{text(32,165,"Town")}
 {road("M5 273H595M265 273V180H511"+(now?"M265 180V31M194 31H332M265 180L131 122M416 180V116":""))}{ring(265,180,35)}
 {now?<>{ring(265,273,17)}{box(377,88,102,34,"Playground")}{box(514,139,77,83,"School")}{box(137,214,78,33,"Shops")}{box(307,227,111,30,"Medical centre")}
 {[[200,2,130,20],[104,96,17,50],[151,94,67,20],[232,76,19,53],[337,144,61,19],[436,144,61,19],[352,198,122,17]].map(([x,y,w,h])=><g key={x}>{box(x,y,w,h,"","#ffce92")}</g>)}</>:<>{[[237,110],[165,142],[161,202],[342,141],[427,141],[342,201],[427,201],[520,169]].map(([x,y])=><g key={x+"-"+y}>{box(x,y,66,22,"","#b3bfd3")}</g>)}</>}
 {box(30,294,24,16,"",now?"#ffce92":"#b3bfd3")}{text(100,307,now?"Housing":"Factory")}</>;
 default:return <>
 <rect width="600" height="320" fill={water}/>
 {path("M0 0H461L511 105L480 119L415 37H277L243 74H166V149H248V168H166V249H248V211H412Q451 211 486 158Q531 136 551 278Q530 317 441 286Q337 250 155 319H0Z",1,grey,"#f8f6e8")}
 {road("M24 0V318M24 107H69M24 280L382 235"+(now?"M24 215H69M323 242L470 254":"M109 269V227"))}
 <g transform="translate(29 170) rotate(-90)">{text(0,0,"Main road")}</g>
 {box(65,39,92,40,"Showers/toilets")}{box(66,86,90,39,"Car park")}{box(66,196,90,40,"Car park")}
 {now&&box(66,148,90,40,"Showers/toilets")}
 {text(207,106,now?"Fishing/boats":"Marina/yachts",13)}{text(207,204,now?"Marina/yachts":"Fishing/boats",13)}
 {path("M360 35L403 116",23,grey)}{now&&path("M296 36L338 119",23,grey)}
 {text(363,80,now?"Docks":"Dock")}{text(364,151,"Passenger ferries")}{text(447,22,"Public beach")}
 {box(369,211,74,25,"Lifeboat")}{now&&box(250,211,112,25,"Cafés & shops")}
 {box(464,221,81,57,now?"Hotel":"Disused/castle")}{text(379,298,now?"Private hotel beach":"Public beach")}</>
 }}
 return <div className="space-y-4">{dates.map((d,i)=><figure key={d} className="rounded-lg border border-slate-300 p-2"><figcaption className="text-center font-semibold">{d}</figcaption><div className="overflow-x-auto"><svg role="img" aria-label={d+" · "+pair.notes} viewBox="0 0 600 320" className="mx-auto w-full min-w-[460px] max-w-[740px]" fill="#18354b">{draw(i===1)}{site!=="library"&&site!=="island"&&site!=="park"&&text(575,23,"N ↑")}</svg></div></figure>)}<p className="text-xs text-slate-500">教学示意图，非等比例。小屏可横向滑动或放大查看。</p></div>
}

type CambridgeFigure = {
  mapPair?:MapPair;
  steps?:string[][];
  panels?: ChartPanel[];
  approximate?: boolean;
  bars?: boolean;
  title: string;
  description: string;
  table?: string[][];
  pies?: { categories: string[]; series: { label: string; values: number[] }[] };
};

const cambridgeFigures: Record<string, CambridgeFigure> = {
  "9-1": {
    "title": "海岛旅游设施开发",
    "description": "Compare the layout of an island before and after it was developed for tourism.",
    "mapPair": {
      "site": "island",
      "dates": [
        "Before development",
        "After development"
      ],
      "notes": "Initially unbuilt with western beach and palms in west and east. After: swimming at west beach, six huts west and nine east of reception on walking loops; western path to beach. Vehicle track from southern pier around reception to restaurant to north. Boats at pier. Far east and trees retained."
    }
  },
  "13-1": {
    "title": "城市医院交通改造",
    "description": "Compare how people reached City Hospital by road in 2007 and 2010.",
    "mapPair": {
      "site": "hospital",
      "dates": [
        "City Hospital · 2007",
        "City Hospital · 2010"
      ],
      "notes": "Ring Road around hospital and Hospital Road south to City Road retained. Three bus stops per side replaced by western station linked to both new roundabouts at north and south junctions. Shared car park east of Hospital Rd became staff only. New public parking east of hospital off Ring Road."
    }
  },
  "14-4": {
    "title": "格兰奇公园今昔",
    "description": "Compare the original layout of Grange Park in 1920 with its present design.",
    "mapPair": {
      "site": "park",
      "dates": [
        "Grange Park · 1920",
        "Grange Park · Today"
      ],
      "notes": "Entrances on Arnold Avenue and Eldon Street retained. Rose gardens northwest, southwest and north of park east of entrance originally; only northwest retained. Central fountain replaced by rose garden with seating on four sides instead of scattered seats. West stage replaced by concert amphitheatre. Cafe replaces northern rose bed east of entrance, playground replaces northeast pond. Southeast glasshouse replaced by water feature, new underground parking access east."
    }
  },
  "17-1": {
    "title": "诺比顿工业区规划",
    "description": "Compare the current industrial district of Norbiton with the proposed redevelopment of this area.",
    "mapPair": {
      "site": "norbiton",
      "dates": [
        "Norbiton · Current site",
        "Norbiton · Proposed development"
      ],
      "notes": "Town west, river north, farmland beyond. Eight factories around roundabout and eastern road to be replaced by housing and services. New northwest road and bridge north to housing on former farmland. School east end, playground north of east road, shops southwest and medical centre southeast of main circle. Smaller roundabout at southern junction."
    }
  },
  "18-3": {
    "title": "中央图书馆布局变化",
    "description": "Compare the internal arrangement of Central Library today with its layout two decades earlier.",
    "mapPair": {
      "site": "library",
      "dates": [
        "Central Library · 20 years ago",
        "Central Library · Today"
      ],
      "notes": "Entrance bottom centre. Central tables and chairs removed. Back left media room enlarged for children's fiction, sofas and storytelling. Back right children's books replaced by lecture room. Left adult fiction replaced by reference books; right adult non-fiction replaced by fiction, information desk and three self-service machines. Front left reading room now computer room. Front right enquiry and returns now cafe."
    }
  },
  "19-2": {
    "title": "波思港设施与岸线",
    "description": "Compare the facilities and layout of Porth Harbour in 2000 with those shown today.",
    "mapPair": {
      "site": "harbour",
      "dates": [
        "Porth Harbour · 2000",
        "Porth Harbour · Today"
      ],
      "notes": "Northwest marina and southwest fishing boats exchanged places. Second ferry dock and extra showers and toilets by southern car park. Both car parks now directly off main road, lower one formerly accessed from coastal road. Lifeboat retained, cafes and shops to west. Disused southeastern castle replaced by hotel with new access road. South beach now private for hotel, northeast beach public."
    }
  }
,
 "12-4":{title:"地热发电站的工作原理",description:"The cross-section illustrates how heat from underground rocks is used to generate electricity.",steps:[["well","Cold water at the surface"],["well","Pump down 4.5 km via injection well"],["well","Water heated by rocks flows to production well"],["well","Hot water pumped up to condenser, steam goes to turbine"],["well","Turbine drives generator supplying electricity to power lines"]]},
 "15-3":{title:"方便面的生产与包装",description:"The diagram traces the industrial production of instant noodles from flour storage to packaged cups.",steps:[["silo","Flour delivered by truck to storage silos"],["mix","Mixer: flour, water and oil"],["roll","Rollers form dough sheets"],["strips","Cut into strips"],["disc","Shape into noodle discs"],["heat","Cook in oil and dry"],["cup","Fill cups with noodles, vegetables and spices"],["seal","Label and seal cups"]]},
 "16-2":{title:"甘蔗制糖过程",description:"The illustrations show the stages involved in converting sugar cane into sugar.",steps:[["cane","Grow cane for 12–18 months"],["cut","Harvest by machine or by hand"],["crush","Crush stalks to extract juice"],["filter","Purify juice through limestone filter"],["heat","Evaporator: heat juice to make syrup"],["spin","Centrifuge: separate crystals from syrup"],["sugar","Dry and cool sugar"]]},
 "16-4":{title:"废塑料瓶回收再利用",description:"The illustrations trace discarded plastic bottles through a recycling facility to the manufacture of new goods.",steps:[["bin","Deposit bottles in recycling bins"],["truck","Collect by truck"],["sort","Sort at recycling centre: accept or reject"],["block","Compress into blocks"],["wash","Crush, then wash fragments"],["pellet","Produce plastic pellets"],["heat","Heat pellets to form raw material"],["block","Prepare raw material for manufacturing"],["goods","Bottles, clothing, bags, containers and pencils · bottles can return to step 1"]]},

  "12-1":{title:"澳大利亚各年龄段的运动参与率",description:"Compare the proportions of Australian men and women in six age groups who took regular physical exercise in 2010.",panels:[{name:"Regular physical activity in Australia, 2010",column:true,unit:"%",max:60,labels:["15–24","25–34","35–44","45–54","55–64","65+"],rows:[["Men",52.8,42.2,39.5,43.1,45.1,46.7],["Women",47.7,48.9,52.5,53.3,53,47.1]]}]},
  "15-1":{title:"澳大利亚五城咖啡与茶饮习惯",approximate:true,description:"A survey in five Australian cities asked residents about buying coffee and visiting cafés for tea or coffee during the previous four weeks. Compare the results.",panels:[{name:"Coffee purchases and café visits over four weeks",column:true,unit:"%",max:70,labels:["Sydney","Melbourne","Brisbane","Adelaide","Hobart"],rows:[["Fresh coffee",44,42,34,35,39],["Instant coffee",46,48,53,50,54],["Café visit",61,64,56,49,63]]}]},
  "15-2":{title:"加勒比海岛游客及住宿方式",description:"Compare annual visitor numbers for a Caribbean island between 2010 and 2017, including the breakdown by where visitors stayed.",panels:[{name:"Visitors to a Caribbean island",unit:"thousands",max:3500,labels:"2010 2011 2012 2013 2014 2015 2016 2017".split(" "),rows:[["On cruise ships",250,500,250,500,1000,1250,1500,2000],["On the island",750,750,1250,1500,1500,1500,1250,1500],["Total",1000,1250,1500,2000,2500,2750,2750,3500]]}]},
  "16-1":{title:"家电普及与每周家务时间",approximate:true,description:"Compare changes in appliance ownership and weekly household time spent washing clothes, preparing meals and cleaning in one country from 1920 to 2019.",panels:[{name:"Households owning appliances",unit:"%",max:100,labels:"1920 1940 1960 1980 2000 2019".split(" "),rows:[["Washing machine",40,60,70,65,70,75],["Refrigerator",0,55,90,100,100,100],["Vacuum cleaner",30,50,70,90,100,100]]},{name:"Weekly housework per household",unit:"hours",max:50,labels:"1920 1940 1960 1980 2000 2019".split(" "),rows:[["Housework",50,35,20,15,15,10]]}]},
  "17-4":{title:"商店开业与停业数量",approximate:true,description:"Compare the numbers of shops opening and closing each year in one country from 2011 to 2018.",panels:[{name:"Shop openings and closures",unit:"shops",max:10000,labels:"2011 2012 2013 2014 2015 2016 2017 2018".split(" "),rows:[["Closures",6400,5900,7200,6500,700,5200,5000,5200],["Openings",8500,3900,5000,6100,4000,4000,4200,3000]]}]},
  "18-1":{title:"亚洲四国城市人口比例及预测",approximate:true,description:"Compare urban population shares in four Asian countries between 1970 and 2020 and the projections for 2030 and 2040.",panels:[{name:"Population living in cities · 2030 and 2040 projected",unit:"%",max:100,labels:"1970 1980 1990 2000 2010 2020 2030 2040".split(" "),rows:[["Philippines",32,34,49,46,43,46,51,56],["Malaysia",30,40,45,60,71,76,81,83],["Thailand",18,23,30,30,32,33,41,50],["Indonesia",14,17,25,30,43,52,61,64]]}]},

  "5-4": {
    title: "六座城市的地铁系统",
    description: "Compare six underground networks in terms of when they opened, their route lengths and annual passenger numbers.",
    table: [
      ["City", "Opened", "Route (km)", "Passengers (millions/year)"],
      ["London", "1863", "394", "775"], ["Paris", "1900", "199", "1,191"],
      ["Tokyo", "1927", "155", "1,927"], ["Washington DC", "1976", "126", "144"],
      ["Kyoto", "1981", "11", "45"], ["Los Angeles", "2001", "28", "50"]
    ]
  },
  "7-1": {
    title: "五国消费支出占比",
    description: "The figures show the shares of consumer spending devoted to three groups of goods and services in five countries in 2002.",
    table: [
      ["Country", "Food, drinks & tobacco", "Clothes & shoes", "Leisure & education"],
      ["Ireland", "28.91%", "6.43%", "2.21%"], ["Italy", "16.36%", "9.00%", "3.20%"],
      ["Spain", "18.80%", "6.51%", "1.98%"], ["Sweden", "15.77%", "5.40%", "3.22%"],
      ["Turkey", "32.14%", "6.63%", "4.35%"]
    ]
  },
  "8-2": {
    title: "英国学校年度支出",
    description: "The charts compare how a school in the UK divided its annual expenditure among five categories at ten-year intervals.",
    pies: {
      categories: ["Teaching staff", "Other staff", "Learning resources", "Furniture & equipment", "Insurance"],
      series: [
        { label: "1981", values: [40, 28, 15, 15, 2] },
        { label: "1991", values: [50, 22, 20, 5, 3] },
        { label: "2001", values: [45, 15, 9, 23, 8] }
      ]
    }
  },
  "10-1": {
    title: "澳大利亚家庭能耗与温室气体排放",
    description: "Compare the shares of energy consumed by different activities in an average Australian home with their contributions to household greenhouse gas emissions.",
    pies: {
      categories: ["Space heating", "Water heating", "Other appliances", "Refrigeration", "Lighting", "Cooling"],
      series: [
        { label: "Energy consumption", values: [42, 30, 15, 7, 4, 2] },
        { label: "Greenhouse gas emissions", values: [15, 32, 28, 14, 8, 3] }
      ]
    }
  },
  "10-2": {
    title: "公平贸易咖啡与香蕉销售额",
    description: "The figures compare sales of Fairtrade coffee and bananas across five European markets in two years. All amounts are in millions of euros.",
    table: [
      ["Market", "Coffee 1999", "Coffee 2004", "Bananas 1999", "Bananas 2004"],
      ["UK", "1.5", "20", "1", "5.5"], ["Switzerland", "3", "6", "15", "47"],
      ["Denmark", "1.8", "2", "2", "0.9"], ["Belgium", "1", "1.7", "0.6", "4"],
      ["Sweden", "0.8", "1", "1.8", "1"]
    ]
  },
  "9-3": {
    title: "也门与意大利人口年龄结构",
    description: "Compare the age profiles of Yemen and Italy in 2000 with the forecasts for 2050.",
    pies: {
      categories: ["Aged 0–14", "Aged 15–59", "Aged 60+"],
      series: [
        { label: "Yemen · 2000", values: [50.1, 46.3, 3.6] },
        { label: "Yemen · 2050 forecast", values: [37, 57.3, 5.7] },
        { label: "Italy · 2000", values: [14.3, 61.6, 24.1] },
        { label: "Italy · 2050 forecast", values: [11.5, 46.2, 42.3] }
      ]
    }
  },
  "11-1": {
    title: "六个地区的用水分布",
    description: "Compare the shares of water consumed by industry, farming and households across the six regions shown.",
    pies: {
      categories: ["Industry", "Agriculture", "Households"],
      series: [
        { label: "North America", values: [48, 39, 13] },
        { label: "South America", values: [10, 71, 19] },
        { label: "Europe", values: [53, 32, 15] },
        { label: "Africa", values: [7, 84, 9] },
        { label: "Central Asia", values: [5, 88, 7] },
        { label: "South East Asia", values: [12, 81, 7] }
      ]
    }
  },
  "11-4": {
    title: "博物馆翻新前后的客流与满意度",
    description: "Compare attendance at Ashdown Museum and the responses to its visitor surveys in the years immediately before and after the renovation.",
    table: [["Period", "Visitors"], ["Year before", "74,000"], ["Year after", "92,000"]],
    pies: {
      categories: ["Very satisfied", "Satisfied", "Dissatisfied", "Very dissatisfied", "No response"],
      series: [
        { label: "Year before", values: [15, 30, 40, 10, 5] },
        { label: "Year after", values: [35, 40, 15, 5, 5] }
      ]
    }
  },
  "13-3": {
    title: "十国发电量与用电量",
    description: "Compare electricity generation and consumption in the ten leading countries shown for 2014. Figures are in billions of kilowatt-hours.",
    bars: true,
    table: [
      ["Country", "Production", "Consumption"],
      ["China", "5398", "5322"], ["United States", "4099", "3866"],
      ["Russia", "1057", "1038"], ["Japan", "936.2", "856.7"],
      ["India", "871", "698.8"], ["Canada", "618.9", "499.9"],
      ["France", "561.2", "462.9"], ["Brazil", "530.7", "455.8"],
      ["Germany", "526.6", "582.5"], ["South Korea", "485.1", "449.5"]
    ]
  },
  "14-1": {
    title: "美国各餐次的营养摄入占比",
    description: "The charts break down average US intake of three nutrients by meal and snack consumption. Excessive amounts of these nutrients can be unhealthy.",
    pies: {
      categories: ["Breakfast", "Lunch", "Dinner", "Snacks"],
      series: [
        { label: "Sodium", values: [14, 29, 43, 14] },
        { label: "Saturated fat", values: [16, 26, 37, 21] },
        { label: "Added sugar", values: [16, 19, 23, 42] }
      ]
    }
  },
  "15-4": {
    title: "人类学毕业去向与工作五年后的收入",
    description: "The chart records the destinations of anthropology graduates from one university. The table shows the salary distribution by employment sector after five years of work.",
    table: [
      ["Sector", "$25,000–49,999", "$50,000–74,999", "$75,000–99,999", "$100,000+"],
      ["Freelance consultancy", "5%", "15%", "40%", "40%"],
      ["Government", "5%", "15%", "30%", "50%"],
      ["Private companies", "10%", "35%", "25%", "30%"]
    ],
    pies: {
      categories: ["Full-time job", "Part-time job", "Part-time work and postgraduate study", "Full-time postgraduate study", "Unemployed", "Unknown"],
      series: [{ label: "After graduation", values: [52, 15, 5, 8, 12, 8] }]
    }
  },
  "17-2": {
    title: "英国某地区警务资金来源与支出",
    description: "Compare the sources of police funding in one British area and the allocation of that budget in 2017 and 2018. Funding is shown in millions of pounds.",
    table: [
      ["Funding (£m)", "2017", "2018"], ["Central government", "175.5", "177.8"],
      ["Local taxes", "91.2", "102.3"], ["Other sources", "38.0", "38.5"],
      ["Total", "304.7", "318.6"]
    ],
    pies: {
      categories: ["Pay", "Technology", "Buildings & transport"],
      series: [{ label: "2017", values: [75, 8, 17] }, { label: "2018", values: [69, 14, 17] }]
    }
  },
  "20-1": {
    title: "纽约市人口与地区分布",
    description: "The table compares the population of New York City with figures for Manhattan and the other four boroughs combined (Brooklyn, the Bronx, Queens and Staten Island). Percentages refer to shares of the city total.",
    table: [
      ["Year", "New York City", "Manhattan", "Other four boroughs"],
      ["1800", "79,216", "60,515 (76%)", "18,701 (24%)"],
      ["1900", "3,437,202", "1,850,093 (54%)", "1,587,109 (46%)"],
      ["2000", "8,009,185", "1,538,096 (19%)", "6,471,089 (81%)"]
    ]
  }
};

type Supplement = {primary:string; secondary:string; components:string; versions:[string,number][];k:string; name:string; prompt:string; tags?:string[]; kind?:string; img:string[]; samples:string[][];text?:string[][]};
const practiceArt = new Map<string,Supplement>();
function expandBank(questions:CatalogQuestion[], essays:CatalogModelEssay[], links:CategoryLink[], categories:QuestionCategory[], extras:Supplement[]) {
  const index = new Map(extras.map(x=>[x.k,x]));
  const slots = new Set(essays.map(x=>x.question_id+"-"+Number(x.target_band)));
  const samples = essays.map(e=>{
    const pairs=index.get(e.id)?.text;
    if(!pairs || e.chinese_translation || pairs.map(p=>p[0]).join("").replace(/\s/g,"")!==e.essay_text.replace(/\s/g,"")) return e;
    return {...e,parallel:pairs,chinese_translation:pairs.map(p=>p[1]).join("\n\n")};
  });
  const result=questions.map(original=>{
    if(original.source_kind!=="cambridge")return original;
    const item=index.get(original.id);
    const q={...original};
    if(item?.prompt && q.rights_status==="metadata_only" && !q.prompt?.trim()){
      q.prompt=item.prompt;q.topic=item.name;q.adapted=true;q.plotKind=item.kind;
      q.primaryType=item.primary;q.secondaryType=item.secondary;q.components=item.components;
      if(item.img.length) practiceArt.set(q.prompt.trim(),item);
      item.samples.forEach(([essay_text,introduction_analysis_zh,score_rationale_zh],j)=>{
        const target_band=7+j/2;
        if(!slots.has(q.id+"-"+target_band)) samples.push({delivery_id:item.versions[j][0],rev:item.versions[j][1],id:"ww-"+q.id+"-"+target_band,question_id:q.id,exam_type:q.exam_type,task_type:q.task_type,title:item.name,target_band,essay_text,introduction_analysis_zh,score_rationale_zh,chinese_translation:null,grammar_notes_zh:null,paragraph_analysis:[]});
      });
    }
    const slugs=q.adapted && item?.tags || [redrawCategory(q)];
    for(const slug of slugs){
      const cat=categories.find(c=>c.slug===slug);
      if(!cat) continue;
      if(!q.question_type)q.question_type=cat.name_zh;
      if(!links.some(l=>l.question_id===q.id && l.category_id===cat.id))links.push({question_id:q.id,category_id:cat.id,is_primary:slug===slugs[0]});
    }
    return q;
  });
  return {result,samples};
}
function chartKind(fig?:CambridgeFigure){return fig?.mapPair?"地图":fig?.steps?"流程图":fig?(fig.panels?(fig.panels[0].column?"柱状图":"折线图"):fig.bars?"条形图":fig.pies?(fig.table?"混合图":"饼图"):"表格"):null;}
function redrawCategory(question:CatalogQuestion){
  const kinds:Record<string,string>={"地图":"academic_maps","流程图":"academic_process","条形图":"academic_bar_chart","柱状图":"academic_bar_chart","折线图":"academic_line_graph","饼图":"academic_pie_chart","混合图":"academic_mixed_charts","表格":"academic_table"};
  return kinds[question.plotKind || chartKind(figureFor(question)) || ""] || "";
}
function figureFor(question: CatalogQuestion) {
  if (question.source_kind !== "cambridge" || question.exam_type !== "Academic" || question.task_type !== "Task 1") return;
  const volume = question.title.match(/^Cambridge IELTS (\d+)\b/)?.[1];
  const key = volume + "-" + question.test_number;
  const figure = cambridgeFigures[key];
  if (!figure) return;
  const panels = figure.panels?.map(p=>[p.name+" ("+p.unit+")",p.labels.join(", "),...p.rows.map(r=>r.join(", "))].join("\n")).join("\n\n");
  const data = figure.table?.map(row => row.join(" | ")).join("\n");
  const shares = figure.pies?.series.map(row => row.label + ": " +
    row.values.map((value, i) => figure.pies?.categories[i] + " " + value + "%").join(", ")).join("\n");
  const prompt = ["[Cambridge " + key + "]", figure.description,
    "Summarise the main features of the information and make relevant comparisons.", data, shares, panels, figure.mapPair?.notes, figure.steps?.map((row,i)=>(i+1)+". "+row[1]).join("\n"), figure.approximate?"Readings are approximate. Allow reasonable rounding.":""].filter(Boolean).join("\n\n");
  return { ...figure, prompt };
}

function readExamTable(prompt: string) {
  const lines = prompt.split("\n");
  const separator = /\s*\|\s*|\t+| {2,}/;
  const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").trim().split(separator);
  const start = lines.findIndex(line => cells(line).length >= 2);
  if (start < 0) return null;
  const headers = cells(lines[start]);
  const rows: string[][] = [];
  let end = start + 1;
  for (; end < lines.length; end++) {
    const row = cells(lines[end]);
    if (row.length === 1) break;
    if (row.length !== headers.length) return null;
    if (!row.every(cell => /^:?-+:?$/.test(cell))) rows.push(row);
  }
  if (rows.length < 2 || !rows.every(row => row.some(cell => /\d/.test(cell)))) return null;
  return { headers, rows, text: [...lines.slice(0, start), ...lines.slice(end)].join("\n").trim() };
}

function ExamPaper({ prompt, task }: { prompt: string; task: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoomWidth,setZoomWidth]=useState(1000);
  const [image, setImage] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!image) return;
    const source = URL.createObjectURL(image);
    setUrl(source);
    return () => URL.revokeObjectURL(source);
  }, [image]);
  const normalized = prompt.trim().replace(/\r\n/g, "\n");
  const art=practiceArt.get(normalized);
  const material = taskOneMaterials.find(item => item.prompt === normalized);
  const indexed = /（完整题干请查看|（请先打开官方来源/.test(prompt);
  const small = task === "Task 1";
  const parts = normalized.split(/\n\n+/);
  const reference = normalized.match(/^\[Cambridge (\d+-\d+)\]/);
  const figure = reference && cambridgeFigures[reference[1]];
  const table = small && !material ? readExamTable(normalized) : null;
  const chartType = table?.text.match(/^\[(Line Graph|Bar Chart|Pie Chart) %\]\n/);
  const dataTable = table ? <div className="overflow-x-auto">
    <table className="w-full border-collapse text-center text-sm tabular-nums">
      <thead><tr>{table.headers.map((cell, index) =>
        <th key={index} scope="col" className="border border-slate-500 bg-slate-100 p-2">{cell}</th>)}</tr></thead>
      <tbody>{table.rows.map(([label, ...values], index) => <tr key={index}>
        <th scope="row" className="border border-slate-500 p-2 text-left">{label}</th>
        {values.map((value, column) => <td key={column} className="border border-slate-500 p-2">{value}</td>)}
      </tr>)}</tbody>
    </table>
  </div> : null;
  let visual = dataTable;
  if(figure?.mapPair){visual=<MapViews pair={figure.mapPair}/>;}else if(figure?.steps){visual=<ProcessSheet steps={figure.steps}/>;}else if(figure?.panels){
    visual=<div>{figure.approximate&&<p className="text-xs text-slate-500">按原图估读重绘，数值为近似值。写作可使用 about 或 approximately。</p>}{figure.panels.map(p=><ExamPlot key={p.name} panel={p}/>)}</div>
  } else if (figure?.bars && table) {
    const maximum = Math.max(...table.rows.flatMap(row => row.slice(1).map(Number)));
    visual = <figure className="space-y-3 text-xs">
      <figcaption className="flex flex-wrap gap-3 font-semibold">
        <span className="text-blue-800">■ Production</span>
        <span className="text-teal-800">■ Consumption</span>
        <span>Billion kWh · 2014</span>
      </figcaption>
      {table.rows.map(([country, ...values]) => <div key={country}>
        <b>{country}</b>
        {values.map((value, i) => <div key={i} className="flex items-center gap-2">
          <div className="flex-1 border-l border-slate-400 py-0.5">
            <div className={i === 0 ? "h-2 bg-blue-800" : "h-2 bg-teal-800"} style={{width: Number(value) / maximum * 100 + "%"}} />
          </div>
          <span className="w-12 text-right tabular-nums"><span className="sr-only">{table.headers[i + 1]} </span>{value}</span>
        </div>)}
      </div>)}
    </figure>;
  } else if (figure?.pies) {
    visual = <div className="space-y-4">{dataTable}<Pies {...figure.pies} /></div>;
  } else if (chartType && table) {
    const years = table.headers.slice(1);
    const series = table.rows.map(([label, ...values]) => ({ label, values: values.map(Number) }));
    const pies = years.map((label, index) => ({ label, values: series.map(row => row.values[index]) }));
    visual = <>
      {chartType[1] === "Pie Chart"
        ? <Pies categories={series.map(row => row.label)} series={pies} />
        : <Plot title={chartType[1]} unit="%" labels={years} series={series} bars={chartType[1] === "Bar Chart"} />}
      <details className="mt-3 text-sm"><summary className="cursor-pointer">查看精确数据</summary>{dataTable}</details>
    </>;
  } else if (!table) {
    visual = material ? <TaskOneVisual prompt={material.prompt} /> :
    url ? <img className="mx-auto h-auto w-full" src={url} alt="本地原题图片" /> : null;
  }
  if(art) visual=<figure className="min-w-0">{art.img.map(src=><img key={src} className="mx-auto h-auto w-full" src={"/catalog/"+src} alt={art.name}/>)}<figcaption className="text-xs text-slate-500">WriteWise 教学图示 · 估读数值仅供比较。</figcaption></figure>;
  return <section className="mt-3 min-w-0 bg-white p-1 sm:p-3 text-slate-950">
    {figure && <p className="mb-2 text-xs text-blue-700">剑桥 {reference[1].replace("-", " · Test ")} · {chartKind(figure)} · 题干改写</p>}
    <h3 className="font-bold tracking-wide">WRITING {task.toUpperCase()}</h3>
    <p className="my-3 text-sm">You should spend about {small ? 20 : 40} minutes on this task.</p>
    <div className="whitespace-pre-line border border-slate-800 p-4 font-serif text-base font-semibold leading-7">
      {figure ? parts.slice(1, 3).join("\n\n") : material ? parts[0] + "\n\n" + parts[parts.length - 1] : table?.text.slice(chartType?.[0].length ?? 0) ?? prompt}
    </div>
    {!/at least (150|250) words/i.test(prompt) && <p className="my-3 text-sm">Write at least {small ? 150 : 250} words.</p>}
    {indexed && <label className="block text-sm">打开自己的原题图片（仅本次练习可见，AI 无法读取图片）
      <input className="my-2 block w-full text-xs" type="file" accept="image/png,image/jpeg,image/webp"
        onChange={event => setImage(event.target.files?.[0] || null)} />
    </label>}
    {visual && <>
      {visual}
      <button className="mt-3 text-sm font-semibold text-blue-700" onClick={() => {setZoomWidth(1000);dialog.current?.showModal()}}>放大看图</button>
      <dialog ref={dialog} aria-label="题目图示" className="m-auto max-h-[92vh] w-[96vw] max-w-5xl overflow-hidden rounded-xl p-3 backdrop:bg-black/50">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-sm">
          {visual && <div className="flex items-center gap-1 text-blue-700">
            <button className="min-h-11 px-2" onClick={()=>setZoomWidth(0)}>全图</button>
            <button className="min-h-11 px-2" onClick={()=>setZoomWidth(1000)}>原尺寸</button>
            <button className="min-h-11 px-2" onClick={()=>setZoomWidth(1600)}>放大</button>
          </div>}
          <button className="rounded-lg bg-slate-900 px-3 py-2 text-white" onClick={() => dialog.current?.close()}>关闭大图</button>
        </div>
        <div key={zoomWidth} className="max-h-[72dvh] overflow-auto overscroll-contain"><div style={{minWidth:zoomWidth}}>{visual}</div></div>
      </dialog>
    </>}
  </section>;
}
function Button({
  children,
  onClick,
  variant = "primary",
  disabled = false,
  className = ""
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
  className?: string;
}) {
  const styles = variant === "primary" ? "bg-blue-600 text-white hover:bg-blue-700" : variant === "secondary" ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50" : "text-slate-600 hover:bg-slate-100";
  return <button disabled={disabled} onClick={onClick} className={"inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:opacity-50 " + styles + " " + className}>{children}</button>;
}
function Card({
  children,
  className = ""
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <section className={"rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm " + className}>{children}</section>;
}
function Heading({
  title,
  subtitle,
  action
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>{subtitle && <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>}</div>{action}</div>;
}
type PersonalModelEssay = {
  questionId: string;
  targetBand: number;
  essay: string;
  rationaleZh: string;
  comparisonZh: string;
};
function ModelEssayGenerator({
  questionId,
  task
}: {
  questionId: string;
  task: "task1" | "task2";
}) {
  const [band, setBand] = useState(7.5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const storageKey = "writewise-ai-models-" + questionId;
  const [models, setModels] = useState<Record<number, PersonalModelEssay>>(() => {
    try {
      return JSON.parse(window.localStorage.getItem(storageKey) || "{}") || {};
    } catch {
      return {};
    }
  });
  const inFlight = useRef(false);
  const requestIds = useRef<Record<number, string>>({});
  const sample = models[band];
  async function generateModel() {
    if (inFlight.current || sample) return;
    inFlight.current = true;
    setLoading(true);
    setError("");
    try {
      const requestId = requestIds.current[band] ?? crypto.randomUUID();
      requestIds.current[band] = requestId;
      const response = await fetch(SUPABASE_URL + "/functions/v1/writewise-ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_PUBLISHABLE_KEY
        },
        body: JSON.stringify({
          action: "model_essay",
          browserId: getAiBrowserId(),
          requestId,
          questionId,
          task,
          targetBand: band
        }),
        signal: AbortSignal.timeout(65000)
      });
      const result = await response.json();
      if (!response.ok || result.modelEssay?.questionId !== questionId || result.modelEssay?.targetBand !== band) {
        if (response.status !== 409) delete requestIds.current[band];
        setError(result.message || "AI 范文暂时无法生成，请稍后重试。");
        return;
      }
      const next = {
        ...models,
        [band]: result.modelEssay as PersonalModelEssay
      };
      setModels(next);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        setError("本机存储空间不足，范文可在本次会话查看。");
      }
    } catch {
      setError("AI 范文连接暂时不可用，请稍后重试。");
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }
  return <details className="mt-4 rounded-xl border border-slate-200 p-4">
    <summary className="cursor-pointer text-sm font-semibold">按 Band 生成 AI 范文</summary>
    <p className="mt-2 text-xs leading-5 text-slate-600">目标分档供学习参考。已生成版本可直接重看。</p>
    <div className="mt-3 flex flex-wrap items-end gap-3">
      <label className="grid gap-1 text-sm">目标分档<select className="rounded-lg border p-2" value={band} disabled={loading} onChange={event => {
          setBand(Number(event.target.value));
          setError("");
        }}>
        {[7, 7.5, 8, 8.5, 9].map(value => <option key={value} value={value}>Band {value.toFixed(1)}</option>)}
      </select></label>
      {!sample && <Button disabled={loading} onClick={() => void generateModel()}>{loading ? "正在生成范文…" : "生成这一档范文"}</Button>}
    </div>
    {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
    {sample && <div className="mt-4 space-y-3">
      <h3 className="font-semibold">AI 参考范文 · 目标 Band {sample.targetBand.toFixed(1)}</h3>
      <div className="whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm leading-7">{sample.essay}</div>
      <p className="text-sm leading-6"><b>分档说明</b> {sample.rationaleZh}</p>
      <p className="text-sm leading-6"><b>相邻分档对照</b> {sample.comparisonZh}</p>
    </div>}
  </details>;
}
export const WriteWiseInteractiveMVP = () => {
  const [page, setPage] = useState<Page>(()=>location.hash==="#plan"?"plan":["#vocabulary","#training"].includes(location.hash)?"vocabularyStudio":location.hash==="#cambridge" ? "library":"dashboard");
  const [exam, setExam] = useState<Exam>("Academic");
  const [task, setTask] = useState<Task>("Task 2");
  const [mode, setMode] = useState<"exam" | "practice">("exam");
  const [essay, setEssay] = useState("");
  const [seconds, setSeconds] = useState(2400);
  const [running, setRunning] = useState(false);
  const [search, setSearch] = useState("");

  const [testFilter,setTestFilter]=useState("全部");
  const [filterExam, setFilterExam] = useState("全部");
  const [filterTask, setFilterTask] = useState("全部");
  const [attempts,setAttempts]=useState<{word:string,ok:boolean}[]>(()=>{const a=readLocal("ww-attempts-27");return Array.isArray(a)?a:[]})
  const [toast, setToast] = useState("");
  const [targetBand, setTargetBand] = useState(()=>String(readLocal("ww-goal-27").band??loadPlan()?.goal??7.5));
  useEffect(()=>remember("ww-goal-27",{band:targetBand}),[targetBand])
  const [selectedQuestion, setSelectedQuestion] = useState(questions[2]);
  const [generationType, setGenerationType] = useState("");
  const [generationTopic, setGenerationTopic] = useState("Education");
  const [generationDifficulty, setGenerationDifficulty] = useState("medium");
  const [generationSample, setGenerationSample] = useState(false);
  const [generationError, setGenerationError] = useState("");
  const [generatingQuestion, setGeneratingQuestion] = useState(false);
  const generationLock = useRef(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<GeneratedQuestion[]>(() => {
    try {
      const items = JSON.parse(window.localStorage.getItem("writewise-generated-questions") || "[]");
      return Array.isArray(items) ? items : [];
    } catch {
      return [];
    }
  });
  const [grading, setGrading] = useState(false);
  const [gradingError, setGradingError] = useState("");
  const [activeReport, setActiveReport] = useState<GradingReport | null>(null);
  const [savedReports, setSavedReports] = useState<Record<string, GradingReport>>(() => {
    try {
      return JSON.parse(window.localStorage.getItem("writewise-ai-reports") || "{}") || {};
    } catch {
      return {};
    }
  });
  const gradingLock = useRef(false);
  const gradingRequest = useRef<{
    snapshot: string;
    id: string;
  } | null>(null);
  const [savedEssays, setSavedEssays] = useState<SavedEssay[]>([]);
  const [currentEssayId, setCurrentEssayId] = useState<string | null>(null);
  const [savingEssay, setSavingEssay] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [saveError, setSaveError] = useState("");
  const saveRef = useRef<((silent?: boolean, status?: "draft" | "submitted") => Promise<string | false>) | null>(null);
  const [catalogBooks, setCatalogBooks] = useState<CambridgeBook[]>([]);
  const [catalogCategories, setCatalogCategories] = useState<QuestionCategory[]>([]);
  const [catalogLinks, setCatalogLinks] = useState<CategoryLink[]>([]);
  const [catalogQuestions, setCatalogQuestions] = useState<CatalogQuestion[]>([]);
  const [catalogEssays, setCatalogEssays] = useState<CatalogModelEssay[]>([]);
  const [writingTemplates, setWritingTemplates] = useState<WritingTemplate[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [selectedBookVolume, setSelectedBookVolume] = useState("全部");
  const [selectedCategorySlug, setSelectedCategorySlug] = useState("全部");
  const [selectedCatalogQuestion, setSelectedCatalogQuestion] = useState<CatalogQuestion | null>(null);
  const [questionReturnPage, setQuestionReturnPage] = useState<Page>("library");
  const [selectedBand, setSelectedBand] = useState("7.0");
  const [introExam, setIntroExam] = useState<Exam>("Academic");
  const [introTask, setIntroTask] = useState<Task>("Task 2");
  const [introCategorySlug, setIntroCategorySlug] = useState("task2_opinion");
  const [introLetterStyleSlug, setIntroLetterStyleSlug] = useState("gt_formal_letter");
  const [introLetterPurposeSlug, setIntroLetterPurposeSlug] = useState("gt_letter_complaint");
const [ip,setIp]=useState(()=>emptyPick("free")), [wp,setWp]=useState(()=>emptyPick()),[introGoal,setIntroGoal]=useState(7),[generatedId,setGeneratedId]=useState(""), [topicChoice,setTopicChoice]=useState("Education")
useEffect(()=>{if(generatedId&&page==="practice")document.getElementById("generatedResult")?.scrollIntoView({block:"start"})},[generatedId,page])
  const [introDrafts, setIntroDrafts] = useState<Record<string, string>>(() => {
    try {
      const previous = JSON.parse(window.localStorage.getItem("writewise-intro-by-question") || "{}");
      return {
        free: window.localStorage.getItem("writewise-intro-draft") || "",
        ...previous
      };
    } catch {
      return {};
    }
  });
  const [vocabularyTopics, setVocabularyTopics] = useState<VocabularyTopic[]>([]);
  const [essayFrameworks, setEssayFrameworks] = useState<EssayFramework[]>([]);
  const [templateTab, setTemplateTab] = useState<"Task 1" | "Task 2">("Task 2");
  const [templateExam, setTemplateExam] = useState<Exam>("Academic");
  const [templateTask1CategorySlug, setTemplateTask1CategorySlug] = useState("academic_line_graph");
  const [templateTask2CategorySlug, setTemplateTask2CategorySlug] = useState("task2_opinion");
  const [templateBand, setTemplateBand] = useState("7.0");
  const [vocabTab, setVocabTab] = useState<"topics" | "dictionary" | "practice" | "myWords">(location.hash==="#training"?"practice":"topics");
  const [vocabTopicSlug, setVocabTopicSlug] = useState("全部");
  const [vocabEntryFilter, setVocabEntryFilter] = useState("全部");
  const [vocabSearch, setVocabSearch] = useState("");

  const [bookSearch,setBookSearch]=useState("")
  const [collectionSearch,setCollectionSearch]=useState("")
  const [recent,setRecent]=useState<string[]>(()=>{const x=readLocal("ww-recent");return Array.isArray(x)?x:[]})
  function recordTerm(term:string){
    const next=[norm(term),...recent.filter(t=>t!==norm(term))].slice(0,200)
    setRecent(next);remember("ww-recent",next)
  }
  const [draw,setDraw]=useState<string[]>([])
  const [picked,setPicked]=useState<string[]>([])
  const [source,setSource]=useState("全部词汇")
  const [book,setBook]=useState("我的收藏")
  const [stage,setStage]=useState<"gallery"|"setup">("gallery")
  const [multi,setMulti]=useState(false)
  const [origin,setOrigin]=useState("gallery")
  const topOfStudio=()=>requestAnimationFrame(()=>window.scrollTo(0,0))
  function gallery(){
    setRound([]);setTopics([]);setMulti(false);setStage("gallery")
    setVocabTab("practice");setPage("vocabularyStudio");topOfStudio()
  }
  const [topics,setTopics]=useState<string[]>([])
  const [kind,setKind]=useState("全部")
  const [amount,setAmount]=useState("")
  const [round,setRound]=useState<VocabularyEntry[]>([])
  const [mistakes,setMistakes]=useState<string[]>([])
  const [lastWrong,setLastWrong]=useState<Record<string,string>>(()=>readLocal("ww-last-errors"))
  const [cache,setCache]=useState<Record<string,Definition>>(()=>readLocal("ww-dict-v1"))
  const [lookup,setLookup]=useState("")
  const [busy,setBusy]=useState(false)
  const [notice,setNotice]=useState("")
  const [dictionaryQuery,setDictionaryQuery]=useState("")
  const [practiceMode,setPracticeMode]=useState("看中文选英文")
  const [index,setIndex]=useState(0)
  const [answer,setAnswer]=useState("")
  const [grade,setGrade]=useState<boolean|null>(null)
  const [filterWords,setFilterWords]=useState("")
  const [baseEntries,setVocabularyEntries]=useState<VocabularyEntry[]>([])
  const vocabularyEntries=useMemo(()=>{
    const list=expand(baseEntries,vocabularyTopics) as VocabularyEntry[]
    for(const x of Object.values(cache)){
      if(!x?.term)continue
      const existing=list.find(e=>norm(e.term)===norm(x.term))
      if(existing){if(existing.id.startsWith("ww25-")&&["saved","wrong","mastered"].some(k=>readLocal("writewise-vocabulary-progress")[k]?.includes("dict:"+norm(x.term))))existing.id="dict:"+norm(x.term);continue}
      list.push({id:"dict:"+norm(x.term),topic_id:"dict",term:x.term,meaning_zh:x.zh,entry_type:x.term.includes(" ")?"phrase":"word",part_of_speech:x.pos,ipa:null,definition_en:null,usage_notes_zh:x.usage,example_sentence:x.example[0],example_translation_zh:x.example[1],synonyms:x.syn.map(p=>p.join(" · ")),collocations:x.phrases.map(p=>p.join(" · ")),subtopic:"查词记录",sort_order:0,target_band:null})
    }
    return list
  },[baseEntries,vocabularyTopics,cache])
  const [vocabSavedIds, setVocabSavedIds] = useState<string[]>([]);
  const [vocabMasteredIds, setVocabMasteredIds] = useState<string[]>([]);
  const [vocabWrongIds, setVocabWrongIds] = useState<string[]>([]);
  const [vocabProgressLoaded, setVocabProgressLoaded] = useState(false);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);
  const [adminAuthReady, setAdminAuthReady] = useState(false);
  const [adminEmail, setAdminEmail] = useState("zzy2983134418@outlook.com");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminPasswordConfirm, setAdminPasswordConfirm] = useState("");
  const [adminCreateMode, setAdminCreateMode] = useState(false);
  const [adminSignupBusy, setAdminSignupBusy] = useState(false);
  const [adminSignupMessage, setAdminSignupMessage] = useState("");
  const [adminLoginBusy, setAdminLoginBusy] = useState(false);
  const [adminLoginError, setAdminLoginError] = useState("");
  const [adminTab, setAdminTab] = useState<"import" | "review" | "history">("import");
  const [adminBatches, setAdminBatches] = useState<AdminBatch[]>([]);
  const [adminRows, setAdminRows] = useState<AdminQueueRow[]>([]);
  const [adminQueueLoading, setAdminQueueLoading] = useState(false);
  const [adminQueueError, setAdminQueueError] = useState("");
  const [adminSourceKind, setAdminSourceKind] = useState("cambridge");
  const [adminSourceName, setAdminSourceName] = useState("");
  const [adminSourceEdition, setAdminSourceEdition] = useState("");
  const [adminImportFileName, setAdminImportFileName] = useState("");
  const [adminPreview, setAdminPreview] = useState<AdminImportPreview[]>([]);
  const [adminImportError, setAdminImportError] = useState("");
  const [adminImportBusy, setAdminImportBusy] = useState(false);
  const [adminSelectedRowId, setAdminSelectedRowId] = useState<string | null>(null);
  const [adminReviewNote, setAdminReviewNote] = useState("");
  const [adminVerificationStatus, setAdminVerificationStatus] = useState<"source_checked" | "officially_verified">("source_checked");
  const refreshAdminQueue = async () => {
    if (!adminSession) return;
    setAdminQueueLoading(true);
    setAdminQueueError("");
    try {
      const result = await requestQuestionBankAdmin<AdminQueueResponse>(adminSession.access_token, {
        action: "queue"
      });
      setAdminBatches(result.batches || []);
      setAdminRows(result.rows || []);
      setAdminSelectedRowId(current => current && (result.rows || []).some(row => row.id === current) ? current : (result.rows || [])[0]?.id || null);
    } catch (error) {
      setAdminQueueError(error instanceof Error ? error.message : "审核队列加载失败。");
    } finally {
      setAdminQueueLoading(false);
    }
  };
  useEffect(() => {
    let active = true;
    const restoreAdminSession = async () => {
      try {
        const raw = window.sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
        if (!raw) {
          if (active) setAdminAuthReady(true);
          return;
        }
        const parsed = JSON.parse(raw) as AdminSession;
        if (!parsed.access_token || parsed.expires_at <= Date.now()) {
          window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
          if (active) setAdminAuthReady(true);
          return;
        }
        const identity = await requestQuestionBankAdmin<{
          role?: "owner" | "admin";
        }>(parsed.access_token, {
          action: "whoami"
        });
        parsed.user.role = identity.role || "admin";
        if (active) setAdminSession(parsed);
      } catch {
        window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
      } finally {
        if (active) setAdminAuthReady(true);
      }
    };
    void restoreAdminSession();
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (page === "admin" && adminSession) void refreshAdminQueue();
  }, [page, adminSession]);
  const handleAdminSignup = async () => {
    setAdminSignupBusy(true);
    setAdminLoginError("");
    setAdminSignupMessage("");
    try {
      if (adminEmail.trim().toLowerCase() !== "zzy2983134418@outlook.com") {
        throw new Error("此邮箱未获授权创建 WriteWise 管理员账号。");
      }
      if (adminPassword.length < 8) throw new Error("管理员密码至少需要 8 位。");
      if (adminPassword !== adminPasswordConfirm) throw new Error("两次输入的密码不一致。");
      const response = await fetch(SUPABASE_URL + "/auth/v1/signup?redirect_to=" + encodeURIComponent(window.location.href), {
        method: "POST",
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: "zzy2983134418@outlook.com",
          password: adminPassword
        })
      });
      const auth = await response.json().catch(() => null);
      if (!response.ok || auth?.msg || auth?.error) {
        throw new Error(auth?.msg || auth?.error_description || auth?.message || auth?.error || "创建账号失败。如果该邮箱已有账号，请返回登录。");
      }
      setAdminPassword("");
      setAdminPasswordConfirm("");
      if (auth?.access_token) {
        const candidate: AdminSession = {
          access_token: auth.access_token,
          expires_at: Date.now() + Number(auth.expires_in || 3600) * 1000,
          user: {
            id: auth.user?.id || "",
            email: auth.user?.email || "zzy2983134418@outlook.com"
          }
        };
        try {
          const identity = await requestQuestionBankAdmin<{
            role?: "owner" | "admin";
          }>(candidate.access_token, {
            action: "whoami"
          });
          candidate.user.role = identity.role || "admin";
          window.sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(candidate));
          setAdminSession(candidate);
          setAdminSignupMessage("");
          return;
        } catch (error) {
          const message = error instanceof Error ? error.message : "";
          if (message.toLowerCase().includes("verify your email")) {
            setAdminSignupMessage("账号已创建。请先打开邮箱中的验证邮件，完成邮箱验证后再回来登录。");
            setAdminCreateMode(false);
            return;
          }
          throw error;
        }
      }
      setAdminSignupMessage("管理员账号创建请求已提交。请检查 zzy2983134418@outlook.com 的收件箱，点击 Supabase 发来的验证邮件，然后返回此页面登录。");
      setAdminCreateMode(false);
    } catch (error) {
      setAdminLoginError(error instanceof Error ? error.message : "创建管理员账号失败，请稍后重试。");
    } finally {
      setAdminSignupBusy(false);
    }
  };
  const handleAdminLogin = async () => {
    setAdminLoginBusy(true);
    setAdminLoginError("");
    try {
      const response = await fetch(SUPABASE_URL + "/auth/v1/token?grant_type=password", {
        method: "POST",
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: adminEmail.trim(),
          password: adminPassword
        })
      });
      const auth = await response.json().catch(() => null);
      if (!response.ok || !auth?.access_token) {
        throw new Error(auth?.msg || auth?.error_description || auth?.message || "邮箱或密码不正确。");
      }
      const candidate: AdminSession = {
        access_token: auth.access_token,
        expires_at: Date.now() + Number(auth.expires_in || 3600) * 1000,
        user: {
          id: auth.user?.id || "",
          email: auth.user?.email || adminEmail.trim()
        }
      };
      try {
        const identity = await requestQuestionBankAdmin<{
          role?: "owner" | "admin";
        }>(candidate.access_token, {
          action: "whoami"
        });
        candidate.user.role = identity.role || "admin";
      } catch (error) {
        const message = error instanceof Error ? error.message : "";
        if (message.toLowerCase().includes("administrator access has not been granted")) {
          throw new Error("该账号尚未加入 WriteWise 管理员白名单。请先由项目所有者授权管理员邮箱。");
        }
        throw error;
      }
      window.sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(candidate));
      setAdminSession(candidate);
      setAdminPassword("");
      setAdminLoginError("");
    } catch (error) {
      setAdminLoginError(error instanceof Error ? error.message : "管理员登录失败，请稍后重试。");
    } finally {
      setAdminLoginBusy(false);
    }
  };
  const handleAdminLogout = async () => {
    if (adminSession) {
      try {
        await fetch(SUPABASE_URL + "/auth/v1/logout", {
          method: "POST",
          headers: {
            apikey: SUPABASE_PUBLISHABLE_KEY,
            Authorization: "Bearer " + adminSession.access_token
          }
        });
      } catch {}
    }
    window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    setAdminSession(null);
    setAdminRows([]);
    setAdminBatches([]);
    setAdminSelectedRowId(null);
    setAdminPassword("");
    setAdminLoginError("");
    setPage("dashboard");
  };
  useEffect(() => {
    const existing = document.querySelector<HTMLLinkElement>('link[data-writewise-cjk-font="true"]');
    if (existing) return;
    const fontLink = document.createElement("link");
    fontLink.rel = "stylesheet";
    fontLink.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700&display=swap";
    fontLink.dataset.writewiseCjkFont = "true";
    document.head.appendChild(fontLink);
    return () => fontLink.remove();
  }, []);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("writewise-guest-essays");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedEssays(parsed);
      }
    } catch {
      setToast("暂时无法读取本地作文记录，请检查浏览器存储设置。");
    }
  }, []);
  useEffect(() => {
    let active = true;
    const loadCatalog = async () => {
      setCatalogLoading(true);
      setCatalogError("");
      try {
        const [books, categories, links, questions, essays, templates, vocabTopics, vocabEntries, frameworks, extra] = await Promise.all([fetchPublicRows<CambridgeBook>("cambridge_books", "select=id,volume_no,edition_type,title,publication_year&is_published=eq.true&order=volume_no.asc,edition_type.asc"), fetchPublicRows<QuestionCategory>("question_categories", "select=id,slug,category_group,exam_type,task_type,parent_slug,name_en,name_zh,description_zh,sort_order&is_active=eq.true&order=sort_order.asc"), fetchPublicRows<CategoryLink>("question_category_links", "select=question_id,category_id,is_primary&limit=2000"), fetchPublicRows<CatalogQuestion>("questions", "select=id,exam_type,task_type,topic,question_type,title,prompt,instructions,difficulty,suggested_minutes,minimum_words,source_name,source_url,rights_status,source_kind,verification_status,source_edition,book_id,test_number,question_number,source_page&is_published=eq.true&order=created_at.desc,id.asc&limit=1000"), fetchPublicRows<CatalogModelEssay>("model_essays", "select=id,question_id,exam_type,task_type,title,essay_text,target_band,chinese_translation,introduction_analysis_zh,paragraph_analysis,grammar_notes_zh,score_rationale_zh&is_published=eq.true&quality_status=eq.reviewed&order=target_band.asc&limit=1000"), fetchPublicRows<WritingTemplate>("writing_templates", "select=id,slug,exam_type,task_type,category_id,section_type,target_band,title,template_text,translation_zh,usage_notes_zh,example_text&is_published=eq.true&review_status=eq.reviewed&order=sort_order.asc&limit=500"), fetchPublicRows<VocabularyTopic>("vocabulary_topics", "select=id,slug,name_en,name_zh,description_zh,sort_order&is_published=eq.true&order=sort_order.asc"), fetchPublicRows<VocabularyEntry>("vocabulary_entries", "select=id,topic_id,entry_type,term,meaning_zh,subtopic,part_of_speech,ipa,definition_en,usage_notes_zh,example_sentence,example_translation_zh,synonyms,collocations,target_band,sort_order&is_published=eq.true&review_status=eq.reviewed&order=sort_order.asc&limit=1000"), fetchPublicRows<EssayFramework>("essay_frameworks", "select=id,slug,exam_type,task_type,category_id,target_band,title,overview_zh,sections,language_notes,example_prompt,sort_order&is_published=eq.true&review_status=eq.reviewed&order=sort_order.asc&limit=500"),import("../../catalog.json?raw").then(m=>JSON.parse(m.default) as Supplement[]).catch(()=>{setToast("部分题目下载失败，请刷新重试");return [] as Supplement[]})]);
        if (!active) return;
        setCatalogBooks(books);
        setCatalogCategories(categories);
        const {result,samples}=expandBank(questions,essays,links,categories,extra);
        setCatalogLinks(links);
        setCatalogQuestions([...result].sort(orderQuestions));
        setCatalogEssays(samples);
        setWritingTemplates(templates);
        setVocabularyTopics(vocabTopics);
        setVocabularyEntries(vocabEntries);
        setEssayFrameworks(frameworks);
      } catch (error) {
        if (active) setCatalogError(error instanceof Error ? error.message : "题库加载失败，请稍后重试。");
      } finally {
        if (active) setCatalogLoading(false);
      }
    };
    void loadCatalog();
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("writewise-vocabulary-progress");
      if (raw) {
        const saved = JSON.parse(raw);
        if (Array.isArray(saved.saved)) setVocabSavedIds(saved.saved);
        if (Array.isArray(saved.mastered)) setVocabMasteredIds(saved.mastered);
        if (Array.isArray(saved.wrong)) setVocabWrongIds(saved.wrong);
      }
    } catch {}
    setVocabProgressLoaded(true);
  }, []);
  useEffect(() => {
    if (!vocabProgressLoaded) return;
    try {
      window.localStorage.setItem("writewise-vocabulary-progress", JSON.stringify({
        saved: vocabSavedIds,
        mastered: vocabMasteredIds,
        wrong: vocabWrongIds
      }));
    } catch {}
  }, [vocabSavedIds, vocabMasteredIds, vocabWrongIds, vocabProgressLoaded]);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSeconds(v => {
      if (v <= 1) {
        window.clearInterval(timer);
        setRunning(false);
        return 0;
      }
      return v - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(t);
  }, [toast]);
  const words = useMemo(() => essay.trim() ? essay.trim().split(/\s+/).length : 0, [essay]);
  const time = String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  const bookVolumeNumbers = Array.from(new Set(catalogBooks.map(book => book.volume_no))).sort((a, b) => a - b);
  
  const [figuresOnly, setFiguresOnly] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteQuestionIds, setFavoriteQuestionIds] = useState<Set<string>>(() => {
    try {
      const ids: unknown = JSON.parse(window.localStorage.getItem("writewise-question-favorites") || "[]");
      return new Set(Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : []);
    } catch {
      return new Set();
    }
  });
  const renderQuestionFavorite = (questionId: string) => {
    const saved = favoriteQuestionIds.has(questionId);
    return <button type="button" aria-label="收藏题目" aria-pressed={saved}
      className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-blue-500"
      onClick={() => {
        const next = new Set(favoriteQuestionIds);
        if (saved) next.delete(questionId);
        else next.add(questionId);
        try {
          window.localStorage.setItem("writewise-question-favorites", JSON.stringify([...next]));
          setFavoriteQuestionIds(next);
        } catch {
          setToast("当前浏览器无法保存题目收藏。");
        }
      }}>{saved ? "★ 已收藏" : "☆ 收藏"}</button>;
  };
  const [readingOnly,setReadingOnly]=useState(false);
  const bilingualIds=useMemo(()=>new Set(catalogEssays.filter(e=>e.parallel||e.chinese_translation?.trim()).map(e=>e.question_id)),[catalogEssays]);
  const resetSelection=()=>{setTestFilter("全部");setFilterExam("全部");setFilterTask("全部");setSelectedCategorySlug("全部");setFiguresOnly(false);setSelectedBookVolume("全部");setSearch("");setReadingOnly(false);setFavoritesOnly(false)};
  const filteredCatalogQuestions = useMemo(() => catalogQuestions.filter(q => {
    const volume = catalogBooks.find(book => book.id === q.book_id)?.volume_no;
    if(page==="library"&&testFilter!=="全部"&&testOf(q)!==testFilter)return false;
    const linkedSlugs = catalogLinks.filter(link => link.question_id === q.id).map(link => catalogCategories.find(category => category.id === link.category_id)?.slug).filter(Boolean);
    const matchesBank = page === "library" ? q.source_kind === "cambridge" : page === "writewiseBank" ? q.source_kind === "writewise_original" : page === "otherBank" ? q.source_kind === "official_sample" || q.source_kind === "user_contributed" : true;
    const matchesBook = page !== "library" || selectedBookVolume === "全部" || String(volume) === selectedBookVolume;
    const matchesExam = filterExam === "全部" || q.exam_type === filterExam;
    const matchesTask = filterTask === "全部" || q.task_type === filterTask;
    const matchesCategory = selectedCategorySlug === "全部" || selectedCategorySlug==="en:"+englishType(q) || linkedSlugs.includes(selectedCategorySlug);
    if (page === "library" && figuresOnly && !q.plotKind && !figureFor(q)) return false;
    const haystack = [...names(q),volume?"剑"+volume:"",volume?"剑 "+volume:"",q.primaryType,q.secondaryType,q.components,figureFor(q)?.title, q.title, q.prompt, q.topic || "", q.question_type || "", q.source_name || ""].join(" ").toLowerCase();
    return (!readingOnly || bilingualIds.has(q.id)) && (!favoritesOnly || favoriteQuestionIds.has(q.id)) && matchesBank && matchesBook && matchesExam && matchesTask && matchesCategory && haystack.includes(search.trim().toLowerCase());
  }), [testFilter,readingOnly,bilingualIds,page, catalogQuestions, catalogBooks, catalogLinks, catalogCategories, selectedBookVolume, filterExam, filterTask, selectedCategorySlug, search, figuresOnly, favoritesOnly, favoriteQuestionIds]);
  const introCategories = catalogCategories.filter(category => category.task_type === introTask && (category.exam_type === introExam || category.exam_type === "Both") && category.slug !== "gt_letter");
  const letterStyles = catalogCategories.filter(category => category.category_group === "general_letter_style");
  const letterPurposes = catalogCategories.filter(category => category.category_group === "general_letter_purpose");
  const currentIntroCategory = introTask === "Task 1" && introExam === "General Training" ? letterStyles.find(category => category.slug === introLetterStyleSlug) || letterStyles[0] : introCategories.find(category => category.slug === introCategorySlug) || introCategories[0];
const introQuestions=catalogQuestions.filter(q=>q.exam_type===introExam&&q.task_type===introTask)
const writingRows=catalogQuestions.filter(q=>q.exam_type===exam&&q.task_type===task)
const pickedPaper=writingRows.find(q=>q.id===wp.id)
const pickProps={books:bookVolumeNumbers,loading:catalogLoading,failed:catalogError,links:catalogLinks,cats:catalogCategories}
  const introQuestion = introQuestions.find(question => question.id === ip.id);
const introKey=introQuestion?.id||("free:"+introExam+introTask+currentIntroCategory?.slug+(introExam==="General Training"&&introTask==="Task 1"?introLetterPurposeSlug:""))
const typedPrompt=introDrafts["prompt:"+introKey]||""
const introPrompt=(introQuestion&&paperText(introQuestion))||typedPrompt
const manual=pickedPaper?introDrafts["prompt:"+pickedPaper.id]||"":""
  const introDraft = introDrafts[introKey] ?? (introKey==="free:AcademicTask 2task2_opinion"?introDrafts.free||"":"");
  const setIntroDraft = (value: string,key=introKey) => {
    const next = {
      ...introDrafts,
      [key]: value
    };
    setIntroDrafts(next);
    try {
      window.localStorage.setItem("writewise-intro-by-question", JSON.stringify(next));
}catch{setToast("本机存储不足，草稿未保存。")}
  };
  const introExamples = introQuestion ? catalogEssays.filter(item => item.question_id === introQuestion.id).sort((a, b) => Number(a.target_band) - Number(b.target_band)) : [];
  const currentIntroTemplate = writingTemplates.find(template => template.task_type === introTask && (template.exam_type === introExam || template.exam_type === "Both") && template.category_id === currentIntroCategory?.id && template.section_type === "introduction");
  const currentOverviewTemplate = introTask==="Task 1"&&introExam==="Academic"&&writingTemplates.find(template => template.task_type === "Task 1" && template.exam_type === "Academic" && template.category_id === currentIntroCategory?.id && template.section_type === "overview");
  const selectedTask2Category = catalogCategories.find(category => category.slug === templateTask2CategorySlug);
  const selectedTask2Framework = essayFrameworks.find(framework => framework.category_id === selectedTask2Category?.id && Number(framework.target_band) === Number(templateBand));
  const task1TemplateCategories = catalogCategories.filter(category => templateExam === "Academic" ? category.category_group === "academic_task1" : category.category_group === "general_letter_style");
  const selectedTask1Category = task1TemplateCategories.find(category => category.slug === templateTask1CategorySlug) || task1TemplateCategories[0];
  const selectedTask1Framework = essayFrameworks.find(framework => framework.task_type === "Task 1" && framework.category_id === selectedTask1Category?.id && Number(framework.target_band) === Number(templateBand));
  const selectedTask1Example = catalogQuestions.find(question => question.title === selectedTask1Framework?.title && question.exam_type === "Academic" && question.task_type === "Task 1" && question.source_kind === "writewise_original");
  const selectedTask1Templates = writingTemplates.filter(template => template.category_id === selectedTask1Category?.id && template.task_type === "Task 1" && (template.exam_type === templateExam || template.exam_type === "Both"));
  const selectedVocabTopic = vocabularyTopics.find(topic => topic.slug === vocabTopicSlug);
  const filteredVocabularyEntries = useMemo(() => vocabularyEntries.filter(entry => {
    const topicMatch = vocabTopicSlug === "全部" || entry.topic_id === selectedVocabTopic?.id;
    const typeMatch = vocabEntryFilter === "全部" || entry.entry_type === vocabEntryFilter;
    const searchMatch = !vocabSearch.trim() || [entry.term, entry.meaning_zh, entry.subtopic || "", entry.definition_en || ""].join(" ").toLowerCase().includes(vocabSearch.toLowerCase());
    return topicMatch && typeMatch && searchMatch;
  }), [vocabularyEntries, vocabTopicSlug, selectedVocabTopic, vocabEntryFilter, vocabSearch]);
  const copyStudyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value.replace(slotPattern,'________'));
      setToast("已复制到剪贴板。");
    } catch {
      setToast("当前浏览器不允许自动复制，请手动选择文字复制。");
    }
  };
  const toggleSavedVocabulary = (id: string) => setVocabSavedIds(old => old.includes(id) ? old.filter(item => item !== id) : [...old, id]);
  function remember(key:string,data:unknown){try{localStorage.setItem(key,JSON.stringify(data))}catch{setToast("存储空间不足，请勿关闭页面。")}}
  const showBook=(name:string)=>{setBook(name);setBookSearch("");topOfStudio();setVocabTab("myWords")}
  const chosen=(entry:VocabularyEntry,name:string)=>name==="我的收藏"?vocabSavedIds.includes(entry.id):name==="我的错词"?vocabWrongIds.includes(entry.id):name==="手选词单"?picked.includes(entry.id):name==="查词记录"?(entry.topic_id==="dict"||recent.includes(norm(entry.term))||Object.values(cache).some(x=>norm(x.term)===norm(entry.term))):name.startsWith("写作进阶")?entry.subtopic===name:true
  const matchesBook=(e:VocabularyEntry)=>!bookSearch.trim()||[e.term,e.meaning_zh,e.subtopic||""].some(s=>norm(s).includes(norm(bookSearch)))
  const pool=vocabularyEntries.filter(e=>chosen(e,source)&&(origin!=="book"||matchesBook(e))&&(!topics.length||topics.includes(e.topic_id))&&(kind==="全部"||e.entry_type===kind)&&(!filterWords||[e.term,e.meaning_zh,e.subtopic,e.definition_en].some(s=>s?.toLowerCase().includes(filterWords.toLowerCase()))))
  const count=amount===""?pool.length:Number(amount)
  const validCount=count>=1&&Number.isInteger(count)&&count<=pool.length
  function setup(name="全部词汇",topic=false,spell=false,ids:string[]=[],fromBook=false){
    setDraw(shuffle(vocabularyEntries.map(e=>e.id)))
    setOrigin(fromBook?"book":topic?"topic":"gallery");setStage("setup");topOfStudio()
    setSource(name);setTopics(topic&&selectedVocabTopic?[selectedVocabTopic.id]:ids)
    setKind(topic?vocabEntryFilter:"全部");setFilterWords(topic?vocabSearch.trim():"")
    setRound([]);setAmount("");setVocabTab("practice");setPage("vocabularyStudio")
    if(spell)setPracticeMode("看中文拼英文")
  }
  function beginWords(items:VocabularyEntry[],size=items.length){
    topOfStudio()
    setRound(shuffle(items).slice(0,size));setMistakes([]);setIndex(0);setGrade(null);setAnswer("")
  }
  const current=round[index]
  const advanceWord=()=>{
    setIndex(i=>i+1)
    setGrade(null)
    setAnswer("")
  }
  const nextWordButton=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    if(page==="vocabularyStudio"&&vocabTab==="practice"&&current&&grade!==null) nextWordButton.current?.focus()
  },[page,vocabTab,current,grade])
  const choices=useMemo(()=>{
    if(!current)return []
    const used=new Set([norm(current.term),norm(current.meaning_zh)])
    const options=[current]
    const others=shuffle(vocabularyEntries).sort((a,b)=>Number(b.entry_type===current.entry_type)-Number(a.entry_type===current.entry_type)||Number(b.topic_id===current.topic_id)-Number(a.topic_id===current.topic_id))
    for(const e of others){
      if(used.has(norm(e.term))||used.has(norm(e.meaning_zh)))continue
      options.push(e);used.add(norm(e.term));used.add(norm(e.meaning_zh))
      if(options.length===4)break
    }
    return shuffle(options)
  },[current,vocabularyEntries])
  const english=practiceMode==="看英文选中文",spell=practiceMode==="看中文拼英文"
  const labelFor=(e:VocabularyEntry)=>english?e.meaning_zh:e.term
  function submitWord(value:string,ok:boolean){
    if(grade!==null||!current||!value.trim())return
    const id=current.id
    const log=[{word:current.term,ok},...attempts].slice(0,30)
    setAttempts(log);remember("ww-attempts-27",log)
    setAnswer(value);setGrade(ok)
    setVocabWrongIds(old=>membership(old,id,!ok));setVocabMasteredIds(old=>membership(old,id,ok))
    if(!ok){
      setMistakes(old=>membership(old,id,true))
      const errors={...lastWrong,[id]:practiceMode+" · "+value}
      setLastWrong(errors);remember("ww-last-errors",errors)
    }
  }
  const q=norm(lookup)
  const localMatches=q?vocabularyEntries.filter(e=>norm(e.term).includes(q)||e.meaning_zh.includes(q)).sort((a,b)=>Number(norm(b.term)===q)-Number(norm(a.term)===q)||a.term.length-b.term.length).slice(0,12):[]
  const found=["fragile","脆弱","易碎","脆弱的","易碎的","不稳固的"].includes(q)?fragile:cache["q:"+q]||Object.values(cache).find(x=>norm(x.term)===q)
  async function searchDict(input:string,force=false){
    const value=norm(input)
    if(!value||busy)return
    topOfStudio()
    const direct=vocabularyEntries.find(e=>norm(e.term)===value||e.meaning_zh===value)
    const cached=cache["q:"+value]||Object.values(cache).find(x=>norm(x.term)===value)
    if(["fragile","脆弱","易碎","脆弱的","易碎的","不稳固的"].includes(value))recordTerm("fragile")
    else if(cached||direct)recordTerm((cached||direct)!.term)
    setDictionaryQuery(input);setLookup(value);setNotice("");setVocabTab("dictionary")
    if(["fragile","脆弱","易碎","脆弱的","易碎的","不稳固的"].includes(value)||cache["q:"+value]||Object.values(cache).some(x=>norm(x.term)===value))return
    if(!force&&vocabularyEntries.some(e=>norm(e.term)===value&&e.entry_type==="sentence"))return
    if(!/^(?:[\p{Script=Han}]{1,14}|[a-z][a-z'’-]*(?: [a-z][a-z'’-]*){0,7})$/u.test(value)||value.length>64){setNotice("支持查询单词、中文词语或简短词组。");return}
    setBusy(true)
    try{
      const response=await fetch(SUPABASE_URL+"/functions/v1/writewise-dictionary",{method:"POST",headers:{apikey:SUPABASE_PUBLISHABLE_KEY,"Content-Type":"application/json"},body:JSON.stringify({query:value,browserId:getAiBrowserId()}),signal:AbortSignal.timeout(52000)})
      const data=await response.json()
      if(!response.ok||!data.entry){setNotice(data.message||"在线查词暂不可用，请稍后再试。");return}
      const updated={...cache,["q:"+value]:data.entry}
      recordTerm(data.entry.term)
      setCache(updated);remember("ww-dict-v1",updated)
    }catch{setNotice("未能连接在线词典，请检查网络后重试。")}finally{setBusy(false)}
  }
  const selectedQuestionModelEssay = selectedCatalogQuestion ? catalogEssays.find(item => item.question_id === selectedCatalogQuestion.id && Number(item.target_band) === Number(selectedBand)) : undefined;
  const openQuestionDetail = (question: CatalogQuestion) => {
    setSelectedCatalogQuestion(question);
    const pair=catalogEssays.find(e=>e.question_id===question.id && (e.parallel||e.chinese_translation?.trim()));
    setSelectedBand(pair ? Number(pair.target_band).toFixed(1) : catalogEssays.some(item => item.question_id === question.id && Number(item.target_band) === 7.5) ? "7.5" : Number(catalogEssays.find(e=>e.question_id===question.id)?.target_band||7).toFixed(1));
    setQuestionReturnPage(page === "writewiseBank" || page === "otherBank" ? page : "library");
    setPage("questionDetail");
  };
  const questionSourceLabel = (question: CatalogQuestion) => question.adapted ? "剑桥题源 · WriteWise 改写" : question.source_kind === "cambridge" ? "Cambridge 剑桥真题" : question.source_kind === "writewise_original" ? "WriteWise 原创练习" : question.source_kind === "official_sample" ? "官方样题" : question.source_kind === "user_contributed" ? "用户提供 / 回忆题" : "其他来源";
  const verificationStatusLabel = (question: CatalogQuestion) => question.verification_status === "officially_verified" ? "官方核验" : question.verification_status === "source_checked" ? "来源已核对" : "待核验";
  const startCatalogQuestion = (question: CatalogQuestion) => {
    const promptText = question.adapted ? question.prompt : figureFor(question)?.prompt || (question.rights_status === "metadata_only" ? question.title + (question.source_kind === "official_sample" ? "（请先打开官方来源查看完整图示；本页面不复制原图。）" : "（完整题干请查看对应正版书籍或授权来源。）") : question.prompt || question.title);
    setExam(question.exam_type);
    setTask(question.task_type);
    setSelectedQuestion({
      exam: question.exam_type,
      task: question.task_type,
      topic: question.topic || "",
      type: question.question_type || "写作练习",
      title: promptText,
      level: question.difficulty === "advanced" ? "较难" : question.difficulty === "beginner" ? "基础" : "中等",
      time: question.task_type === "Task 1" ? "20 分钟" : "40 分钟"
    });
    setCurrentEssayId(null);
    let prior="";
    if(question.adapted)try{prior=localStorage.getItem("ww-v21-"+question.id)||""}catch{}
    setEssay(prior);
    setLastSavedAt(null);
    setSaveError("");
    setSeconds(question.task_type === "Task 1" ? 1200 : 2400);
    setRunning(false);
    setPage("writing");
  };
  const openCategoryInLibrary = (category: QuestionCategory) => {
    resetSelection();
    setExam(category.exam_type === "Both" ? "Academic" : category.exam_type);
    setTask(category.task_type);
    setFilterExam(category.exam_type === "Both" ? "全部" : category.exam_type);
    setFilterTask(category.task_type);
    setSelectedCategorySlug(category.slug);
    setSelectedBookVolume("全部");
    setSearch("");
    const hasCambridgeQuestion = catalogQuestions.some(q => q.source_kind === "cambridge" && q.task_type === category.task_type && catalogLinks.some(link => link.question_id === q.id && link.category_id === category.id));
    const hasOriginalQuestion = catalogQuestions.some(q => q.source_kind === "writewise_original" && q.task_type === category.task_type && catalogLinks.some(link => link.question_id === q.id && link.category_id === category.id));
    setPage(hasCambridgeQuestion ? "library" : hasOriginalQuestion ? "writewiseBank" : "library");
  };
  const startIntroForCategory = (category: QuestionCategory) => {
setIp(emptyPick("free"));
    setIntroExam(category.exam_type === "Both" ? "Academic" : category.exam_type);
    setIntroTask(category.task_type);
    if (category.category_group === "general_letter_style") setIntroLetterStyleSlug(category.slug);else if (category.category_group === "general_letter_purpose") setIntroLetterPurposeSlug(category.slug);else setIntroCategorySlug(category.slug);
    setPage("introLab");
  };
  const startIntroForQuestion = (question: CatalogQuestion) => {
setIp(pickFor(question));
    const link = catalogLinks.find(item => item.question_id === question.id && item.is_primary) || catalogLinks.find(item => item.question_id === question.id);
    const drawnSlug=redrawCategory(question);
    const category = catalogCategories.find(item => drawnSlug ? item.slug===drawnSlug : item.id === link?.category_id);
    setIntroExam(question.exam_type);
    setIntroTask(question.task_type);
    if (category?.category_group === "general_letter_style") setIntroLetterStyleSlug(category.slug);else if (category?.category_group === "general_letter_purpose") setIntroLetterPurposeSlug(category.slug);else if (category) setIntroCategorySlug(category.slug);
for(const c of catalogCategories.filter(c=>catalogLinks.some(x=>x.question_id===question.id&&x.category_id===c.id))){
 if(c.category_group==="general_letter_style")setIntroLetterStyleSlug(c.slug)
 if(c.category_group==="general_letter_purpose")setIntroLetterPurposeSlug(c.slug)
}
    setPage("introLab");
  };
























  const saveEssay = async (silent = false, status: "draft" | "submitted" = "draft"): Promise<string | false> => {
    if (!essay.trim()) {
      if (!silent) setToast("请先写一些内容，再保存作文。");
      return false;
    }
    setSavingEssay(true);
    setSaveError("");
    try {
      const now = new Date().toISOString();
      const id = currentEssayId || (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : "essay-" + Date.now());
      const existing = savedEssays.find(item => item.id === id);
      const saved: SavedEssay = {
        id,
        exam_type: exam,
        task_type: task,
        mode,
        title: exam + " " + task + " · " + (selectedQuestion.type || "写作练习"),
        prompt_snapshot: selectedQuestion.title,
        content: essay,
        word_count: words,
        time_spent_seconds: Math.max(0, (task === "Task 1" ? 1200 : 2400) - seconds),
        status,
        submitted_at: status === "submitted" ? now : null,
        created_at: existing?.created_at || now,
        updated_at: now
      };
      const next = [saved, ...savedEssays.filter(item => item.id !== id)].sort((a, b) => b.updated_at.localeCompare(a.updated_at));
      window.localStorage.setItem("writewise-guest-essays", JSON.stringify(next));
      setSavedEssays(next);
      setCurrentEssayId(id);
      setLastSavedAt(now);
      if (!silent) setToast(status === "submitted" ? "作文已保存在这台设备上。" : "草稿已保存在这台设备上。");
      return id;
    } catch {
      setSaveError("本地保存失败，请检查浏览器存储空间。");
      if (!silent) setToast("保存失败，请检查浏览器存储空间。");
      return false;
    } finally {
      setSavingEssay(false);
    }
  };
  saveRef.current = saveEssay;
  useEffect(() => {
    if (page !== "writing" || !essay.trim() || gradingLock.current) return;
    const timer = window.setTimeout(() => {
      if (!gradingLock.current) void saveRef.current?.(true);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [essay, page, exam, task, mode, selectedQuestion.title]);




const begin=(q:typeof questions[number])=>{





      setSelectedQuestion(q);
      setExam(q.exam as Exam);
      setTask(q.task as Task);




    setCurrentEssayId(null);
    setEssay("");
    setLastSavedAt(null);
    setSaveError("");
    const t = q ? q.task : task;
    setSeconds(t === "Task 1" ? 1200 : 2400);
    setRunning(false);
    setPage("writing");
  };
  const submit = async () => {
    if (gradingLock.current) return;
    gradingLock.current = true;
    setGrading(true);
    setGradingError("");
    setRunning(false);
    try {
      const essayId = await saveEssay(true, "submitted");
      if (!essayId) throw new Error("作文保存失败，请检查浏览器存储空间。");
      const browserId = getAiBrowserId();
      const snapshot = JSON.stringify([essayId, task, selectedQuestion.title, essay]);
      if (gradingRequest.current?.snapshot !== snapshot) gradingRequest.current = {
        snapshot,
        id: crypto.randomUUID()
      };
      const response = await fetch(SUPABASE_URL + "/functions/v1/writewise-ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_PUBLISHABLE_KEY
        },
        body: JSON.stringify({
          browserId,
          requestId: gradingRequest.current.id,
          task: task === "Task 1" ? "task1" : "task2",
          prompt: selectedQuestion.title,
          essay
        }),
        signal: AbortSignal.timeout(65000)
      });
      const result = await response.json();
      if (!response.ok || !result.report) {
        if (response.status !== 409) gradingRequest.current = null;
        throw new Error(result.message || "AI 批改暂时不可用，作文已保存在本机。");
      }
      gradingRequest.current = null;
      const report: GradingReport = {
        ...result.report,
        assessedAt: new Date().toISOString()
      };
      const nextReports = {
        ...savedReports,
        [essayId]: report
      };
      setSavedReports(nextReports);
      setActiveReport(report);
      setPage("report");
      try {
        window.localStorage.setItem("writewise-ai-reports", JSON.stringify(nextReports));
      } catch {
        setToast("本机空间不足，报告可在本次会话查看。");
      }
    } catch (error) {
      const message = error instanceof Error && /[\u4e00-\u9fff]/.test(error.message) ? error.message : "AI 批改连接超时或暂时不可用，作文已保存在本机。";
      setGradingError(message);
      setToast(message);
    } finally {
      gradingLock.current = false;
      setGrading(false);
    }
  };
  const openSavedEssay = (item: SavedEssay) => {
    setGradingError("");
    setCurrentEssayId(item.id);
    setEssay(item.content || "");
    setExam(item.exam_type);
    setTask(item.task_type);
    setMode(item.mode);
    setSelectedQuestion({
      exam: item.exam_type,
      task: item.task_type,
      topic: "",
      type: item.title?.split(" · ").slice(1).join(" · ") || "已保存作文",
      title: item.prompt_snapshot || item.title || "我的写作练习",
      level: "",
      time: item.task_type === "Task 1" ? "20 分钟" : "40 分钟"
    });
    setLastSavedAt(item.updated_at);
    setSaveError("");
    setRunning(false);
    setSeconds(item.task_type === "Task 1" ? 1200 : 2400);
    setPage("writing");
  };
  // IMPORTANT: these page views are render helpers, not nested React component types.
  // Invoke them directly in the root JSX (e.g. Writing()) because their declarations
  // live inside WriteWiseInteractiveMVP. Rendering <Writing /> creates a new component
  // identity on every parent render and remounts the editor after each keystroke.
  const Sidebar = () => <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white px-4 py-6 lg:flex lg:flex-col">
    <button onClick={() => setPage("dashboard")} className="mb-9 flex items-center gap-3 px-2 text-left"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">W</span><span><b className="block text-lg tracking-tight text-slate-900">WriteWise</b><small className="text-[10px] tracking-[0.16em] text-slate-400">IELTS WRITING</small></span></button>
    <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">学习空间</div>
    <nav className="space-y-1">{nav.slice(0, 8).map(n => <button key={n.id} onClick={() => {resetSelection();setPage(n.id)}} className={"flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium " + (page === n.id ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50")}><span className="w-5 text-center">{n.icon}</span>{n.label}</button>)}</nav>
    <div className="mb-3 mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">个人积累</div>
    <nav className="space-y-1">{nav.slice(8).map(n => <button key={n.id} onClick={() => {resetSelection();setPage(n.id)}} className={"flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium " + (page === n.id ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50")}><span className="w-5 text-center">{n.icon}</span>{n.label}</button>)}</nav>

  </aside>;
  const Topbar = () => {
    const currentPageLabel = nav.find(item => item.id === page)?.label ??
      ({ admin: "管理后台", writing: "在线写作", report: "AI 批改报告", questionDetail: "题目详情", settings: "设置" } as Partial<Record<Page, string>>)[page] ??
      "学习空间";
    const isMainPage = nav.some(item => item.id === page);
    return <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-8">
      <div className="flex min-h-14 items-center justify-between gap-2 lg:h-[72px]">
        <button onClick={() => setPage("dashboard")} aria-label="WriteWise 学习总览" className="flex min-h-11 items-center gap-2 rounded-lg text-sm font-bold text-slate-900 lg:hidden">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white" aria-hidden="true">W</span>WriteWise
        </button>
        <div className="hidden text-sm text-slate-400 lg:block">学习空间 <span className="mx-2">/</span><span className="text-slate-700">{currentPageLabel}</span></div>
        <div className="flex items-center gap-2 lg:gap-3">
          <button onClick={() => setPage("admin")} className="hidden rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 lg:block">管理后台</button>
          <span className="hidden lg:block"><Pill tone="green">永久免费</Pill></span>
          <span className="hidden sm:block"><Pill tone="blue">无需注册 · 本地保存</Pill></span>
          <button onClick={() => setPage("settings")} aria-label="设置" className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-sm text-slate-700">⚙</button>
        </div>
      </div>
      <nav aria-label="移动端学习导航" className="pb-2 lg:hidden">
        <label htmlFor="writewise-mobile-page" className="sr-only">切换页面</label>
        <select id="writewise-mobile-page" value={isMainPage ? page : ""} onChange={event => {

          const destination = nav.find(item => item.id === event.target.value);
          if (destination) {resetSelection();setPage(destination.id);}
          else if (event.target.value === "admin") setPage("admin");
        }} className="min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-base font-medium text-slate-800">
          {!isMainPage && <option value="" disabled>{currentPageLabel}</option>}
          <optgroup label="学习空间">{nav.slice(0, 8).map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</optgroup>
          <optgroup label="个人积累">{nav.slice(8).map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</optgroup>
          {page !== "admin" && <option value="admin">管理后台</option>}
        </select>
      </nav>
    </header>;
  };
  const gradedEssays = savedEssays.flatMap(item => {
    const report = savedReports[item.id];
    if (!report || !Number.isFinite(report.overall)) return [];
    return [{
      item,
      report,
      date: report.assessedAt || item.submitted_at || item.updated_at
    }];
  }).sort((a, b) => b.date.localeCompare(a.date));
  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - (weekStart.getDay() + 6) % 7);
  const weekEssays = savedEssays.filter(item => item.status === "submitted" && item.submitted_at && new Date(item.submitted_at) >= weekStart);
  const weekMinutes = Math.floor(weekEssays.reduce((sum, item) => sum + (item.time_spent_seconds || 0), 0) / 60);
  const openReportForEssay = (item: SavedEssay) => {
    const report = savedReports[item.id];
    if (!report) return;
    openSavedEssay(item);
    setActiveReport(report);
    setPage("report");
  };
  const ReviewHistory = ({
    compact = false
  }: {
    compact?: boolean;
  }) => {
    const reviews = compact ? gradedEssays.slice(0, 6) : gradedEssays;
    return <Card className="mt-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">{compact ? "最近批改" : "批改记录"}</h2>
        {compact && reviews.length > 0 && <Button variant="secondary" onClick={() => setPage("progress")}>查看成绩分析</Button>}
      </div>
      {reviews.length ? <div className="mt-2 divide-y divide-slate-100">{reviews.map(({
          item,
          report,
          date
        }) => <button key={item.id} onClick={() => openReportForEssay(item)} className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-3 text-left hover:bg-slate-50">
          <span><b className="block text-sm">{item.title || item.task_type}</b><span className="text-xs text-slate-500">{item.task_type} · {new Date(date).toLocaleDateString()}</span></span>
          <span className="whitespace-nowrap text-sm font-semibold text-blue-700">Band {report.overall.toFixed(1)}</span>
        </button>)}</div> : <p className="mt-3 text-sm text-slate-500">完成一次 AI 批改后，这里会显示练习估分。</p>}
    </Card>;
  };
  const Plan = (home=false) => <Study key={home?"summary":"plan"} home={home} goal={targetBand} exam={exam}
   reports={gradedEssays.slice(0,5).map(x=>x.report)} attempts={attempts} saveGoal={setTargetBand}
   wrong={vocabWrongIds.map(id=>vocabularyEntries.find(e=>e.id===id)?.term||"").filter(Boolean)}
   ask={async data=>{
    const response=await fetch(SUPABASE_URL+"/functions/v1/writewise-plan",{method:"POST",headers:{apikey:SUPABASE_PUBLISHABLE_KEY,"Content-Type":"application/json"},body:JSON.stringify({...data,browserId:getAiBrowserId()}),signal:AbortSignal.timeout(52000)})
    const result=await response.json()
    if(!response.ok)throw Error(result.message?"提示 · "+result.message:"")
    return result.phases
   }}
   go={(to,type)=>{
    const ex=type==="A"?"Academic":"General Training"
    if(to==="plan")setPage("plan")
    else if(to==="wrong"){setPage("vocabularyStudio");showBook("我的错词")}
    else if(to==="words"||to==="retry"){const retry=to==="retry"&&vocabWrongIds.length>0;setup(retry?"我的错词":"全部词汇");setAmount(String(Math.min(5,retry?vocabWrongIds.length:vocabularyEntries.length)||5))}
    else if(to==="one"||to==="two"){setWp(emptyPick());setTask(to==="one"?"Task 1":"Task 2");setExam(ex);setMode("exam");setPage("practice")}
    else if(to.startsWith("intro")){setIp(emptyPick("free"));setIntroExam(ex);setIntroTask(to==="intro1"?"Task 1":"Task 2");setPage("introLab")}
    else if(to==="review")setPage(savedEssays.length?"myEssays":"library")
    else{setExam(ex);setPage(to==="small"?"task1Learning":"task2Learning")}
    window.scrollTo(0,0)
   }}/>
  const Dashboard = () => <div className="wwOverview">
    <Heading title="学习总览" subtitle="查看本周进度，继续上次练习。记录保存在本机。" action={<Button onClick={() => setPage("practice")}>＋ 开始新练习</Button>} />
    {Plan(true)}
    <div className="wwMetrics">{[["最近估分",gradedEssays[0]?.report.overall.toFixed(1)??"—"],["累计作文",savedEssays.length],["本周提交",weekEssays.length],["本周练习",weekMinutes+" 分钟"]].map(([label,value])=><div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div>
    <div className="wwQuick"><strong>选一道题</strong>{(["library","writewiseBank","otherBank"] as const).map((id,i)=><button key={id} onClick={()=>{resetSelection();setPage(id)}}>{["剑桥题库","原创练习","其他来源"][i]} ↗</button>)}</div>
    {vocabularyEntries.length > 0 && <Card className="mt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">写作词汇 · {vocabularyEntries.length} 条</h2>
        <Button variant="secondary" onClick={() => {
          setVocabTopicSlug("全部");
          setVocabTab("topics");
          setPage("vocabularyStudio");
        }}>浏览 {vocabularyTopics.length} 个主题 →</Button>
      </div>
      <div className="my-4 grid gap-3 sm:grid-cols-3">
        {vocabularyTopics.slice(0, 3).map(topic => {
          const sample = vocabularyEntries.find(entry => entry.topic_id === topic.id && entry.entry_type !== "word");
          return <button key={topic.id} className="rounded-xl bg-slate-50 p-4 text-left hover:bg-blue-50" onClick={() => {
            setVocabSearch("");
            setVocabEntryFilter("全部");
            setVocabTopicSlug(topic.slug);
            setVocabTab("topics");
            setPage("vocabularyStudio");
          }}>
            <span className="text-xs text-blue-700">{topic.name_zh} →</span>
            <strong className="my-1 block text-sm">{sample?.term}</strong>
            <span className="text-xs text-slate-600">{sample?.meaning_zh}</span>
          </button>;
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => gallery()}>自选背词训练</Button>
        <Button variant="secondary" onClick={() => setup("全部词汇",false,true)}>拼写训练</Button>
        <Button variant="secondary" disabled={!vocabWrongIds.length} onClick={() => setup("我的错词")}>复习错词（{vocabWrongIds.length}）</Button>
        <Button variant="secondary" disabled={!vocabSavedIds.length} onClick={() => setup("我的收藏")}>练习收藏（{vocabSavedIds.length}）</Button>
      </div>
    </Card>}
    <ReviewHistory compact />
    <Card className="mt-5">
      <div className="flex items-center justify-between"><h2 className="font-semibold">最近保存的作文</h2><Button variant="secondary" onClick={() => setPage("myEssays")}>查看全部</Button></div>
      {savedEssays.length ? <div className="divide-y divide-slate-100">{savedEssays.slice(0, 3).map(item => <button key={item.id} onClick={() => openSavedEssay(item)} className="flex w-full items-center justify-between gap-3 px-2 py-3 text-left">
          <span><b className="block text-sm">{item.title || item.task_type}</b><span className="text-xs text-slate-500">{item.word_count} 词</span></span>
          <Pill tone={item.status === "submitted" ? "green" : "blue"}>{item.status === "submitted" ? "已提交" : "草稿"}</Pill>
        </button>)}</div> : <p className="mt-3 text-sm text-slate-500">还没有保存的作文。</p>}
    </Card>
<details className="labHistory"><summary>我的 AI 练习题 · {generatedQuestions.length}</summary>
{!generatedQuestions.length&&<p>在全文计时写作生成的题目会保存在这里，最多保留最近 100 道。</p>}
{generatedQuestions.map(item=><button key={item.id} onClick={()=>{setGeneratedId(item.id);setExam(item.exam||(item.questionType==="Letter"?"General Training":"Academic"));setTask(item.task==="task1"?"Task 1":"Task 2");setPage("practice")}}><span>{item.task==="task1"?"Task 1":"Task 2"} · {item.questionType}</span>{item.title} →</button>)}</details>  </div>;
  const generationTypes = task === "Task 2" ? essayQuestionTypes : exam === "Academic" ? ["Table", "Line Graph", "Bar Chart", "Pie Chart"] : ["Letter"];
  const selectedGenerationType = generationTypes.includes(generationType) ? generationType : generationTypes[0];
  const generateQuestion = async () => {
    if (generationLock.current) return;
    generationLock.current = true;
    setGeneratingQuestion(true);
    setGenerationError("");
    try {
      const requestId = crypto.randomUUID();
      const response = await fetch(SUPABASE_URL + "/functions/v1/writewise-ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_PUBLISHABLE_KEY
        },
        body: JSON.stringify({
          action: "generate",
          browserId: getAiBrowserId(),
          requestId,
          task: task === "Task 1" ? "task1" : "task2",
          topic: generationTopic.trim(),
          difficulty: generationDifficulty,
          questionType: selectedGenerationType,
          withSample: generationSample
        }),
        signal: AbortSignal.timeout(65000)
      });
      const result = await response.json();
      if (!response.ok || !result.question) {
        setGenerationError(result.message || "AI 出题暂时不可用，请稍后再试。");
        return;
      }
const question={...result.question,exam} as GeneratedQuestion;
      const next = [question, ...generatedQuestions.filter(item => item.id !== question.id)].slice(0, 100);
setGeneratedQuestions(next);
      try {
        window.localStorage.setItem("writewise-generated-questions", JSON.stringify(next));
      } catch {
        setToast("本机存储空间不足，生成题可在本次会话使用。");
      }
setGeneratedId(question.id);
    } catch {
      setGenerationError("AI 出题连接暂时不可用，请稍后再试。");
    } finally {
      generationLock.current = false;
      setGeneratingQuestion(false);
    }
  };
  const GeneratedQuestions = () => <Card className="mb-4">
<h2 className="font-semibold">个人练习题</h2><p className="text-sm text-slate-500">已在本页生成，可从学习总览回看。</p>




    <div className="mt-3 space-y-3">
{generatedQuestions.filter(item=>item.id===generatedId).map(item => <article key={item.id} className="rounded-xl border border-slate-200 p-4">
          <div className="flex flex-wrap gap-2"><Pill tone="blue">AI 生成</Pill><Pill>{item.task === "task1" ? "Task 1" : "Task 2"}</Pill><Pill>{questionDifficultyLabels[item.difficulty]}</Pill></div>
          <h3 className="mt-2 font-semibold">{item.title}</h3>
          <p className="mt-1 text-xs text-slate-500">{item.questionType} · {item.topic}</p>
          <ExamPaper prompt={item.prompt} task={item.task === "task1" ? "Task 1" : "Task 2"} />
          <div className="mt-3"><Button onClick={() => begin({
exam:item.exam||(item.questionType==="Letter"?"General Training":"Academic"),
            task: item.task === "task1" ? "Task 1" : "Task 2",
            topic: item.topic,
            type: item.questionType,
            title: item.prompt,
            level: questionDifficultyLabels[item.difficulty],
            time: item.task === "task1" ? "20 分钟" : "40 分钟"
          })}>用这道题写作</Button></div>
          {item.sample && <details className="mt-4"><summary className="cursor-pointer text-sm font-semibold">查看 AI 参考答案</summary><p className="mt-2 whitespace-pre-wrap text-sm leading-7">{item.sample}</p></details>}
          <ModelEssayGenerator questionId={item.id} task={item.task} />
        </article>)}
    </div>
  </Card>;
  const Practice = () => <>
    <Heading title="写作练习中心" subtitle="选择考试类型、写作任务和练习模式，开始下一篇作文。" />
    <div className="grid gap-4 md:grid-cols-2">{(["Academic", "General Training"] as Exam[]).map(e => <button key={e} onClick={() => {setWp(emptyPick());setGeneratedId("");setExam(e)}} className={"rounded-2xl border p-5 text-left " + (exam === e ? "border-blue-300 bg-blue-50/70 ring-2 ring-blue-100" : "border-slate-200 bg-white hover:border-slate-300")}><div className="flex justify-between"><b className="text-lg text-slate-900">{e}</b><span className="text-blue-600">{exam === e ? "●" : "○"}</span></div><p className="mt-2 text-sm text-slate-500">{e === "Academic" ? "学术类：图表、地图、流程图与议论文。" : "培训类：书信与议论文。"}</p><div className="mt-4 flex gap-2"><Pill tone="blue">Task 1</Pill><Pill tone="blue">Task 2</Pill></div></button>)}</div>
    <div className="mt-6"><h2 className="mb-3 font-semibold text-slate-900">选择写作任务</h2><div className="grid gap-3 md:grid-cols-2">{(["Task 1", "Task 2"] as Task[]).map(t => <button key={t} onClick={() => {setWp(emptyPick());setGeneratedId("");setTask(t)}} className={"rounded-2xl border p-5 text-left " + (task === t ? "border-blue-300 bg-blue-50/60" : "border-slate-200 bg-white hover:border-slate-300")}><b className="text-lg text-slate-900">{t}</b><p className="mt-1 text-sm text-slate-500">{t === "Task 1" ? exam === "Academic" ? "图表、地图、流程图 · 建议 20 分钟 · 至少 150 词" : "书信写作 · 建议 20 分钟 · 至少 150 词" : "议论文 · 建议 40 分钟 · 至少 250 词"}</p></button>)}</div></div>
    <Card className="mt-6"><h2 className="font-semibold text-slate-900">选择练习模式</h2><div className="mt-4 grid gap-3 md:grid-cols-2">{[{
          id: "exam",
          title: "考试模式 Exam Mode",
          desc: "按建议时间完成写作，不显示实时 AI 提示。"
        }, {
          id: "practice",
          title: "自由练习 Practice Mode",
          desc: "自由安排时间，适合学习结构和尝试表达。"
        }].map(m => <button key={m.id} onClick={() => setMode(m.id as "exam" | "practice")} className={"rounded-xl border p-4 text-left " + (mode === m.id ? "border-blue-300 bg-blue-50" : "border-slate-200")}><b className="text-slate-800">{m.title}</b><p className="mt-1 text-xs leading-5 text-slate-500">{m.desc}</p></button>)}</div></Card>
<Card className="mt-5"><h2 className="font-semibold">选择写作题目</h2>
<BankPicker {...pickProps} state={wp} rows={writingRows} update={setWp} select={q=>setWp({...wp,id:q.id})}/>
{pickedPaper&&<div className="mt-4"><TitlePair q={pickedPaper}/>{paperText(pickedPaper)?<ExamPaper key={pickedPaper.id} prompt={paperText(pickedPaper)!} task={task}/>:<><a className="text-blue-700" href={pickedPaper.source_url||undefined} target="_blank" rel="noreferrer">查看题目来源 ↗</a><textarea className="labManual" value={manual} placeholder="请根据来源补充英文题干" onChange={e=>setIntroDraft(e.target.value,"prompt:"+pickedPaper.id)}/></>}
<Button disabled={!paperText(pickedPaper)&&manual.trim().length<8} onClick={()=>startCatalogQuestion(paperText(pickedPaper)?pickedPaper:{...pickedPaper,adapted:true,prompt:manual})}>进入写作编辑器 →</Button></div>}</Card>






    <Card className="mt-5">
      <h2 className="font-semibold text-slate-900">AI 生成练习题</h2>
      <p className="mt-1 text-xs text-slate-500">{exam} · {task} · 生成后自动保存在本机</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1 text-sm">题型<select className="rounded-lg border p-2" value={selectedGenerationType} onChange={e => setGenerationType(e.target.value)}>{generationTypes.map(kind => <option key={kind}>{kind}</option>)}</select></label>
<label className="grid gap-1 text-sm">主题<select className="rounded-lg border p-2" value={topicChoice} onChange={e=>{setTopicChoice(e.target.value);setGenerationTopic(e.target.value)}}>
{["Education 教育","Environment 环境","Technology 科技","Health 健康","Crime 犯罪与法律","Economy 经济","Employment 工作","Family 家庭","Government 政府政策","Globalisation 全球化","Media 媒体广告","Culture 文化艺术","Transport 交通","Cities 城市","Housing 住房","Travel 旅行","Energy 能源","Population 人口","Sports 体育","Food 饮食","Science 科学","Consumption 消费","Services 服务","Community 社区","Accommodation 住宿","Shopping 购物"].map(t=><option key={t} value={t.split(" ")[0]}>{t}</option>)}<option value="">其他 · 自定义</option></select>
{!topicChoice&&<input className="rounded-lg border p-2" placeholder="输入自定义主题" value={generationTopic} maxLength={80} onChange={e=>setGenerationTopic(e.target.value)}/>}</label>
        <label className="grid gap-1 text-sm">难度<select className="rounded-lg border p-2" value={generationDifficulty} onChange={e => setGenerationDifficulty(e.target.value)}>{Object.entries(questionDifficultyLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      </div>
      <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={generationSample} onChange={e => setGenerationSample(e.target.checked)} /> 同时生成参考答案</label>
      <div className="mt-4"><Button disabled={generatingQuestion || generationTopic.trim().length < 2} onClick={() => void generateQuestion()}>{generatingQuestion ? "正在生成…" : "生成新题目"}</Button></div>
      {generationError && <p role="alert" className="mt-2 text-sm text-rose-700">{generationError}</p>}
    </Card>{generatedId&&<div className="mt-4 scroll-mt-24" id="generatedResult">{GeneratedQuestions()}</div>}
  </>;
  const Library = () => {
    const isCambridgeBank = page === "library";
    const isWriteWiseBank = page === "writewiseBank";
    const bankRows = catalogQuestions.filter(q => isCambridgeBank ? q.source_kind === "cambridge" : isWriteWiseBank ? q.source_kind === "writewise_original" : q.source_kind === "official_sample" || q.source_kind === "user_contributed");
    const activeBankCount = bankRows.length;
    const availableIds = new Set(bankRows.filter(q=>(filterExam==="全部"||q.exam_type===filterExam)&&(filterTask==="全部"||q.task_type===filterTask)).map(q=>q.id));
    const englishTypes = [...new Set(bankRows.filter(q=>availableIds.has(q.id)).map(englishType).filter(Boolean))].sort();
    const availableTypes = new Set(catalogLinks.filter(l=>availableIds.has(l.question_id)).map(l=>l.category_id));
    const bankTitle = isCambridgeBank ? "剑桥题库" : isWriteWiseBank ? "WriteWise 原创题" : "其他来源真题";
    const bankSubtitle = isCambridgeBank ? "按册数、Test 和写作任务排列。题面与图示为教学改写，原题请参阅对应书册。" : isWriteWiseBank ? "精选原创题。个人 AI 练习题可在学习总览回看。" : "官方样题提供原题链接，另附公开练习入口。";
    const clearFilters = () => {setTestFilter("全部");
      setReadingOnly(false);
      setFiguresOnly(false);
      setFavoritesOnly(false);
      setSelectedBookVolume("全部");
      setSelectedCategorySlug("全部");
      setFilterExam("全部");
      setFilterTask("全部");
      setSearch("");
    };
    return <>
      <Heading title={bankTitle} subtitle={bankSubtitle} action={<Button variant="secondary" onClick={() => setPage("templateCenter")}>查看写作模板 →</Button>} />
      <div className="wwTabs">
        <button onClick={() => {
          clearFilters();
          setPage("library");
        }} className={"rounded-xl px-4 py-2.5 text-sm font-semibold " + (isCambridgeBank ? "bg-blue-600 text-white" : "border border-slate-200 bg-white text-slate-600")}>剑桥题库</button>
        <button onClick={() => {
          clearFilters();
          setPage("writewiseBank");
        }} className={"rounded-xl px-4 py-2.5 text-sm font-semibold " + (isWriteWiseBank ? "bg-blue-600 text-white" : "border border-slate-200 bg-white text-slate-600")}>WriteWise 原创</button>
        <button onClick={() => {
          clearFilters();
          setPage("otherBank");
        }} className={"rounded-xl px-4 py-2.5 text-sm font-semibold " + (!isCambridgeBank && !isWriteWiseBank ? "bg-blue-600 text-white" : "border border-slate-200 bg-white text-slate-600")}>其他来源</button>
      </div>

      {page==="otherBank"&&<div className="wwQuick"><b>British Council 公开练习</b>{["academic","general-training"].map((kind,i)=><a key={kind} href={"https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/"+kind+"/writing?language=en"} target="_blank" rel="noreferrer">{i?"培训类":"学术类"} ↗</a>)}</div>}
      <Card className="wwBank">
<div className="wwLine"><b>{isCambridgeBank?"选择剑桥册数":"筛选题目"}</b>{isCambridgeBank&&<button className="wwAll" aria-pressed={selectedBookVolume==="全部"} onClick={()=>{setTestFilter("全部");setSelectedBookVolume("全部")}}>全部册数</button>}<button onClick={clearFilters}>清除筛选</button></div>
{isCambridgeBank&&<div className="wwBooks">{bookVolumeNumbers.map(volume=><button key={volume} aria-pressed={selectedBookVolume===String(volume)} onClick={()=>{setTestFilter("全部");setSelectedBookVolume(selectedBookVolume===String(volume)?"全部":String(volume))}}>剑 {volume}</button>)}</div>}
<div className="wwFilters">{isCambridgeBank&&<select className="rounded-lg border border-slate-200 px-3 py-2 text-sm" aria-label="试卷" value={testFilter} onChange={e=>setTestFilter(e.target.value)}><option value="全部">全部 Test</option>{[...new Set(bankRows.filter(q=>selectedBookVolume==="全部"||String(volumeOf(q))===selectedBookVolume).map(testOf).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"en",{numeric:true})).map(t=><option key={t} value={t}>Test {t}</option>)}</select>}
          <select aria-label="考试类型" value={filterExam} onChange={e => {
            setFilterExam(e.target.value);setFiguresOnly(false);
            setSelectedCategorySlug("全部");
          }} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="全部">全部考试类型</option><option>Academic</option><option>General Training</option></select>
          <select aria-label="任务" value={filterTask} onChange={e => {
            setFilterTask(e.target.value);setFiguresOnly(false);
            setSelectedCategorySlug("全部");
          }} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="全部">全部任务</option><option>Task 1</option><option>Task 2</option></select>
          <select aria-label="题型" value={selectedCategorySlug} onChange={e => {setSelectedCategorySlug(e.target.value);setFiguresOnly(false)}} className="min-w-0 w-full truncate rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><BankTypeOptions english={englishTypes} categories={catalogCategories.filter(c=>availableTypes.has(c.id))}/></select>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索中文、英文或 Test 1" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-400" />
        </div>
<div className="wwStats"><span>共 <b>{activeBankCount}</b> 道 · 当前 <b>{filteredCatalogQuestions.length}</b> 道</span><label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={favoritesOnly} onChange={event => setFavoritesOnly(event.target.checked)} />只看收藏</label>{<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={readingOnly} onChange={e=>setReadingOnly(e.target.checked)}/>范文含译文</label>}
        {isCambridgeBank && <label className="flex items-center gap-2 text-sm text-blue-700"><input type="checkbox" checked={figuresOnly} onChange={event => {setFiguresOnly(event.target.checked);if(event.target.checked){setFilterExam("Academic");setFilterTask("Task 1");setSelectedCategorySlug("全部")}}} />只看有图题</label>}</div>
        {catalogLoading ? <div className="py-12 text-center text-sm text-slate-400">正在加载题库和学习资源…</div> : catalogError ? <div className="mt-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">题库暂时无法连接：{catalogError}</div> : filteredCatalogQuestions.length ? <div className="wwRows">{filteredCatalogQuestions.map(question => {
            const book = catalogBooks.find(item => item.id === question.book_id);
            const fig=figureFor(question);
            const kind=question.plotKind || chartKind(fig);
            const count=catalogEssays.filter(e=>e.question_id===question.id).length;
            const links = catalogLinks.filter(link => link.question_id === question.id);
            const tags = links.map(link => catalogCategories.find(category => category.id === link.category_id)).filter(Boolean) as QuestionCategory[];
            const translated=catalogEssays.filter(e=>e.question_id===question.id&&(e.parallel||e.chinese_translation?.trim())).length
            const source=book?"剑 "+book.volume_no:isWriteWiseBank?"原创":question.source_kind==="official_sample"?"官方样题":verificationStatusLabel(question)
return <article key={question.id} className="wwQuestion"><div className="wwBody">
              <div className="wwMeta"><b>{source}</b>{book&&<strong>Test {testOf(question)}</strong>}<span>{question.task_type}</span><span>{question.exam_type}</span><span>{kind||tags.find(t=>t.slug!=="gt_letter")?.name_zh||question.question_type}</span>{book&&<small>教学改写</small>}</div>
              <button className="text-left" onClick={()=>openQuestionDetail(question)}><TitlePair q={question}/></button>
<div className="wwDetails"><span>{question.task_type==="Task 1"?"20 分钟 · 150 词起":"40 分钟 · 250 词起"}</span>{count>0&&<span>{count} 篇范文</span>}{translated>0&&<em>{translated} 篇有译文</em>}            {question.source_url && <a href={question.source_url} target="_blank" rel="noreferrer" className="inline-flex text-xs font-medium text-blue-700 hover:underline">原始来源 ↗</a>}</div></div>
              <div className="wwActions">{renderQuestionFavorite(question.id)}<button onClick={()=>openQuestionDetail(question)}>{kind?"看图与范文":count?"查看范文":"题目详情"}</button><Button onClick={()=>startCatalogQuestion(question)}>开始练习</Button></div></article>;






          })}</div> : <div className="mt-5 rounded-2xl border border-dashed border-slate-200 px-5 py-12 text-center">
          <p className="font-semibold text-slate-800">{catalogQuestions.length ? "没有找到符合筛选条件的题目" : isCambridgeBank ? "剑桥册数目录已建立，题目索引尚未导入" : isWriteWiseBank ? "原创练习题库尚未发布题目" : "其他来源真题尚未导入"}</p>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-slate-500">{catalogQuestions.length ? "试试清除筛选条件，或进入题型专题学习。" : isCambridgeBank ? "目前已建立册数和题型结构，但尚未导入每一册的 Test / Task 题目记录。完整剑桥题干需要来自授权内容、合法来源或你提供的材料。" : isWriteWiseBank ? "这里将收录独立原创的 IELTS 练习题。正式发布前会检查题目指令、难度、题型和参考答案；不会把模板示例伪装成真题。" : "这里用于整理官方样题、其他公开来源和用户提供的回忆题。每条题目都会保留来源名称，并显示官方核验、来源已核对或待核验状态。"}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2"><Button onClick={() => setPage("task1Learning")}>学习小作文类型</Button><Button variant="secondary" onClick={() => setPage("task2Learning")}>学习大作文类型</Button><Button variant="secondary" onClick={() => setPage("templateCenter")}>打开模板中心</Button></div>
        </div>}

      </Card>
    </>;
  };
  const Task1Learning = () => {
    const academicTypes = catalogCategories.filter(c => c.category_group === "academic_task1");
    const letterStylesList = catalogCategories.filter(c => c.category_group === "general_letter_style");
    const letterPurposesList = catalogCategories.filter(c => c.category_group === "general_letter_purpose");
    const CategoryCard = ({
      category
    }: {
      category: QuestionCategory;
    }) => <Card className="wwType flex h-full flex-col">
      <div className="flex items-start justify-between gap-2"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{category.name_en}</p><h3 className="mt-1 text-lg font-semibold text-slate-900">{category.name_zh}</h3></div><Pill tone="blue">{catalogQuestions.filter(q=>q.source_kind==="cambridge"&&catalogLinks.some(k=>k.question_id===q.id&&k.category_id===category.id)).length} 道剑桥题</Pill></div>
      <p className="mt-3 flex-1 text-sm leading-6 text-slate-500">{category.description_zh || "按写信目的、对象和语气练习表达。"}</p>
      <div className="mt-4 flex flex-wrap gap-2"><Button variant="secondary" onClick={() => openCategoryInLibrary(category)}>按题型选题</Button><Button onClick={() => startIntroForCategory(category)}>练习开头</Button></div>
    </Card>;
    return <>
      <Heading title="Task 1 · 小作文专题" subtitle="先识别图表或书信类型，再学习 Introduction、Overview、结构和范文。" action={<Button variant="secondary" onClick={() => setPage("introLab")}>开头专项训练 →</Button>} />
      <div className="mb-5 flex gap-2"><button onClick={() => setExam("Academic")} className={"rounded-xl px-4 py-2 text-sm font-semibold " + (exam === "Academic" ? "bg-blue-600 text-white" : "border border-slate-200 bg-white text-slate-600")}>Academic 图表题</button><button onClick={() => setExam("General Training")} className={"rounded-xl px-4 py-2 text-sm font-semibold " + (exam === "General Training" ? "bg-blue-600 text-white" : "border border-slate-200 bg-white text-slate-600")}>General Training 书信题</button></div>
      {exam === "Academic" ? <><div className="mb-4"><h2 className="font-semibold text-slate-900">Academic Task 1 · 七种图表类型</h2><p className="mt-1 text-xs text-slate-500">选一个图表类型，查看对应题目或直接练习开头。</p></div><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{academicTypes.map(category => <CategoryCard key={category.id} category={category} />)}</div></> : <><div className="mb-4"><h2 className="font-semibold text-slate-900">General Training Task 1 · 书信类型</h2><p className="mt-1 text-xs text-slate-500">先判断写信对象和语气，再判断投诉、请求、道歉等具体目的。</p></div><div className="grid gap-4 md:grid-cols-3">{letterStylesList.map(category => <CategoryCard key={category.id} category={category} />)}</div><h3 className="mb-3 mt-7 font-semibold text-slate-900">按写信目的继续分类</h3><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{letterPurposesList.map(category => <button key={category.id} onClick={() => startIntroForCategory(category)} className="rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-blue-200"><b className="text-sm text-slate-800">{category.name_zh}</b><span className="mt-1 block text-xs text-slate-400">{category.name_en} · 开头专项</span></button>)}</div></>}
      <Card className="mt-6"><h2 className="font-semibold text-slate-900">写作顺序</h2><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{(exam==="Academic"?["确认时间、单位与比较对象","用自己的话介绍图表","概述主要趋势或变化","分组比较，引用关键数据"]:["明确收信人与语气","开篇交代写信目的","逐一回应三个要点","说明期待的行动并署名"]).map((item, i) => <div key={item} className="rounded-xl bg-slate-50 p-3"><span className="text-xs font-bold text-blue-600">0{i + 1}</span><p className="mt-1 text-sm font-medium text-slate-700">{item}</p></div>)}</div></Card>
    </>;
  };
  const Task2Learning = () => {
    const types = catalogCategories.filter(c => c.category_group === "task2_essay");
    return <>
      <Heading title="Task 2 · 大作文专题" subtitle="七类常见题型分别学习审题、立场、Introduction、主体段逻辑和结论。" action={<Button variant="secondary" onClick={() => {
        setIntroExam("Academic");
setIp(emptyPick("free"));        setIntroTask("Task 2");
        setPage("introLab");
      }}>练习大作文开头 →</Button>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{types.map(category => <Card key={category.id} className="flex h-full flex-col"><div className="flex items-start justify-between gap-2"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{category.name_en}</p><h3 className="mt-1 text-lg font-semibold text-slate-900">{category.name_zh}</h3></div><Pill tone="blue">Task 2</Pill></div><p className="mt-3 flex-1 text-sm leading-6 text-slate-500">{category.description_zh}</p><div className="mt-4 flex flex-wrap gap-2"><Button variant="secondary" onClick={() => openCategoryInLibrary(category)}>查看该类题目</Button><Button onClick={() => startIntroForCategory(category)}>练习开头</Button></div></Card>)}</div>
      <Card className="mt-6"><h2 className="font-semibold text-slate-900">每类大作文的完整学习路径</h2><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{["题目指令识别", "Introduction 与 Thesis", "Body 段论证链", "Conclusion", "Band 7–9 范文对照"].map((item, i) => <div key={item} className="rounded-xl bg-slate-50 p-3"><span className="text-xs font-bold text-blue-600">0{i + 1}</span><p className="mt-1 text-sm font-medium text-slate-700">{item}</p></div>)}</div></Card>
    </>;
  };
  const IntroLab = () => {
    const isGeneralLetter = introExam === "General Training" && introTask === "Task 1";
    return <div className="labPage">
      <Heading title="Introduction Lab · 开头专项训练" subtitle="可以只练作文开头，不必每次都完成整篇作文。" />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Card><h2 className="font-semibold text-slate-900">选择训练类型</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><div><label className="mb-1 block text-xs text-slate-500">考试类型</label><select value={introExam} onChange={e => {setIp(emptyPick(ip.source));setIntroExam(e.target.value as Exam)}} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option>Academic</option><option>General Training</option></select></div><div><label className="mb-1 block text-xs text-slate-500">写作任务</label><select value={introTask} onChange={e => {setIp(emptyPick(ip.source));setIntroTask(e.target.value as Task)}} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option>Task 1</option><option>Task 2</option></select></div></div>
          {isGeneralLetter ? <div className="mt-4 grid gap-3"><div><label className="mb-1 block text-xs text-slate-500">书信语气</label><select value={letterStyles.some(c => c.slug === introLetterStyleSlug) ? introLetterStyleSlug : letterStyles[0]?.slug || ""} onChange={e => setIntroLetterStyleSlug(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm">{letterStyles.map(c => <option key={c.slug} value={c.slug}>{c.name_zh}</option>)}</select></div><div><label className="mb-1 block text-xs text-slate-500">写信目的</label><select value={introLetterPurposeSlug} onChange={e => setIntroLetterPurposeSlug(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm">{letterPurposes.map(c => <option key={c.slug} value={c.slug}>{c.name_zh}</option>)}</select></div></div> : <div className="mt-4"><label className="mb-1 block text-xs text-slate-500">题型分类</label><select value={currentIntroCategory?.slug || ""} onChange={e => setIntroCategorySlug(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm">{introCategories.map(c => <option key={c.slug} value={c.slug}>{c.name_zh} · {c.name_en}</option>)}</select></div>}
<BankPicker free {...pickProps} state={ip} rows={introQuestions} update={setIp} select={q=>{startIntroForQuestion(q);setIp({...ip,id:q.id})}}/>
{introQuestion&&<div className="mt-4"><TitlePair q={introQuestion}/>{paperText(introQuestion)?<ExamPaper key={introQuestion.id} prompt={introPrompt} task={introTask}/>:<a className="text-blue-700" href={introQuestion.source_url||undefined} target="_blank" rel="noreferrer">查看题目来源 ↗</a>}</div>}
{(ip.source==="free"||introQuestion&&!paperText(introQuestion))&&<textarea value={typedPrompt} className="labManual" placeholder="在这里粘贴英文题干，供点评时核对" onChange={e=>setIntroDraft(e.target.value,"prompt:"+introKey)}/>}








          <div className="mt-5 rounded-xl bg-blue-50 p-4"><b className="text-sm text-blue-900">本次训练目标</b><p className="mt-1 text-xs leading-5 text-blue-800">{isGeneralLetter ? "先判断收信人关系和正式程度，再根据投诉、请求、道歉等目的写出开头。" : introTask === "Task 1" ? "用一句话准确改写图表/流程/地图的题目背景，不要提前写数据结论。" : "改写题目背景，并清晰回应题目指令；Opinion / Discussion 等题型需要明确立场。"}</p></div>
        </Card>
        <div className="space-y-4">
          <Card><div className="flex items-center justify-between gap-2"><h2 className="font-semibold text-slate-900">参考模板</h2><Pill tone="green">{currentIntroTemplate ? "已从题库加载" : "模板准备中"}</Pill></div>
            {currentIntroTemplate ? <><h3 className="mt-4 text-sm font-semibold text-slate-800">{currentIntroTemplate.title}</h3><Pattern value={currentIntroTemplate.template_text}/>{currentIntroTemplate.translation_zh && <p className="mt-3 text-sm leading-6 text-slate-600">{currentIntroTemplate.translation_zh}</p>}{currentIntroTemplate.usage_notes_zh && <p className="mt-3 rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-800">使用提醒：{currentIntroTemplate.usage_notes_zh}</p>}</> : <p className="mt-3 text-sm text-slate-500">该类型的模板正在整理，稍后会在这里显示。</p>}
            {currentIntroTemplate?.example_text && <details className="mt-3 text-sm"><summary className="cursor-pointer font-medium">查看模板例句</summary><p className="mt-2 leading-6">{currentIntroTemplate.example_text}</p></details>}
            {currentOverviewTemplate && <div className="mt-4 border-t border-slate-100 pt-4"><b className="text-sm text-slate-800">Overview 模板</b><Pattern value={currentOverviewTemplate.template_text}/><p className="mt-2 text-xs text-slate-500">{currentOverviewTemplate.usage_notes_zh}</p></div>}
          </Card>
{ip.source!=="free"&&!introQuestion?<Card>选定题目后，在这里写开头并获取点评。</Card>:<>          <Card><div className="flex items-center justify-between"><h2 className="font-semibold text-slate-900">自己写一个 Introduction</h2><span className="text-xs text-slate-400">{introDraft.trim() ? introDraft.trim().split(/\s+/).length : 0} words</span></div><textarea value={introDraft} onChange={e => setIntroDraft(e.target.value)} placeholder="Write your introduction here..." className="mt-4 min-h-[180px] w-full rounded-xl border border-slate-200 p-4 text-sm leading-7 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" /><IntroReview key={introKey} draft={introDraft} prompt={introPrompt} goal={introGoal} setGoal={setIntroGoal} kind={currentIntroCategory?.name_en||""} exam={introExam} task={introTask}/>
            {introQuestion && <details key={introQuestion.id} className="mt-4 rounded-lg border border-slate-200 p-3">
              <summary className="cursor-pointer text-sm font-semibold">对照同题参考开头</summary>
              <p className="mt-2 text-xs leading-5 text-slate-600">{isGeneralLetter?"核对称呼、语气和写信目的。":introTask === "Task 1" ? "核对图表类型、对象、时间和单位，再检查开头有没有提前写结论。" : "核对是否改写了核心话题、回应了题目指令，以及立场是否与后文一致。"}</p>
              {introExamples.length ? <div className="mt-3 space-y-3">{introExamples.map(example => {
                  const paragraphs = example.essay_text.trim().split(/\n\s*\n/);
                  const opening = /^Dear\b/i.test(paragraphs[0]) ? paragraphs.slice(0, 2).join("\n\n") : paragraphs[0];
                  return <div key={example.id} className="rounded-lg bg-slate-50 p-3">
                  <b className="text-xs text-blue-700">Band {Number(example.target_band).toFixed(1)} · 教学目标</b>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{opening}</p>
                  {example.introduction_analysis_zh && <p className="mt-2 text-xs leading-5 text-slate-600">{example.introduction_analysis_zh}</p>}
                </div>;
                })}</div> : <p className="mt-2 text-sm text-slate-500">这道题暂时没有同题参考开头，可先使用上面的题型模板自查。</p>}
            </details>}</Card></>}
        </div>
      </div>
</div>;
  };
  const QuestionDetail = () => {
    if (!selectedCatalogQuestion) return <Card><p className="text-sm text-slate-500">请先从题库选择一道题目。</p><Button className="mt-4" onClick={() => setPage(questionReturnPage)}>返回题库</Button></Card>;
    const question = selectedCatalogQuestion;
    const redraw = figureFor(question);
    const book = catalogBooks.find(item => item.id === question.book_id);
    const linked = catalogLinks.filter(link => link.question_id === question.id).map(link => catalogCategories.find(category => category.id === link.category_id)).filter(Boolean) as QuestionCategory[];
    const primaryCategory = linked.find(category => category.category_group === "task2_essay" || category.category_group === "academic_task1" || category.category_group === "general_letter_style") || linked[0];
    const relatedEssays = catalogEssays.filter(item => item.question_id === question.id);
    const paragraphAnalysisItems = Array.isArray(selectedQuestionModelEssay?.paragraph_analysis) ? selectedQuestionModelEssay.paragraph_analysis as Array<{
      section?: string;
      purpose?: string;
    }> : [];
    const normaliseTopic = (value: string) => value.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g, "");
    const questionTopic = normaliseTopic(question.topic || "");
    const aliases: Record<string, string> = {
      "crime": "crime-law",
      "law": "crime-law",
      "education": "education",
      "environment": "environment",
      "technology": "technology",
      "health": "health",
      "government": "government",
      "policy": "government",
      "society": "society",
      "family": "society",
      "work": "work-economy",
      "employment": "work-economy",
      "economy": "work-economy",
      "media": "media",
      "advertising": "media",
      "culture": "culture",
      "tradition": "culture",
      "transport": "transport",
      "city": "transport",
      "globalisation": "globalisation",
      "globalization": "globalisation"
    };
    const aliasSlug = Object.entries(aliases).find(([key]) => questionTopic.includes(normaliseTopic(key)))?.[1];
    const relatedVocabularyTopic = vocabularyTopics.find(topic => [topic.slug, topic.name_en, topic.name_zh].some(value => normaliseTopic(value) === questionTopic || questionTopic.length > 3 && normaliseTopic(value).includes(questionTopic))) || vocabularyTopics.find(topic => topic.slug === aliasSlug);
    const openRelatedTemplate = () => {
      if (question.task_type === "Task 2") {
        const category = linked.find(item => item.category_group === "task2_essay") || catalogCategories.find(item => item.slug === "task2_opinion");
        if (category) setTemplateTask2CategorySlug(category.slug);
        setTemplateBand(selectedBand);
        setTemplateTab("Task 2");
      } else {
        const category = linked.find(item => item.category_group === "academic_task1" || item.category_group === "general_letter_style") || catalogCategories.find(item => item.slug === (question.exam_type === "Academic" ? "academic_line_graph" : "gt_formal_letter"));
        if (category) setTemplateTask1CategorySlug(category.slug);
        setTemplateExam(question.exam_type);
        setTemplateTab("Task 1");
      }
      setPage("templateCenter");
    };
    const openRelatedVocabulary = () => {
      setVocabTopicSlug(relatedVocabularyTopic?.slug || "全部");
      setVocabSearch("");
      setVocabEntryFilter("全部");
      setVocabTab("topics");
      setPage("vocabularyStudio");
    };
    return <>
      <Heading title="题目详情与范文" subtitle={(book?.title || question.source_name || questionSourceLabel(question)) + (question.test_number ? " · " + (question.title.match(/Test [A-Z0-9]+/)?.[0] || "Test "+question.test_number) : "") + " · " + question.task_type} action={<div className="flex flex-wrap gap-2">{renderQuestionFavorite(question.id)}<Button variant="secondary" onClick={() => setPage(questionReturnPage)}>← 返回当前题库</Button></div>} />
      <Card><div className="flex flex-wrap items-center gap-2">{book&&<Pill tone="blue">剑 {book.volume_no} · Test {testOf(question)}</Pill>}<Pill tone="blue">{question.exam_type}</Pill><Pill>{question.task_type}</Pill><Pill>{questionSourceLabel(question)}</Pill>{!question.adapted && question.source_kind !== "writewise_original" && <Pill tone={question.verification_status === "officially_verified" ? "green" : question.verification_status === "source_checked" ? "blue" : "amber"}>{verificationStatusLabel(question)}</Pill>}{linked.map(category => <Pill key={category.id}>{category.name_zh}</Pill>)}</div><TitlePair q={question}/>{question.primaryType && <p className="mt-1 text-sm text-blue-700">{question.primaryType}{question.secondaryType && " · " + question.secondaryType}</p>}{redraw ? <ExamPaper prompt={redraw.prompt} task={question.task_type} /> : !question.adapted && question.rights_status === "metadata_only" ? <div className="mt-3 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-800">{question.source_kind === "official_sample" ? "请打开下方 IELTS 官方试卷查看完整题目，再回到本站计时练习。" : "这条记录目前是题目索引，不包含可公开展示的完整题干。请根据上方册数和 Test 在正版书籍或授权来源中查看原题。"}</div> : <ExamPaper prompt={question.prompt || ""} task={question.task_type} />}<div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400"><span>来源：{book?.title || question.source_name || questionSourceLabel(question)}{question.source_edition ? " · " + question.source_edition : ""}{question.source_page ? " · 第 " + question.source_page + " 页" : ""}</span>{question.source_url && <a href={question.source_url} target="_blank" rel="noreferrer" className="font-medium text-blue-700 hover:underline">打开原始来源 ↗</a>}</div></Card>
      <Card className="mt-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-slate-900">Model Essays · 目标分数范文</h2><p className="mt-1 text-xs text-slate-500">Band 为 WriteWise 教学目标，供练习对照。</p><p className="mt-1 text-xs text-slate-500">{relatedEssays.length ? "当前题目已关联 " + relatedEssays.length + " 篇原创教学范文。" : "当前还没有关联的已审核范文；导入后会按 Band 7–9 展示文章和中文解析。"}</p></div><Button variant="secondary" onClick={() => startIntroForQuestion(question)}>只练 Introduction</Button></div>{relatedEssays.length>0&&<div className="mt-4 grid grid-cols-5 gap-2">{["7.0", "7.5", "8.0", "8.5", "9.0"].filter(band=>relatedEssays.some(e=>Number(e.target_band)===Number(band))).map(band => <button key={band} disabled={!relatedEssays.some(e=>Number(e.target_band)===Number(band))} onClick={() => setSelectedBand(band)} className={"rounded-xl border py-3 text-sm font-semibold " + (selectedBand === band ? "border-blue-300 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600 hover:border-slate-300")}>{band}<span className="block text-[11px] font-normal">{relatedEssays.some(e=>Number(e.target_band)===Number(band)&&e.parallel)?"双语精读":relatedEssays.some(e=>Number(e.target_band)===Number(band))?relatedEssays.some(e=>Number(e.target_band)===Number(band)&&e.chinese_translation)?"含译文":"可阅读":""}</span></button>)}</div>}
        {relatedEssays.length>0 && (selectedQuestionModelEssay ? <div className="mt-5"><h3 className="text-lg font-semibold text-slate-900">Band {selectedBand} · {selectedQuestionModelEssay.title}</h3><div className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-5 text-sm leading-7 text-slate-800">{selectedQuestionModelEssay.essay_text}</div>{relatedEssays.length>1&&<details key={selectedQuestionModelEssay.id} className="mt-4 rounded-xl border border-slate-200 p-4"><summary className="cursor-pointer text-sm font-semibold text-blue-800">同题对照 · 查看其他分档的开头与概览</summary>{relatedEssays.filter(e=>e.id!==selectedQuestionModelEssay.id).map(e=><div key={e.id} className="mt-4 text-sm leading-7"><b>Band {e.target_band}</b><p className="whitespace-pre-line">{e.essay_text.split(/\n\s*\n/).slice(0,question.task_type==="Task 1"?2:1).join("\n\n")}</p></div>)}</details>}{selectedQuestionModelEssay.parallel ? <details key={selectedQuestionModelEssay.id} className="mt-4 rounded-xl border border-slate-200 p-4"><summary className="cursor-pointer text-sm font-semibold text-blue-700">双语精读 · 逐段对照</summary>{selectedQuestionModelEssay.parallel.map(([en,zh],i)=><div key={i} className="mt-4"><p className="leading-7">{en}</p><p className="mt-1 text-sm leading-7 text-slate-600">{zh}</p></div>)}</details> : selectedQuestionModelEssay.chinese_translation && <details className="mt-4 rounded-xl border border-slate-200 p-4"><summary className="cursor-pointer text-sm font-semibold text-slate-700">展开中文翻译</summary><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{selectedQuestionModelEssay.chinese_translation}</p></details>}{selectedQuestionModelEssay.introduction_analysis_zh && <div className="mt-4 rounded-xl bg-blue-50 p-4"><b className="text-sm text-blue-900">Introduction 分析</b><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-blue-800">{selectedQuestionModelEssay.introduction_analysis_zh}</p></div>}{paragraphAnalysisItems.length > 0 ? <div className="mt-4 rounded-xl border border-slate-200 p-4"><b className="text-sm text-slate-800">段落结构分析</b><div className="mt-3 grid gap-2">{paragraphAnalysisItems.map((item, index) => <div key={item.section || index} className="rounded-lg bg-slate-50 p-3"><p className="text-xs font-semibold text-slate-800">{item.section || "段落 " + (index + 1)}</p><p className="mt-1 text-xs leading-5 text-slate-600">{item.purpose || ""}</p></div>)}</div></div> : null}{selectedQuestionModelEssay.grammar_notes_zh && <p className="mt-4 text-sm leading-6 text-slate-600">{selectedQuestionModelEssay.grammar_notes_zh}</p>}{selectedQuestionModelEssay.score_rationale_zh && <div className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">目标分数说明：{selectedQuestionModelEssay.score_rationale_zh}</div>}</div> : <div className="mt-5 rounded-xl border border-dashed border-slate-200 p-8 text-center"><b className="text-sm text-slate-800">Band {selectedBand} 范文尚未发布</b><p className="mt-2 text-xs leading-5 text-slate-500">这道题目前没有对应分数段的已审核范文。你仍然可以使用下方的题型框架和主题词汇准备自己的答案。</p></div>)}
        {question.rights_status !== "metadata_only" && question.prompt && <ModelEssayGenerator key={question.id} questionId={question.id} task={question.task_type === "Task 1" ? "task1" : "task2"} />}
        <div className="mt-5 flex flex-wrap gap-2"><Button onClick={() => startCatalogQuestion(question)}>用这道题进行全文练习</Button><Button variant="secondary" onClick={() => startIntroForQuestion(question)}>只练开头</Button></div>
      </Card>
      <Card className="mt-5"><h2 className="font-semibold text-slate-900">关联学习资源 · Continue Learning</h2><p className="mt-1 text-xs leading-5 text-slate-500">从题目直接进入对应题型框架和话题词汇；范文按目标分数展示，并提供中文翻译与逐段解析。</p><div className="mt-4 grid gap-3 md:grid-cols-2"><div className="rounded-xl border border-slate-200 p-4"><b className="text-sm text-slate-800">Writing Template · 写作模板</b><p className="mt-1 text-xs leading-5 text-slate-500">{primaryCategory?.name_zh || question.task_type} · {question.task_type === "Task 2" ? "整篇四段式论证框架" : "Task 1 结构与段落模板"}</p><Button className="mt-3" onClick={openRelatedTemplate}>打开对应模板 →</Button></div><div className="rounded-xl border border-slate-200 p-4"><b className="text-sm text-slate-800">Topic Vocabulary · 主题词汇</b><p className="mt-1 text-xs leading-5 text-slate-500">{relatedVocabularyTopic ? relatedVocabularyTopic.name_zh + " · " + relatedVocabularyTopic.name_en : question.topic || "全部主题词汇"} · 单词、搭配和高分句子</p><Button variant="secondary" className="mt-3" onClick={openRelatedVocabulary}>打开相关词汇 →</Button></div></div></Card>
    </>;
  };
  const MyEssays = () => <>
    <Heading title="我的作文" subtitle="查看和继续编辑保存在这台设备上的作文。" action={<Button onClick={() => setPage("practice")}>＋ 新建作文</Button>} />
    <Card>
      {savedEssays.length ? <div className="divide-y divide-slate-100">{savedEssays.map(item => <div key={item.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><b className="text-sm text-slate-900">{item.title || item.exam_type + " " + item.task_type}</b><Pill tone={item.status === "submitted" ? "green" : "blue"}>{item.status === "submitted" ? "已提交" : "草稿"}</Pill></div><p className="mt-1 text-xs text-slate-500">{item.exam_type} · {item.task_type} · {item.word_count} 词</p><p className="mt-1 truncate text-xs text-slate-400">{item.prompt_snapshot}</p><p className="mt-1 text-[11px] text-slate-400">最后保存：{new Date(item.updated_at).toLocaleString()}</p></div>
        <div className="flex flex-wrap gap-2">
          {savedReports[item.id] && <Button variant="secondary" onClick={() => {
              openSavedEssay(item);
              setActiveReport(savedReports[item.id]);
              setPage("report");
            }}>查看批改报告</Button>}
          <Button variant="secondary" onClick={() => openSavedEssay(item)}>继续编辑 →</Button>
        </div>
      </div>)}</div> : <div className="py-14 text-center"><h2 className="font-semibold text-slate-800">还没有作文记录</h2><p className="mt-1 text-sm text-slate-500">开始练习后，作文会自动保存在这里。</p><Button className="mt-5" onClick={() => setPage("practice")}>开始写作练习</Button></div>}
    </Card>
  </>;
  const Writing = () => <>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><div className="flex gap-2"><Pill tone="blue">{exam}</Pill><Pill>{task}</Pill><Pill tone={mode === "exam" ? "amber" : "green"}>{mode === "exam" ? "考试模式" : "自由练习"}</Pill></div><h1 className="mt-3 text-xl font-bold text-slate-900">在线写作编辑器</h1><p className="mt-1 text-xs text-slate-500">作文会自动保存在当前浏览器，无需注册。</p></div><Button variant="secondary" onClick={() => setPage("practice")}>← 返回练习中心</Button></div>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]"><Card className="h-fit min-w-0"><div id="writing-question" className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold text-slate-900">写作题目</h2><button className="text-sm text-blue-700 xl:hidden" onClick={() => document.getElementById("writing-answer")?.focus()}>回到答题区 ↓</button></div><div className="mt-4"><ExamPaper key={selectedQuestion.title} prompt={selectedQuestion.title} task={task} /></div><div className="mt-4 space-y-3 text-xs text-slate-500"><div className="flex justify-between"><span>建议时间</span><b className="text-slate-700">{task === "Task 1" ? "20 分钟" : "40 分钟"}</b></div><div className="flex justify-between"><span>最低建议字数</span><b className="text-slate-700">{task === "Task 1" ? "150 words" : "250 words"}</b></div></div><div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4"><b className="text-xs text-blue-800">写作提醒</b><p className="mt-1 text-xs leading-5 text-blue-700">回应题目所有要求，合理安排段落，并预留时间检查语法和拼写。</p></div></Card>
    <Card className="min-w-0"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold text-slate-900">你的作文</h2><button className="text-sm text-blue-700 xl:hidden" onClick={() => document.getElementById("writing-question")?.scrollIntoView({block: "center"})}>↑ 查看题目</button><div className="flex flex-wrap items-center gap-2"><span className="text-xs text-slate-400">剩余时间</span><b className={"rounded-lg px-3 py-1.5 font-mono text-lg " + (seconds < 300 ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-800")}>{time}</b>{mode === "exam" ? <Button variant="secondary" onClick={() => setRunning(true)} disabled={running || seconds === 0}>开始计时</Button> : <div className="flex gap-2"><Button variant="secondary" onClick={() => setRunning(true)} disabled={running || seconds === 0}>开始计时</Button><Button variant="secondary" onClick={() => setRunning(false)} disabled={!running}>暂停</Button></div>}</div></div><textarea id="writing-answer" readOnly={grading} value={essay} onChange={e => setEssay(e.target.value)} placeholder="Start writing your essay here..." className="mt-4 min-h-[52dvh] w-full resize-y sm:min-h-[420px] rounded-xl border border-slate-200 p-3 text-base leading-7 text-slate-800 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" /><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><div className="text-xs text-slate-500">Word Count：<b className="text-slate-800">{words}</b> / {task === "Task 1" ? "150" : "250"} · <span className={saveError ? "text-rose-600" : "text-emerald-600"}>{savingEssay ? "正在保存…" : saveError ? "同步失败" : lastSavedAt ? "已保存在本机" : "自动保存已开启"}</span></div><div className="flex gap-2"><Button variant="secondary" onClick={() => {
              void saveEssay(false);
            }} disabled={savingEssay || grading}>保存草稿</Button><Button onClick={() => {
              void submit();
            }} disabled={essay.trim().length < 25 || savingEssay || grading}>{grading ? "AI 批改中…" : "提交 AI 批改 →"}</Button></div></div><p className="mt-3 text-[11px] text-slate-400">草稿自动保存在本机。提交时会将题目和正文发送给 DeepSeek。</p>{gradingError && <p role="alert" className="mt-2 text-sm text-rose-700">{gradingError}</p>}</Card></div>
  </>;
  const Report = () => {
    const report = activeReport;
    return <>
      <Heading title="AI 作文批改报告" subtitle="DeepSeek 练习估分，仅供学习参考。" action={<Button variant="secondary" onClick={() => setPage("writing")}>返回作文</Button>} />
      {report && <>
        <div className="grid gap-4 lg:grid-cols-[250px_1fr]">
          <Card><p className="text-sm text-slate-500">Overall Estimated Band</p><div className="mt-3 text-5xl font-bold text-blue-700">{report.overall.toFixed(1)}</div></Card>
          <Card><h2 className="font-semibold">IELTS 四项评分</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">{report.criteria.map(item => <div key={item.name}><div className="flex justify-between gap-3"><b className="text-sm">{item.name}</b><b>{item.band.toFixed(1)}</b></div><p className="mt-1 text-sm leading-6 text-slate-600">{item.reasonZh}</p></div>)}</div></Card>
        </div>
        <div className="mt-5 grid gap-4 xl:grid-cols-2">
          <Card><h2 className="font-semibold">逐句修改与对照</h2><div className="mt-4 space-y-3">
            {report.corrections.length ? report.corrections.map((item, index) => <div key={index} className="rounded-xl bg-slate-50 p-4 text-sm leading-6">
              <p><b>原句</b> {item.original}</p><p><b>修改后</b> {item.revised}</p><p className="mt-1 text-slate-600">{item.reasonZh}</p>
            </div>) : <p className="text-sm text-slate-600">本次报告没有标出需要修改的句子。</p>}
          </div></Card>
          <Card><h2 className="font-semibold">推荐表达</h2><ul className="mt-3 list-inside list-disc text-sm leading-7">{report.expressions.map((item, index) => <li key={index}>{item}</li>)}</ul>
            <h2 className="mt-5 font-semibold">下一步改进建议</h2><p className="mt-2 text-sm leading-6 text-slate-600">{report.nextStepZh}</p></Card>
        </div>
      </>}
    </>;
  };
  const TemplateCenter = () => <div className="labPage">
    <Heading title="Template Center · 写作模板中心" subtitle="按题型和目标分数学习整篇文章框架，也可以复制单段模板进行专项练习。" />
    <div className="mb-5 flex flex-wrap gap-2">
      <button onClick={() => setTemplateTab("Task 2")} className={"rounded-xl px-4 py-2.5 text-sm font-semibold " + (templateTab === "Task 2" ? "bg-blue-600 text-white" : "border border-slate-200 bg-white text-slate-600")}>Task 2 大作文框架</button>
      <button onClick={() => setTemplateTab("Task 1")} className={"rounded-xl px-4 py-2.5 text-sm font-semibold " + (templateTab === "Task 1" ? "bg-blue-600 text-white" : "border border-slate-200 bg-white text-slate-600")}>Task 1 小作文模板</button>
    </div>
    {templateTab === "Task 2" ? <>
      <Card><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-slate-900">选择大作文题型</h2><p className="mt-1 text-xs text-slate-500">先判断题目指令，再选择对应文章框架。</p></div><Pill tone="blue">{catalogCategories.filter(category => category.category_group === "task2_essay").length} 种题型</Pill></div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{catalogCategories.filter(c => c.category_group === "task2_essay").map(category => <button key={category.id} onClick={() => setTemplateTask2CategorySlug(category.slug)} className={"rounded-xl border p-3 text-left transition " + (templateTask2CategorySlug === category.slug ? "border-blue-300 bg-blue-50" : "border-slate-200 hover:border-slate-300")}><b className="text-sm text-slate-800">{category.name_zh}</b><span className="mt-1 block text-xs text-slate-400">{category.name_en}</span></button>)}</div>
        <div className="mt-5 flex flex-wrap items-center gap-2"><span className="mr-1 text-xs font-semibold text-slate-500">目标分数</span>{["7.0", "7.5", "8.0"].map(band => <button key={band} onClick={() => setTemplateBand(band)} className={"rounded-lg border px-4 py-2 text-sm font-semibold " + (templateBand === band ? "border-blue-300 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600")}>Band {band}</button>)}{["8.5", "9.0"].map(band => <button key={band} onClick={() => setTemplateBand(band)} className={"rounded-lg border px-4 py-2 text-sm font-semibold " + (templateBand === band ? "border-blue-300 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600")}>Band {band}</button>)}</div>
      </Card>
      {selectedTask2Framework ? <>
        <Card className="mt-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><Pill tone="green">已发布学习框架</Pill><h2 className="mt-3 text-xl font-bold text-slate-900">{selectedTask2Framework.title}</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{selectedTask2Framework.overview_zh}</p></div><Button variant="secondary" onClick={() => copyStudyText(selectedTask2Framework.sections.map(s => s.section + "\n" + s.template).join("\n\n"))}>复制整篇框架</Button></div>
          <div className="mt-5 rounded-xl bg-slate-50 p-4"><b className="text-xs uppercase tracking-wide text-slate-500">Example Question · 示例题目</b><p className="mt-2 text-sm leading-6 text-slate-800">{selectedTask2Framework.example_prompt}</p></div></Card>
        <div className="mt-5 grid gap-4 xl:grid-cols-2">{selectedTask2Framework.sections.map((section, index) => <Card key={section.section}><div className="flex items-center justify-between gap-2"><div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-700">{index + 1}</span><h3 className="font-semibold text-slate-900">{section.section}</h3></div><Button variant="ghost" onClick={() => copyStudyText(section.template)}>复制</Button></div><p className="mt-3 text-xs font-medium text-blue-700">{section.purpose_zh}</p><Pattern value={section.template}/><p className="mt-3 text-sm leading-6 text-slate-500">{section.explanation_zh}</p></Card>)}</div>
        <Card className="mt-5"><h3 className="font-semibold text-slate-900">写作提醒与学习重点</h3><div className="mt-3 grid gap-3 md:grid-cols-2">{selectedTask2Framework.language_notes.map((note, index) => <div key={index} className="rounded-xl border border-slate-100 p-3"><b className="text-sm text-slate-800">{note.title}</b><p className="mt-1 text-sm leading-6 text-slate-500">{note.detail}</p></div>)}</div><p className="mt-4 text-xs leading-5 text-slate-400">Band 标签表示该框架的学习目标，不代表背诵模板即可获得对应分数。请根据题目要求独立展开论证。</p></Card>
      </> : <Card className="mt-5"><p className="text-sm text-slate-500">该题型的框架正在加载，或此分数段尚未发布。</p></Card>}
    </> : <>
      <Card><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-slate-900">Task 1 · 小作文模板</h2><p className="mt-1 text-xs text-slate-500">Academic 图表题与 General Training 书信题分别学习。</p></div><div className="flex gap-2"><button onClick={() => {
              setTemplateExam("Academic");
              setTemplateTask1CategorySlug("academic_line_graph");
            }} className={"rounded-lg px-3 py-2 text-xs font-semibold " + (templateExam === "Academic" ? "bg-blue-600 text-white" : "border border-slate-200 text-slate-600")}>Academic</button><button onClick={() => {
              setTemplateExam("General Training");
              setTemplateTask1CategorySlug("gt_formal_letter");
            }} className={"rounded-lg px-3 py-2 text-xs font-semibold " + (templateExam === "General Training" ? "bg-blue-600 text-white" : "border border-slate-200 text-slate-600")}>General Training</button></div></div>
        <div className="mt-4 flex flex-wrap gap-2">{task1TemplateCategories.map(category => <button key={category.id} onClick={() => setTemplateTask1CategorySlug(category.slug)} className={"rounded-lg border px-3 py-2 text-xs font-medium " + (selectedTask1Category?.slug === category.slug ? "border-blue-300 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600")}>{category.name_zh}</button>)}</div></Card>
      {templateExam === "Academic" && <Card className="mt-5">
        <h3 className="font-semibold">Academic Task 1 · 分档写作框架</h3>
        <div className="mt-3 flex flex-wrap gap-2" aria-label="选择目标分数">
          {["7.0", "7.5", "8.0", "8.5", "9.0"].map(band => <button key={band} aria-pressed={templateBand === band} onClick={() => setTemplateBand(band)} className={"rounded-lg border px-3 py-2 text-sm " + (templateBand === band ? "border-blue-300 bg-blue-50 font-semibold text-blue-700" : "border-slate-200 text-slate-600")}>Band {band}</button>)}
        </div>
        {selectedTask1Framework ? <>
          <p className="mt-3 text-sm leading-6 text-slate-600">{selectedTask1Framework.overview_zh}</p>
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {selectedTask1Framework.sections.map(section => <section key={section.section} className="rounded-xl border border-slate-200 p-4">
              <h4 className="font-semibold">{section.section}</h4>
              <p className="mt-1 text-xs text-slate-600">{section.purpose_zh}</p>
              <Pattern value={section.template}/>
              <p className="mt-2 text-xs leading-5 text-slate-600">{section.explanation_zh}</p>
            </section>)}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => copyStudyText(selectedTask1Framework.sections.map(section => section.section + "\n" + section.template).join("\n\n"))}>复制四段示例</Button>
            {selectedTask1Example && <Button onClick={() => openQuestionDetail(selectedTask1Example)}>打开对应原题</Button>}
          </div>
          <p className="mt-3 text-xs text-slate-500">Band 为教学目标。示例句以对应原题为例，练习时请按实际图示调整。</p>
        </> : <p className="mt-3 text-sm text-slate-500">当前分档框架暂未加载。</p>}
      </Card>}
      <Card className="mt-5"><div className="flex items-center justify-between gap-2"><h3 className="font-semibold text-slate-900">{selectedTask1Category?.name_zh || "Task 1"} · 模板与表达</h3><Pill tone="blue">{templateExam}</Pill></div>
        {selectedTask1Templates.length ? <div className="mt-4 space-y-4">{selectedTask1Templates.map(template => <div key={template.id} className="rounded-xl border border-slate-200 p-4"><div className="flex items-center justify-between gap-2"><b className="text-sm text-slate-800">{template.title}</b><Button variant="ghost" onClick={() => copyStudyText(template.template_text)}>复制模板</Button></div><Pattern value={template.template_text}/>{template.translation_zh && <p className="mt-3 text-sm leading-6 text-slate-600">{template.translation_zh}</p>}{template.usage_notes_zh && <p className="mt-2 rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-800">使用说明：{template.usage_notes_zh}</p>}</div>)}</div> : <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">该类型模板正在整理中。</div>}
      </Card>
      <Card className="mt-5"><h3 className="font-semibold text-slate-900">Task 1 通用文章结构</h3><div className="mt-3 grid gap-3 sm:grid-cols-2">{(templateExam === "Academic" ? [["Introduction", "准确改写题目背景，说明图表展示的对象、指标、地点和时间。"], ["Overview", "概括最明显的整体趋势、最高/最低值或主要变化，不堆砌具体数字。"], ["Body Paragraph 1", "按相似趋势或主要类别分组，选择关键数据进行比较。"], ["Body Paragraph 2", "补充另一组重要数据，突出差异、变化或例外。"]] : [["Greeting & Opening", "根据收信人关系选择正式、半正式或非正式称呼。"], ["Purpose", "第一段直接说明写信目的和必要背景。"], ["Main Details", "按照题目给出的要点逐一回应，并提供具体细节。"], ["Closing", "使用与语气相符的结束语，并检查是否覆盖全部要求。"]]).map((item, index) => <div key={item[0]} className="rounded-xl bg-slate-50 p-3"><b className="text-sm text-slate-800">{index + 1}. {item[0]}</b><p className="mt-1 text-sm leading-6 text-slate-500">{item[1]}</p></div>)}</div></Card>
    </>}
</div>;
  const VocabularyStudio = () => {
    const typeLabel = (type: string) => type === "word" ? "核心单词" : type === "phrase" ? "词组搭配" : "高分句子";
    const lists=["我的收藏","我的错词","手选词单","查词记录"]
    const list=vocabularyEntries.filter(e=>chosen(e,book)&&matchesBook(e)).sort((a,b)=>book==="查词记录"?(recent.indexOf(norm(a.term))<0?999:recent.indexOf(norm(a.term)))-(recent.indexOf(norm(b.term))<0?999:recent.indexOf(norm(b.term))):0)
    const row="flex flex-wrap items-center gap-2"
    const field="min-w-0 rounded-lg bg-white border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-600"
    const chip=(on:boolean)=>"rounded-lg border px-3 py-2 text-sm font-medium "+(on?"border-blue-600 bg-blue-50 text-blue-700":"border-slate-200 bg-white text-slate-600 hover:border-blue-400")
    const save=(e:VocabularyEntry)=><button className="text-sm text-blue-700" aria-pressed={vocabSavedIds.includes(e.id)} onClick={()=>toggleSavedVocabulary(e.id)}>{vocabSavedIds.includes(e.id)?"★ 已收藏":"☆ 收藏"}</button>
    const pick=(e:VocabularyEntry)=><label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={picked.includes(e.id)} onChange={ev=>setPicked(old=>membership(old,e.id,ev.target.checked))}/>选入练习</label>
    const showList=(items:VocabularyEntry[],wrong=false)=>items.map(e=><div key={e.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-4">
      <div className="min-w-0 flex-1 basis-52"><strong>{e.term}</strong><p className="text-sm text-slate-600">{e.meaning_zh}</p>
      {wrong&&lastWrong[e.id]&&<p className="break-words text-sm text-rose-700">上次答错：{lastWrong[e.id]}</p>}</div>
      <div className={row}>{pick(e)}{save(e)}<button className="text-sm text-blue-700" onClick={()=>searchDict(e.term)}>查词 →</button></div>
    </div>)
    const pairBlock=(title:string,items:Pair[])=><section className="border-t border-slate-200 py-5"><h3 className="mb-3 text-sm font-semibold text-slate-500">{title}</h3>{items.length?items.map(([a,b],i)=><div key={i} className="mb-2 grid gap-1 text-sm leading-6 sm:grid-cols-[minmax(160px,1fr)_2fr] sm:gap-6"><strong>{a}</strong><span className="text-slate-600">{b}</span></div>):<p className="text-sm text-slate-500">这个义项没有常用的直接对应词。</p>}</section>
    const match=found&&vocabularyEntries.find(e=>norm(e.term)===norm(found.term))
    const sceneNames=["all","saved","wrong","task1-trends","task1-comparisons","task2-syntax","crime-law","education","environment","technology","health","government","society","work-economy","media","culture","transport","globalisation"]
    const sections=vocabularyTopics.filter(t=>topics.includes(t.id))
    const title=sections.length?sections.map(t=>t.name_zh).join("、"):source==="全部词汇"?"全部主题":source
    function art(i:number,detail=false){
      const cuts=[2,192,368,540,704,867,1024],r=Math.floor(i/3)
      return <svg className="ww-scene" aria-hidden="true" viewBox={[i%3*512+2,cuts[r],507,cuts[r+1]-5-cuts[r]].join(" ")} preserveAspectRatio={detail&&![0,3,4,8,16].includes(i)?"xMaxYMid slice":"xMidYMid slice"}><image href="/word-scenes.webp" width="1536" height="1024"/></svg>
    }
    function cover(name:string,en:string,scene:number,n:number,id?:string){
      const active=!!id&&multi&&topics.includes(id)
      return <button key={name} type="button" className="ww-cover" aria-label={name+" · "+n+" 条"} aria-pressed={multi&&id?active:undefined}
        onClick={()=>{
          if(multi&&id){setTopics(old=>membership(old,id,!old.includes(id)));return}
          setup(id||scene===0?"全部词汇":name,false,false,id?[id]:[])
        }}>
        {art(scene<0?0:scene)}
        <span className="ww-caption"><em>{en}</em><strong>{name}</strong><small>{n} 条</small></span>
        <span className="ww-go">{multi&&id?(active?"✓":"＋"):"↗"}</span>
      </button>
    }

    const fresh=vocabularyEntries.filter(e=>e.subtopic==="写作进阶 03")
    const sampleMap=new Map(pool.map(e=>[e.id,e]))
    const sample=draw.flatMap(id=>sampleMap.has(id)?[sampleMap.get(id)!]:[]).slice(0,validCount?count:0)
    const banner=(num:number,en:string,heading:string,detail:string)=> <header className="ww-banner">
      <svg className="ww-scene" aria-hidden="true" viewBox={"2 "+(num*256+3)+" 1532 250"} preserveAspectRatio="xMidYMid slice"><image href="/word-banners.webp" width="1536" height="1024"/></svg>
      <em>{en}</em><h2>{heading}</h2><p>{detail}</p>
    </header>
    const openTopic=(slug:string)=>{setVocabTopicSlug(slug);setVocabEntryFilter("全部");setVocabSearch("");setCollectionSearch("");setVocabTab("topics");topOfStudio()}
    const topical=vocabularyTopics.filter(t=>!collectionSearch.trim()||[t.name_zh,t.name_en].some(n=>norm(n).includes(norm(collectionSearch))))
    const searchItems=collectionSearch.trim()?vocabularyEntries.filter(e=>norm(e.term).includes(norm(collectionSearch))||e.meaning_zh.includes(collectionSearch.trim())):[]
    const openBook=(name:string)=>showBook(name)
    const wordActions=<div className="ww-actions"><button onClick={()=>openBook("我的收藏")}>我的收藏 · {vocabSavedIds.length}</button><button onClick={()=>openBook("我的错词")}>我的错词 · {vocabWrongIds.length}</button><button onClick={()=>openBook("手选词单")}>手选词单 · {picked.length}</button></div>
    const suggestions=dictionaryQuery.trim()&&norm(dictionaryQuery)!==q?vocabularyEntries.filter(e=>norm(e.term).includes(norm(dictionaryQuery))||e.meaning_zh.includes(dictionaryQuery.trim())).slice(0,5):[]
    return <>
<div className="ww-tabs">{([{
          id: "topics",
          label: "主题词库"
        }, {
          id: "dictionary",
          label: "双向词典"
        }, {
          id: "practice",
          label: "背词训练"
        }, {
          id: "myWords",
          label: "我的词汇"
        }] as const).map(tab => <button key={tab.id} aria-current={vocabTab===tab.id?"page":undefined} onClick={()=>tab.id==="practice"?gallery():tab.id==="topics"?openTopic("全部"):setVocabTab(tab.id)}>{tab.label}</button>)}</div>
      {catalogLoading ? <Card><p className="py-8 text-center text-sm text-slate-400">正在加载主题词库…</p></Card> : catalogError ? <Card><p className="text-sm text-rose-600">词库加载失败：{catalogError}</p></Card> : <>
      {vocabTab === "topics" && <>

        {vocabTopicSlug==="全部"?<section className="ww-gallery">
          {banner(0,"Vocabulary library","主题词库",vocabularyTopics.length+" 个主题　/　"+vocabularyEntries.length+" 条词汇与表达")}
          <div className="ww-tools">{wordActions}<input className={field} aria-label="搜索全部主题和词汇" placeholder="搜索主题、单词或中文释义" value={collectionSearch} onChange={e=>setCollectionSearch(e.target.value)}/></div>
          {searchItems.length>0&&<div className="ww-paper">{showList(searchItems)}</div>}
          {!topical.length&&!searchItems.length&&<p>未匹配到词条。<Button variant="ghost" onClick={()=>searchDict(collectionSearch)}>去双向词典查找 →</Button></p>}
          {["写作基础","雅思话题"].map((section,idx)=>{
            const items=topical.filter(t=>/^task/.test(t.slug)===(idx===0))
            return items.length>0&&<section key={section}><h3 className="ww-sub">{section}</h3>
            <div className="ww-grid">{items.map(t=>{
              const entries=vocabularyEntries.filter(e=>e.topic_id===t.id)
              return <button key={t.id} className="ww-cover" aria-label={"浏览"+t.name_zh} onClick={()=>openTopic(t.slug)}>
                {art(Math.max(0,sceneNames.indexOf(t.slug)))}
                <span className="ww-caption"><em>{t.name_en}</em><strong>{t.name_zh}</strong><small>{entries.length} 条　·　已答对 {entries.filter(e=>vocabMasteredIds.includes(e.id)).length}</small></span><span className="ww-go">↗</span>
              </button>})}</div></section>})}
          <div className="ww-tools"><button onClick={()=>setup("写作进阶 03")} className="text-blue-700 font-semibold">练习本次新增的 {fresh.length} 条表达 →</button><button onClick={()=>gallery()}>自选主题练习 →</button></div>
        </section>:<>
        <div className="ww-topic-detail"><div className="ww-detail-cover">{art(Math.max(0,sceneNames.indexOf(vocabTopicSlug)))}<button onClick={()=>openTopic("全部")}>← 所有主题</button><h2>{selectedVocabTopic?.name_zh}</h2><em>{selectedVocabTopic?.name_en}</em></div><div className="ww-tools">{wordActions}<div className={row}><Button variant="secondary" onClick={()=>{
                  setSearch(selectedVocabTopic?.name_en || "");
                  setSelectedBookVolume("全部");
                  setSelectedCategorySlug("全部");
                  setFilterExam("全部");
                  setFilterTask("全部");
                  const topicName = selectedVocabTopic?.name_en || "";
                  const hasCambridgeQuestion = catalogQuestions.some(q => q.source_kind === "cambridge" && (q.topic || "").toLowerCase() === topicName.toLowerCase());
                  const hasOriginalQuestion = catalogQuestions.some(q => q.source_kind === "writewise_original" && (q.topic || "").toLowerCase() === topicName.toLowerCase());
                  setPage(hasCambridgeQuestion ? "library" : hasOriginalQuestion ? "writewiseBank" : "library");
                }}>查看相关题目</Button><Button disabled={!filteredVocabularyEntries.length} onClick={() => setup("全部词汇",true)}>练习这组词 · {filteredVocabularyEntries.length}</Button></div></div>
          <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_180px]"><input value={vocabSearch} onChange={e => setVocabSearch(e.target.value)} placeholder="搜索英文、中文或子主题…" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-400" /><select value={vocabEntryFilter} onChange={e => setVocabEntryFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="全部">全部内容</option><option value="word">核心单词</option><option value="phrase">词组搭配</option><option value="sentence">高分句子</option></select></div>
          <div className="ww-entries">{filteredVocabularyEntries.map(entry => <div key={entry.id} className="ww-entry"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex flex-wrap items-center gap-2"><Pill tone={entry.entry_type === "word" ? "blue" : entry.entry_type === "phrase" ? "green" : "amber"}>{typeLabel(entry.entry_type)}</Pill>{entry.subtopic && <span className="text-xs text-slate-400">{entry.subtopic}</span>}</div>{pick(entry)}<Button variant="ghost" onClick={() => toggleSavedVocabulary(entry.id)}>{vocabSavedIds.includes(entry.id) ? "★ 已收藏" : "☆ 收藏"}</Button></div><h3 className="mt-3 text-lg font-semibold text-slate-900">{entry.term}</h3><p className="mt-1 text-sm font-medium text-blue-700">{entry.meaning_zh}</p><div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-400">{entry.part_of_speech && <span>{entry.part_of_speech}</span>}{entry.ipa && <span>{entry.ipa}</span>}{entry.target_band && <span>Band {entry.target_band}</span>}</div>{entry.definition_en && <p className="mt-3 text-sm leading-6 text-slate-600">{entry.definition_en}</p>}{entry.usage_notes_zh && <p className="mt-2 rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-800">用法：{entry.usage_notes_zh}</p>}{entry.collocations?.length > 0 && <p className="mt-2 text-xs text-slate-500">常见搭配：{entry.collocations.join(" · ")}</p>}{entry.example_sentence && <div className="mt-3 rounded-xl bg-slate-50 p-3"><p className="text-sm leading-6 text-slate-800">{entry.example_sentence}</p>{entry.example_translation_zh && <p className="mt-1 text-xs leading-5 text-slate-500">{entry.example_translation_zh}</p>}</div>}<div className="mt-3 flex flex-wrap gap-2"><Button variant="secondary" onClick={() => copyStudyText(entry.term)}>复制表达</Button><Button variant="secondary" onClick={() => {
searchDict(entry.term);
                  }}>在词典中查看</Button></div></div>)}</div>
          {filteredVocabularyEntries.length === 0 && <Card><p className="py-6 text-center text-sm text-slate-400">没有找到符合条件的词汇。</p></Card>}
</div>
        </>}
      </>}
      {vocabTab==="dictionary"&&<section className="ww-dict">
        {banner(1,"The writing dictionary","双向词典","输入中文或英文，查看用法与写作搭配")}
        <div className="ww-paper">
        <form className="flex gap-2" onSubmit={e=>{e.preventDefault();searchDict(dictionaryQuery)}}>
          <input className={field+" flex-1"} aria-label="中英文查词" placeholder="输入中文或英文，如 fragile、脆弱" value={dictionaryQuery} disabled={busy} onChange={e=>setDictionaryQuery(e.target.value)}/>
          <button disabled={busy||!dictionaryQuery.trim()} className="rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white disabled:opacity-50">查词</button>
        </form>
        {suggestions.length>0&&<div className="ww-suggest">{suggestions.map(e=><button key={e.id} onClick={()=>searchDict(e.term)}><b>{e.term}</b><span>{e.meaning_zh}</span></button>)}</div>}
        <p className="my-3 text-xs leading-5 text-slate-500">自动识别中英文。本地查询不限次。未缓存的在线精讲会将查询词发送给 DeepSeek。请勿输入个人信息。</p>
        <div className="ww-actions mt-4"><span className="text-slate-500">{recent.length?"最近查过":"试试这些词"}</span>{(recent.length?recent.slice(0,5):["fragile","韧性","mitigate","deterrent"]).map(t=><button key={t} disabled={busy} onClick={()=>searchDict(t)}>{t}</button>)}</div>
        </div>
        {!q&&<section className="ww-paper ww-daily"><em>From the library</em><h3 className="text-xl font-semibold">从单词到搭配</h3>
          {["proportionate","sequester","impartiality"].map(term=>fresh.find(e=>e.term===term)).map(e=>e&&<div className="ww-line" key={e.id}><button onClick={()=>searchDict(e.term)}>{e.term} ↗</button><div>{e.usage_notes_zh}<p>{e.example_sentence}</p><p>{e.example_translation_zh}</p></div>{save(e)}</div>)}</section>}
        <div role="status" className="mt-4 text-sm text-slate-600">{busy?"正在查询 "+lookup+"…":notice}</div>
        {found?<article className="ww-paper ww-meaning break-words">
          <div className={row}><h2 className="mr-2 text-3xl font-bold">{found.term}</h2><span className="text-sm text-slate-500">{found.pos}</span>{match&&<>{save(match)}{pick(match)}</>}</div>
          <p className="mt-2 text-lg font-medium text-blue-700">{found.zh}</p>
          <p className="mt-4 leading-7">{found.example[0]}</p><p className="text-sm text-slate-500">{found.example[1]}</p>
          <p className="my-5 text-sm leading-6"><b>怎么用　</b>{found.usage}</p>
          {pairBlock("常用搭配",found.phrases)}{pairBlock("近义词与辨析",found.syn)}{pairBlock("反义词",found.ant)}
          <h3 className="border-t pt-5 font-semibold">写作佳句</h3><p className="mt-2 leading-7">{found.line[0]}</p><p className="mt-1 text-sm text-slate-600">{found.line[1]}</p>
          {found!==fragile&&<p className="mt-5 text-xs text-slate-500">AI 辅助释义 · 已在当前浏览器缓存，请结合语境使用。</p>}
        </article>:!busy&&localMatches.length>0&&<>
        {localMatches.slice(0,1).map(e=><article key={e.id} className="ww-paper space-y-3"><h2 className="text-2xl font-bold">{e.term}</h2><p>{e.meaning_zh}</p><p>{e.example_sentence}</p><p className="text-sm">{e.example_translation_zh}</p><p>{e.usage_notes_zh}</p><p>{e.collocations?.join(" · ")}</p><div className={row}>{save(e)}{pick(e)}<Button variant="secondary" onClick={()=>searchDict(e.term,true)}>查询中英近反义词与佳句</Button></div></article>)}
        {showList(localMatches.slice(1))}</>}
      </section>}

      {vocabTab==="myWords"&&<section>
        {banner(2,"Personal notebook","我的词汇","已答对 "+vocabMasteredIds.length+" 条　/　收藏 "+vocabSavedIds.length+" 条　/　错词 "+vocabWrongIds.length+" 条")}
        <div className="ww-paper"><div className="ww-books">{lists.map(name=><button key={name} aria-pressed={name===book} onClick={()=>showBook(name)}>{name} <small>{vocabularyEntries.filter(e=>chosen(e,name)).length}</small></button>)}</div>
        <div className="ww-tools"><input className={field} value={bookSearch} onChange={e=>setBookSearch(e.target.value)} aria-label="搜索词单" placeholder={"在"+book+"中搜索"}/><Button disabled={!list.length} onClick={()=>setup(book,false,false,[],true)}>练习这组词 · {list.length}</Button></div>
        {list.length?showList(list,book==="我的错词"):<div className="ww-empty"><h3>{bookSearch?"没有匹配的词":book==="我的收藏"?"把想用进作文的词收在这里":book==="我的错词"?"暂时没有错词":book==="手选词单"?"挑选这次想练的表达":"还没有查词记录"}</h3>
        <p>{bookSearch?"试试更短的关键词。":book==="我的错词"?"答错的词会自动加入，重新答对后移出。":book==="查词记录"?"在双向词典查过的词，可以在这里复习。":book==="手选词单"?"在词库勾选「选入练习」，即可组合自己的词单。":"浏览主题词库，点击词条旁的「☆ 收藏」。"}</p>
        <button onClick={()=>bookSearch?setBookSearch(""):book==="我的错词"?gallery():book==="查词记录"?setVocabTab("dictionary"):openTopic("全部")}>{bookSearch?"清除搜索":book==="我的错词"?"开始背词":book==="查词记录"?"去查词":"浏览主题词库"} →</button></div>}
        <p className="text-xs text-slate-500 mt-6">收藏、错词和查词记录保存在当前浏览器。手选词单仅本次有效。</p></div>
      </section>}
      {vocabTab==="practice"&&<>
        {stage==="gallery"?<section className="ww-gallery">
          <div className="flex items-center justify-between mb-4"><h2 className="font-bold text-2xl">选择主题</h2>
          <button className="font-medium text-sm text-blue-700 py-2" onClick={()=>{setMulti(!multi);setTopics([])}}>{multi?"取消多选":"多选主题"}</button></div>
          {!multi&&<div className="ww-grid mb-4">
            {cover("全部主题","All topics",0,vocabularyEntries.length)}
            {cover("我的收藏","Favourites",1,vocabularyEntries.filter(e=>chosen(e,"我的收藏")).length)}
            {cover("我的错词","Review",2,vocabularyEntries.filter(e=>chosen(e,"我的错词")).length)}
          </div>}
          <div className="ww-grid">{vocabularyTopics.map(t=>cover(t.name_zh,t.name_en,sceneNames.indexOf(t.slug),vocabularyEntries.filter(e=>e.topic_id===t.id).length,t.id))}</div>
          {multi?<div className="sticky bottom-2 bg-white border-t py-3 px-3 flex items-center justify-between"><span>已选 {topics.length} 个主题</span><Button disabled={!topics.length} onClick={()=>setup("全部词汇",false,false,topics)}>下一步 →</Button></div>:
          <div className="flex gap-x-6 flex-wrap mt-5 border-t border-slate-200">{["手选词单","查词记录","写作进阶 01","写作进阶 02","写作进阶 03"].map(s=><button key={s} onClick={()=>setup(s)} className="py-3 text-sm text-slate-600 hover:text-blue-700">{s} · {vocabularyEntries.filter(e=>chosen(e,s)).length} →</button>)}</div>}
        </section>:!round.length?<section className="ww-setup">
          <button className="text-sm text-blue-700 mb-5" onClick={()=>{if(origin==="book"){setBook(source);setVocabTab("myWords");topOfStudio()}else if(origin==="topic")setVocabTab("topics");else gallery()}}>← {origin==="book"?"返回"+source:origin==="topic"?"返回词库":"返回主题"}</button>

          <div className="ww-session">
            {!sections.length&&source==="全部词汇"?banner(3,"Mixed practice",title,vocabularyTopics.length+" 个主题　/　"+pool.length+" 条可练　/　随机不重复"):
            <div className="ww-detail-cover">{art(Math.max(0,sceneNames.indexOf(sections[0]?.slug??(source==="我的收藏"?"saved":source==="我的错词"?"wrong":"all"))))}
            <em>Vocabulary practice</em><h2>{title}</h2><p>{pool.length} 条可练 · 随机不重复</p></div>}
            {pool.length?<div className="ww-paper ww-controls"><div>
              <h3 className="text-lg font-semibold">随机抽题</h3>
              <div className="ww-number"><input type="number" aria-label="自定义题数" min={1} max={pool.length} value={amount===""?pool.length:amount==="empty"?"":amount} onFocus={e=>e.target.select()} onChange={e=>setAmount(e.target.value||"empty")}/><span> / {pool.length} 题</span></div>
              {pool.length>1&&<input className="w-full accent-blue-600 cursor-pointer" type="range" min={1} max={pool.length} value={validCount?count:1} aria-label="拖动调整题数" onChange={e=>setAmount(e.target.value)}/>}
              <div className="flex gap-5 text-sm text-slate-500">{[5,10,20,50].filter(n=>n<pool.length).concat(pool.length).map(n=><button key={n} className={"py-2 "+(n===count?"text-blue-700 font-bold":"")} onClick={()=>setAmount(String(n))}>{n===pool.length?"全部":n+" 题"}</button>)}</div>
              {!validCount&&<p role="alert" className="text-sm text-rose-700">请输入 1 至 {pool.length} 的整数。</p>}
              <p className="mt-4 text-sm text-slate-500">点击数字直接输入，或拖动滑杆。</p></div>
              <fieldset><legend className="text-lg font-semibold mb-2">练习方式</legend>
                {["看中文选英文","看英文选中文","看中文拼英文"].map((m,i)=><label className="ww-mode" key={m}>
                  <input type="radio" name="word-mode" checked={practiceMode===m} onChange={()=>setPracticeMode(m)}/><span>{m}</span><small>{["中文 → English","English → 中文","输入英文"][i]}</small>
                </label>)}
              </fieldset>
              <div className="ww-preview">
                <div><h3 className="font-semibold">本轮预览</h3><span>{["word","phrase","sentence"].map(k=>typeLabel(k)+" "+sample.filter(e=>e.entry_type===k).length).join("　·　")}</span></div>
                {validCount&&<p>{sample.slice(0,4).map(e=>e.term).join("　/　")}{sample.length>4?"　…":""}</p>}
                {pool.length>1&&<button onClick={()=>setDraw(shuffle(vocabularyEntries.map(e=>e.id)))}>换一组 ↻</button>}
              </div>
              <button className="ww-start rounded-lg w-full bg-blue-600 text-white font-semibold py-3 hover:bg-blue-700 disabled:opacity-40" disabled={!validCount} onClick={()=>beginWords(sample)}>开始练习{validCount?" · "+count+" 题":""} →</button>
            </div>:<div className="ww-paper"><h3 className="text-xl font-semibold">{source==="我的错词"?"暂时没有错词":"还没有可练习的词"}</h3>
            <p className="mt-2 mb-6 text-slate-500">{source==="我的错词"?"答错的词会自动出现在这里。":source==="我的收藏"?"在主题词库里点击 ☆ 收藏，即可单独练习收藏的词。":"可以先在词库挑选想练的单词。"}</p><Button onClick={()=>gallery()}>去选主题</Button></div>}
          </div>
        </section>:<Card>{current?<div className="mx-auto max-w-2xl space-y-5" onKeyDown={e=>{
        if(e.key==="Enter"&&(e.repeat||e.nativeEvent.isComposing||e.nativeEvent.keyCode===229))e.preventDefault()
      }}>
        <div className={row+" justify-between text-sm text-slate-600"}><span>{practiceMode}　{index+1} / {round.length}</span>{save(current)}<button onClick={()=>gallery()}>重新选词</button></div>
        <progress className="w-full h-1 accent-blue-600" value={index+(grade!==null?1:0)} max={round.length}/>
        <h2 className="break-words py-3 text-2xl font-bold">{english?current.term:current.meaning_zh}</h2>
        {spell?<form key={current.id} className={row} onSubmit={e=>{e.preventDefault();submitWord(answer,norm(answer)===norm(current.term))}}><input autoFocus disabled={grade!==null} className={field+" flex-1"} aria-label="拼写英文" placeholder="输入英文" autoComplete="off" spellCheck={false} value={answer} onChange={e=>setAnswer(e.target.value)}/><button className={chip(true)} disabled={!answer.trim()||grade!==null}>检查拼写</button></form>:
        <div className="grid gap-3">{choices.map((e,i)=><button key={e.id} disabled={grade!==null} onClick={()=>submitWord(labelFor(e),e.id===current.id)} className={"rounded-xl border p-4 text-left text-sm "+(grade===null?"border-slate-200 hover:border-blue-500 hover:bg-blue-50":e.id===current.id?"border-green-600 bg-green-50 text-green-900":answer===labelFor(e)?"border-rose-500 bg-rose-50":"border-slate-100 text-slate-500")}><b className="mr-4">{"ABCD"[i]}</b>{labelFor(e)}</button>)}</div>}
        {grade!==null&&<div role="status" className="space-y-3"><b className={grade?"text-green-700":"text-rose-700"}>{grade?"回答正确":"回答错误，已加入我的错词"}</b><p>{current.term} · {current.meaning_zh}</p><p>{current.example_sentence}</p><p className="text-sm text-slate-500">{current.example_translation_zh}</p><button ref={nextWordButton} type="button" className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600" onClick={advanceWord}>{index+1===round.length?"查看结果":"下一题 →"}</button><span className="ml-3 text-xs text-slate-500">按 Enter 继续</span></div>}
      </div>:<><h2 className="mb-5 text-xl font-bold">本轮答对 {round.length-mistakes.length} / {round.length} 题</h2><div className={row}>{mistakes.length>0&&<Button onClick={()=>beginWords(round.filter(e=>mistakes.includes(e.id)))}>只练本轮错词</Button>}<Button variant="secondary" onClick={()=>beginWords(round)}>再练这组</Button><Button variant="secondary" onClick={()=>gallery()}>重新选词</Button></div>{showList(round.filter(e=>mistakes.includes(e.id)),true)}</>}
      </Card>}</>}
      </>}
    </>;
  };
  const Notebook = () => <>
    <Heading title="我的词汇与语法本" subtitle="从作文中积累表达，并针对反复出现的问题进行复习。" />
    <div className="grid gap-4 xl:grid-cols-2"><Card><div className="flex justify-between"><div><h2 className="font-semibold text-slate-900">My Vocabulary · 词汇本</h2><p className="mt-1 text-xs text-slate-400">演示词汇记录</p></div><Button variant="secondary" onClick={() => setToast("添加词汇功能将在数据库接入后启用。")}>＋ 添加词汇</Button></div><div className="mt-4 space-y-3">{[{
            w: "significant",
            m: "显著的；重要的",
            c: "a significant increase / difference",
            e: "There was a significant increase in the proportion of..."
          }, {
            w: "contribute to",
            m: "促成；导致；有助于",
            c: "contribute to economic growth",
            e: "Several factors contribute to this development."
          }, {
            w: "in the long term",
            m: "从长远来看",
            c: "beneficial in the long term",
            e: "This policy may be beneficial in the long term."
          }].map(v => <div key={v.w} className="rounded-xl border border-slate-100 p-4"><b className="text-slate-900">{v.w}</b><p className="mt-1 text-xs text-slate-500">{v.m}</p><p className="mt-3 text-xs font-medium text-blue-700">{v.c}</p><p className="mt-1 text-xs text-slate-500">{v.e}</p></div>)}</div></Card><Card><div className="flex justify-between"><div><h2 className="font-semibold text-slate-900">My Grammar · 语法错误本</h2><p className="mt-1 text-xs text-slate-400">高频错误分类</p></div><Button variant="secondary" onClick={() => setToast("语法专项练习将在 AI 模块接入后启用。")}>开始复习</Button></div><div className="mt-4 space-y-3">{[{
            n: "主谓一致",
            e: "Subject-verb Agreement",
            c: 4
          }, {
            n: "冠词",
            e: "Articles",
            c: 3
          }, {
            n: "介词",
            e: "Prepositions",
            c: 2
          }, {
            n: "句子结构",
            e: "Sentence Structure",
            c: 2
          }].map(g => <div key={g.n} className="flex justify-between rounded-xl bg-slate-50 p-4"><div><b className="text-sm text-slate-800">{g.n}</b><p className="mt-1 text-xs text-slate-400">{g.e}</p></div><Pill tone={g.c >= 4 ? "amber" : "slate"}>出现 {g.c} 次</Pill></div>)}</div></Card></div>
  </>;
  const Progress = () => <>
    <Heading title="成绩分析" subtitle="根据当前浏览器保存的真实 AI 批改报告计算。分数仅供练习参考。" />
    <div className="grid gap-4 sm:grid-cols-3">{[{
        label: "Overall 平均估分",
        reviews: gradedEssays
      }, {
        label: "Task 1 平均估分",
        reviews: gradedEssays.filter(entry => entry.item.task_type === "Task 1")
      }, {
        label: "Task 2 平均估分",
        reviews: gradedEssays.filter(entry => entry.item.task_type === "Task 2")
      }].map(({
        label,
        reviews
      }) => <Card key={label}><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold">{averageBand(reviews.map(entry => entry.report.overall))}</p><p className="mt-1 text-xs text-slate-500">{reviews.length} 篇已批改</p></Card>)}</div>
    <Card className="mt-5"><h2 className="font-semibold">四项能力表现</h2><div className="mt-4 space-y-4">
      {progressCriteria.map(({
          label,
          names
        }) => {
          const scores = gradedEssays.flatMap(({
            report
          }) => report.criteria.filter(item => names.includes(item.name)).map(item => item.band));
          const average = averageBand(scores);
          return <div key={label}><div className="flex justify-between gap-2 text-sm"><span>{label}</span><b>{average}</b></div>
          <div className="mt-2 h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-500" style={{
                width: scores.length ? Number(average) / 9 * 100 + "%" : "0%"
              }} /></div></div>;
        })}
    </div></Card>
    <ReviewHistory />
  </>;
  const Landing = () => <div className="min-h-screen bg-white"><header className="flex items-center justify-between border-b border-slate-100 px-6 py-5 md:px-12"><button onClick={() => setPage("dashboard")} className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 font-bold text-white">W</span><b className="text-lg text-slate-900">WriteWise</b></button><Pill tone="blue">无需注册 · 免费使用</Pill></header><main className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-2"><div><Pill tone="blue">FREE IELTS WRITING LEARNING PLATFORM</Pill><h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-slate-900 md:text-5xl">让每一次写作，<br /><span className="text-blue-600">都成为进步。</span></h1><p className="mt-6 max-w-xl text-base leading-8 text-slate-500">免费的雅思写作练习平台。无需注册或登录，直接开始练习，作文自动保存在当前设备。</p><div className="mt-8 flex flex-wrap gap-3"><Button onClick={() => setPage("practice")}>立即开始练习 →</Button><Button variant="secondary" onClick={() => setPage("myEssays")}>查看我的作文</Button></div><div className="mt-8 flex flex-wrap gap-5 text-xs text-slate-400"><span>✓ Academic + General</span><span>✓ Task 1 + Task 2</span><span>✓ 永久免费</span></div></div><div className="rounded-3xl border border-slate-200 bg-slate-50 p-5"><Card><div className="flex justify-between"><b className="text-slate-900">开始写作</b><Pill tone="green">免注册</Pill></div><p className="mt-4 text-sm leading-6 text-slate-500">选择题型、开始计时、写下你的作文。你可以随时回来继续编辑。</p><Button className="mt-5 w-full" onClick={() => setPage("practice")}>开始免费练习</Button></Card></div></main><footer className="border-t border-slate-100 px-6 py-6 text-center text-xs text-slate-400">WriteWise · 免费雅思写作学习平台</footer></div>;
  const AdminPanel = () => {
    const selectedRow = adminRows.find(row => row.id === adminSelectedRowId) || null;
    const payload = selectedRow?.payload || {};
    const safeSourceUrl = (() => {
      try {
        const parsed = new URL(String(payload.source_url || ""));
        return parsed.protocol === "https:" ? parsed.href : null;
      } catch {
        return null;
      }
    })();
    const pendingCount = adminRows.filter(row => row.status === "pending_review").length;
    const issueCount = adminRows.filter(row => row.status === "invalid" || row.status === "duplicate").length;
    const approvedCount = adminRows.filter(row => row.status === "approved").length;
    const validPreviewCount = adminPreview.filter(row => row.errors.length === 0).length;
    const previewIssueCount = adminPreview.length - validPreviewCount;
    const loadImportFile = async (file: File | null) => {
      if (!file) return;
      setAdminImportError("");
      setAdminImportFileName(file.name);
      try {
        const rows = parseQuestionImportFile(await file.text(), file.name);
        if (!rows.length) throw new Error("文件中没有可导入的题目记录。");
        if (rows.length > 500) throw new Error("单个导入批次最多支持 500 条记录。");
        const preview = buildQuestionImportPreview(rows, {
          source_kind: adminSourceKind,
          source_name: adminSourceName,
          source_edition: adminSourceEdition
        }, catalogCategories, catalogQuestions);
        setAdminPreview(preview);
      } catch (error) {
        setAdminPreview([]);
        setAdminImportError(error instanceof Error ? error.message : "文件解析失败。");
      }
    };
    const downloadTemplate = (format: "csv" | "json") => {
      const headers = ["exam_type", "task_type", "category_slug", "topic", "question_type", "title", "prompt", "instructions", "difficulty", "suggested_minutes", "minimum_words", "source_kind", "source_name", "source_url", "source_edition", "source_page", "question_number", "book_volume", "edition_type", "test_number", "rights_status", "licence_note", "verification_status"];
      const content = format === "csv" ? headers.join(",") + "\r\n" : JSON.stringify({
        records: []
      }, null, 2);
      const blob = new Blob([content], {
        type: format === "csv" ? "text/csv;charset=utf-8" : "application/json;charset=utf-8"
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = format === "csv" ? "writewise-question-import-template.csv" : "writewise-question-import-template.json";
      anchor.click();
      URL.revokeObjectURL(url);
    };
    const submitImportBatch = async () => {
      if (!adminSession || !adminPreview.length) return;
      const proceed = window.confirm("确认提交 " + adminPreview.length + " 条记录？其中 " + validPreviewCount + " 条通过初步检查，" + previewIssueCount + " 条存在重复或格式问题。所有新题都会先进入审核队列，不会直接发布。");
      if (!proceed) return;
      setAdminImportBusy(true);
      setAdminImportError("");
      try {
        const result = await requestQuestionBankAdmin<{
          batch_id: string;
          total_rows: number;
          pending_review: number;
          duplicates: number;
          invalid: number;
        }>(adminSession.access_token, {
          action: "import",
          file_name: adminImportFileName,
          source_kind: adminSourceKind,
          source_name: adminSourceName,
          source_edition: adminSourceEdition,
          records: adminPreview.map(item => ({
            ...item.record,
            source_kind: item.record.source_kind || adminSourceKind,
            source_name: item.record.source_name || adminSourceName,
            source_edition: item.record.source_edition || adminSourceEdition,
            verification_status: "unverified"
          }))
        });
        setToast("导入批次已创建：" + result.pending_review + " 条待审核，" + result.duplicates + " 条重复，" + result.invalid + " 条格式异常。");
        setAdminPreview([]);
        setAdminImportFileName("");
        setAdminTab("review");
        await refreshAdminQueue();
      } catch (error) {
        setAdminImportError(error instanceof Error ? error.message : "提交导入批次失败。");
      } finally {
        setAdminImportBusy(false);
      }
    };
    const reviewSelectedRow = async (decision: "approve" | "reject") => {
      if (!adminSession || !selectedRow) return;
      try {
        await requestQuestionBankAdmin(adminSession.access_token, {
          action: "review_row",
          row_id: selectedRow.id,
          decision,
          verification_status: selectedRow.payload.source_kind === "official_sample" ? "officially_verified" : adminVerificationStatus,
          review_note: adminReviewNote
        });
        setToast(decision === "approve" ? "来源核验已通过。发布仍需单独确认。" : "该记录已退回。");
        await refreshAdminQueue();
      } catch (error) {
        setAdminQueueError(error instanceof Error ? error.message : "审核操作失败。");
      }
    };
    const publishSelectedRow = async () => {
      if (!adminSession || !selectedRow || selectedRow.status !== "approved") return;
      const proceed = window.confirm("确认将这条已核验记录正式发布到题库？");
      if (!proceed) return;
      try {
        const result = await requestQuestionBankAdmin<{
          question_id: string;
        }>(adminSession.access_token, {
          action: "publish_row",
          row_id: selectedRow.id
        });
        setToast("题目已发布。记录编号：" + result.question_id);
        await refreshAdminQueue();
      } catch (error) {
        setAdminQueueError(error instanceof Error ? error.message : "发布失败。");
      }
    };
    if (!adminAuthReady) {
      return <Card><p className="text-sm text-slate-500">正在检查管理员登录状态…</p></Card>;
    }
    if (!adminSession) {
      return <>
        <Heading title="WriteWise 管理后台" subtitle="管理员登录后才能导入题目、核验来源和发布题库内容。" />
        <Card className="mx-auto max-w-xl">
          <div className="mb-5 flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold text-white">W</span><div><h2 className="font-semibold text-slate-900">管理员安全登录</h2><p className="text-xs text-slate-500">使用已获授权的 WriteWise 管理员账号</p></div></div>
          <form onSubmit={event => {
            event.preventDefault();
            void (adminCreateMode ? handleAdminSignup() : handleAdminLogin());
          }} className="space-y-4">
            <div><label htmlFor="writewise-admin-email" className="mb-1.5 block text-xs font-semibold text-slate-600">获授权管理员邮箱</label><input id="writewise-admin-email" type="email" autoComplete="username" required readOnly value={adminEmail} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-600 outline-none" /></div>
            <div><label htmlFor="writewise-admin-password" className="mb-1.5 block text-xs font-semibold text-slate-600">{adminCreateMode ? "设置管理员密码" : "管理员密码"}</label><input id="writewise-admin-password" type="password" autoComplete={adminCreateMode ? "new-password" : "current-password"} minLength={adminCreateMode ? 8 : undefined} required value={adminPassword} onChange={event => setAdminPassword(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" placeholder={adminCreateMode ? "至少 8 位" : "输入管理员账号密码"} /></div>
            {adminCreateMode && <div><label htmlFor="writewise-admin-password-confirm" className="mb-1.5 block text-xs font-semibold text-slate-600">再次确认密码</label><input id="writewise-admin-password-confirm" type="password" autoComplete="new-password" minLength={8} required value={adminPasswordConfirm} onChange={event => setAdminPasswordConfirm(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" placeholder="再次输入相同密码" /></div>}
            {adminSignupMessage && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm leading-6 text-emerald-800">{adminSignupMessage}</div>}
            {adminLoginError && <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-800">{adminLoginError}</div>}
            <Button className="w-full" disabled={adminLoginBusy || adminSignupBusy}>{adminLoginBusy || adminSignupBusy ? "正在处理…" : adminCreateMode ? "创建管理员账号" : "安全登录"}</Button>
          </form>
          <button type="button" onClick={() => {
            setAdminCreateMode(!adminCreateMode);
            setAdminPassword("");
            setAdminPasswordConfirm("");
            setAdminLoginError("");
            setAdminSignupMessage("");
          }} className="mt-4 w-full text-center text-xs font-semibold text-blue-700 hover:text-blue-900">{adminCreateMode ? "已有账号？返回登录" : "首次使用？创建管理员账号"}</button>
          <div className="mt-5 rounded-xl bg-slate-50 p-4 text-xs leading-6 text-slate-500">
            首次使用时请在此创建密码，并通过邮箱确认链接验证邮箱。只有验证通过的指定邮箱才能进入管理后台。密码只发送给 Supabase Auth，管理员访问令牌仅保存在当前标签页会话中；服务端每次都会重新检查管理员白名单。
          </div>
        </Card>
      </>;
    }
    return <>
      <Heading title="题库管理后台" subtitle={(adminSession.user.role === "owner" ? "最高管理员：" : "管理员：") + (adminSession.user.email || "已验证账号") + " · 所有新导入记录默认处于 unverified 状态。"} action={<Button variant="secondary" onClick={() => void handleAdminLogout()}>退出管理员</Button>} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Card><p className="text-xs text-slate-500">待核验</p><p className="mt-2 text-3xl font-bold text-slate-900">{pendingCount}</p></Card>
        <Card><p className="text-xs text-slate-500">格式异常 / 重复</p><p className="mt-2 text-3xl font-bold text-slate-900">{issueCount}</p></Card>
        <Card><p className="text-xs text-slate-500">已核验待发布</p><p className="mt-2 text-3xl font-bold text-slate-900">{approvedCount}</p></Card>
      </div>
      <div className="mt-5 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {([["import", "批量导入"], ["review", "来源审核"], ["history", "导入记录"]] as const).map(([id, label]) => <button key={id} onClick={() => setAdminTab(id)} className={"rounded-xl px-4 py-2.5 text-sm font-semibold " + (adminTab === id ? "bg-blue-600 text-white" : "bg-white text-slate-600 hover:bg-slate-100")}>{label}</button>)}
        <button onClick={() => void refreshAdminQueue()} className="ml-auto rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">↻ 刷新</button>
      </div>
      {adminQueueError && <div role="alert" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{adminQueueError}</div>}
      {adminTab === "import" && <div className="mt-5 grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <h2 className="font-semibold text-slate-900">创建导入批次</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">支持 CSV / JSON。请先下载模板，按字段填写后上传。导入不会直接发布题目。</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => downloadTemplate("csv")}>下载 CSV 模板</Button>
            <Button variant="secondary" onClick={() => downloadTemplate("json")}>下载 JSON 模板</Button>
          </div>
          <div className="mt-5 space-y-3">
            <div><label className="mb-1 block text-xs font-semibold text-slate-600">来源题库</label><select value={adminSourceKind} onChange={event => setAdminSourceKind(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="cambridge">Cambridge IELTS</option><option value="official_sample">IELTS 官方样题</option><option value="other_source">其他来源 / 已授权题目</option><option value="writewise_original">WriteWise 原创题</option><option value="user_contributed">用户提供题目</option></select></div>
            <div><label className="mb-1 block text-xs font-semibold text-slate-600">来源名称</label><input value={adminSourceName} onChange={event => setAdminSourceName(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" placeholder="例如：Cambridge IELTS / IELTS official" /></div>
            <div><label className="mb-1 block text-xs font-semibold text-slate-600">来源版本 / 年份 / 版次</label><input value={adminSourceEdition} onChange={event => setAdminSourceEdition(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" placeholder="例如：Book 19 Academic / 2025 edition" /></div>
            <div><label className="mb-1 block text-xs font-semibold text-slate-600">选择文件</label><input type="file" accept=".csv,.json,text/csv,application/json" onChange={event => void loadImportFile(event.target.files?.[0] || null)} className="block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blue-700" /><p className="mt-1 text-xs text-slate-400">单次最多 500 条记录 · 仅接受 CSV / JSON</p></div>
          <details className="mt-3 rounded-xl bg-slate-50 p-3">
            <summary className="cursor-pointer text-xs font-semibold text-slate-600">查看可用 category_slug 分类代码</summary>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">{catalogCategories.map(category => <div key={category.id} className="rounded-lg bg-white px-3 py-2"><p className="text-xs font-semibold text-slate-700">{category.name_zh}</p><p className="mt-0.5 break-all font-mono text-[10px] text-slate-400">{category.slug}</p></div>)}</div>
          </details>
          </div>
          {adminImportFileName && <p className="mt-3 text-xs text-slate-500">当前文件：<b>{adminImportFileName}</b></p>}
          {adminImportError && <div role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs leading-5 text-rose-700">{adminImportError}</div>}
          <div className="mt-5 rounded-xl bg-amber-50 p-4 text-xs leading-6 text-amber-900">
            <b>版权与核验规则</b><br />
            metadata_only 只能导入来源索引，不得填写或上传复制的题目正文。licensed / user_supplied 必须附授权说明。所有新记录都会先标记为 unverified，审核通过后仍需单独发布。
          </div>
          <Button className="mt-5 w-full" disabled={!adminPreview.length || adminImportBusy} onClick={() => void submitImportBatch()}>{adminImportBusy ? "正在提交…" : "提交导入批次"}</Button>
        </Card>
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-slate-900">导入前预览</h2><p className="mt-1 text-xs text-slate-500">先检查题目字段、分类、版权状态和重复记录。</p></div>{adminPreview.length > 0 && <Pill tone={previewIssueCount ? "amber" : "green"}>{validPreviewCount} 条可进入审核 · {previewIssueCount} 条需处理</Pill>}</div>
          {!adminPreview.length ? <div className="mt-8 rounded-xl border border-dashed border-slate-200 px-4 py-12 text-center"><p className="text-sm font-medium text-slate-600">尚未选择导入文件</p><p className="mt-2 text-xs text-slate-400">上传 CSV / JSON 后，这里会显示逐条预检结果。</p></div> : <div className="mt-4 max-h-[620px] space-y-2 overflow-auto pr-1">{adminPreview.map(item => <div key={item.rowNumber} className="rounded-xl border border-slate-200 p-3">
                <div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><p className="text-[11px] text-slate-400">第 {item.rowNumber} 行 · {item.record.exam_type} · {item.record.task_type}</p><p className="mt-1 break-words text-sm font-semibold text-slate-800">{item.record.title || "（缺少标题）"}</p><p className="mt-1 text-xs text-slate-500">{item.record.source_name || adminSourceName} · {item.record.source_edition || adminSourceEdition}</p></div><Pill tone={item.errors.length ? "amber" : "green"}>{item.duplicate ? "重复" : item.errors.length ? "需修正" : "初检通过"}</Pill></div>
                {item.errors.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-amber-800">{item.errors.map((error, index) => <li key={index}>{error}</li>)}</ul>}
              </div>)}</div>}
        </Card>
      </div>}
      {adminTab === "review" && <div className="mt-5 grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <div className="flex items-center justify-between"><h2 className="font-semibold text-slate-900">待审核记录</h2><Pill>{adminRows.length} 条</Pill></div>
          {adminQueueLoading ? <p className="py-10 text-center text-sm text-slate-400">正在加载审核队列…</p> : adminRows.length === 0 ? <div className="py-12 text-center"><p className="text-sm font-medium text-slate-600">当前没有待处理记录</p><p className="mt-2 text-xs text-slate-400">新导入批次会显示在这里。</p></div> : <div className="mt-4 max-h-[700px] space-y-2 overflow-auto pr-1">{adminRows.map(row => {
              const tone = row.status === "approved" ? "green" : row.status === "invalid" || row.status === "duplicate" ? "amber" : "blue";
              const label = row.status === "pending_review" ? "待核验" : row.status === "approved" ? "已核验 · 待发布" : row.status === "invalid" ? "格式异常" : row.status === "duplicate" ? "重复记录" : row.status === "rejected" ? "已退回" : "已发布";
              return <button key={row.id} onClick={() => {
                setAdminSelectedRowId(row.id);
                setAdminReviewNote(row.review_note || "");
                setAdminVerificationStatus(row.payload.source_kind === "official_sample" ? "officially_verified" : "source_checked");
              }} className={"w-full rounded-xl border p-3 text-left transition " + (adminSelectedRowId === row.id ? "border-blue-300 bg-blue-50/60" : "border-slate-200 hover:bg-slate-50")}>
                <div className="flex items-start justify-between gap-2"><span className="min-w-0 break-words text-sm font-semibold text-slate-800">{row.payload.title || "（无标题）"}</span><Pill tone={tone}>{label}</Pill></div>
                <p className="mt-1 text-xs text-slate-500">{row.payload.source_name} · {row.payload.source_edition}</p>
                <p className="mt-1 text-[11px] text-slate-400">批次行 {row.row_number} · {new Date(row.created_at).toLocaleString()}</p>
              </button>;
            })}</div>}
        </Card>
        <Card>
          {!selectedRow ? <div className="py-12 text-center text-sm text-slate-400">选择左侧记录查看来源、版权和核验信息。</div> : <>
              <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-slate-400">来源审核 · 第 {selectedRow.row_number} 行</p><h2 className="mt-1 break-words text-lg font-bold text-slate-900">{payload.title || "（无标题）"}</h2></div><Pill tone={selectedRow.status === "approved" ? "green" : selectedRow.status === "invalid" || selectedRow.status === "duplicate" ? "amber" : "blue"}>{selectedRow.status}</Pill></div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {[["来源类型", payload.source_kind], ["来源名称", payload.source_name], ["版本 / 版次", payload.source_edition], ["考试 / Task", (payload.exam_type || "") + " · " + (payload.task_type || "")], ["题型", payload.question_type], ["版权状态", payload.rights_status], ["来源页码", payload.source_page || "—"], ["题目编号", payload.question_number || "—"], ["Book / Test", payload.book_volume ? "Book " + payload.book_volume + " · Test " + (payload.test_number || "—") : "—"], ["导入核验状态", payload.verification_status || "unverified"]].map(([label, value]) => <div key={label} className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-medium text-slate-800">{value || "—"}</p></div>)}
              </div>
              {safeSourceUrl && <p className="mt-4 break-all text-xs"><span className="text-slate-500">来源链接：</span><a href={safeSourceUrl} target="_blank" rel="noreferrer" className="font-semibold text-blue-700 underline">{safeSourceUrl}</a></p>}
              {payload.licence_note && <div className="mt-3 rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-400">授权说明</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{payload.licence_note}</p></div>}
              {payload.rights_status === "metadata_only" ? <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">Metadata-only：只发布来源索引和题目定位信息，不保存或展示原题全文。</div> : payload.prompt && <div className="mt-4 rounded-xl bg-slate-50 p-4"><p className="text-[11px] font-semibold text-slate-400">题目内容（仅供获授权审核人员核对）</p><p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">{payload.prompt}</p></div>}
              {selectedRow.validation_errors?.length > 0 && <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3"><p className="text-xs font-semibold text-amber-900">预检问题</p><ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-amber-800">{selectedRow.validation_errors.map((error, index) => <li key={index}>{error}</li>)}</ul></div>}
              <div className="mt-5"><label className="mb-1.5 block text-xs font-semibold text-slate-600">审核备注</label><textarea value={adminReviewNote} onChange={event => setAdminReviewNote(event.target.value)} rows={3} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-400" placeholder="记录来源核验方式、授权凭证位置或退回原因…" /></div>
              {selectedRow.status === "pending_review" && <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0"><label className="mb-1 block text-xs font-semibold text-slate-600">核验等级</label><select value={payload.source_kind === "official_sample" ? "officially_verified" : adminVerificationStatus} disabled={payload.source_kind === "official_sample"} onChange={event => setAdminVerificationStatus(event.target.value as "source_checked" | "officially_verified")} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"><option value="source_checked">来源已核对</option><option value="officially_verified">官方来源已验证</option></select></div>
                <div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => void reviewSelectedRow("reject")}>退回</Button><Button onClick={() => void reviewSelectedRow("approve")}>通过核验</Button></div>
              </div>}
              {selectedRow.status === "approved" && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4"><p className="text-sm font-semibold text-emerald-900">来源已核验，等待正式发布</p><p className="mt-1 text-xs text-emerald-800">核验通过和正式发布是两个独立步骤。请再次检查来源、版权状态和分类。</p><Button className="mt-3" onClick={() => void publishSelectedRow()}>正式发布到题库</Button></div>}
              {(selectedRow.status === "invalid" || selectedRow.status === "duplicate") && <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">此记录未通过导入预检，不能直接核验或发布。请修正来源文件后重新导入。</div>}
            </>}
        </Card>
      </div>}
      {adminTab === "history" && <Card className="mt-5">
        <div className="flex items-center justify-between"><h2 className="font-semibold text-slate-900">导入批次历史</h2><Pill>{adminBatches.length} 个批次</Pill></div>
        {adminBatches.length === 0 ? <p className="py-10 text-center text-sm text-slate-400">暂无导入记录。</p> : <div className="mt-4 space-y-3">{adminBatches.map(batch => <div key={batch.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold text-slate-800">{batch.file_name || "未命名导入批次"}</p><p className="mt-1 text-xs text-slate-500">{batch.source_kind || "混合来源"} · {batch.source_edition || "未注明版本"}</p><p className="mt-1 text-[11px] text-slate-400">{new Date(batch.created_at).toLocaleString()}</p></div><Pill tone={batch.status === "completed" ? "green" : batch.status === "partially_completed" ? "amber" : "blue"}>{batch.status}</Pill></div>
              <div className="mt-4 grid grid-cols-4 gap-2 text-center">{[["总数", batch.total_rows], ["初检通过", batch.valid_rows], ["重复", batch.duplicate_rows], ["异常", batch.invalid_rows]].map(([label, value]) => <div key={label} className="rounded-lg bg-slate-50 p-2"><p className="text-[10px] text-slate-400">{label}</p><p className="mt-1 text-sm font-bold text-slate-800">{value}</p></div>)}</div>
            </div>)}</div>}
      </Card>}
    </>;
  };
  const Settings = () => <>
    <Heading title="设置" subtitle="管理写作偏好和本地保存的数据。" />
    <Card className="max-w-2xl">
      <h2 className="font-semibold text-slate-900">使用方式</h2>
      <div className="mt-4 rounded-xl bg-blue-50 p-4"><p className="text-sm font-semibold text-blue-900">游客模式 · 无需注册</p><p className="mt-1 text-xs leading-5 text-blue-800">你的作文自动保存在当前浏览器，不需要邮箱或密码。换设备不会自动同步；清除浏览器数据可能会删除作文，请记得保留备份。</p></div>
      <h2 className="mt-6 font-semibold text-slate-900">学习偏好</h2>
      <div className="mt-4 space-y-4"><div><label className="mb-1 block text-xs text-slate-500">目标写作分数</label><select value={targetBand} onChange={e => setTargetBand(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">{Array.from({length:11},(_,i)=>4+i/2).map(b=><option key={b} value={b}>{b.toFixed(1)}</option>)}</select></div><div><label className="mb-1 block text-xs text-slate-500">默认考试类型</label><select value={exam} onChange={e => setExam(e.target.value as Exam)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><option>Academic</option><option>General Training</option></select></div></div>
      <div className="mt-6 flex flex-wrap gap-2"><Button variant="secondary" onClick={() => {
          const data = JSON.stringify(savedEssays, null, 2);
          const blob = new Blob([data], {
            type: "application/json"
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "writewise-essays-backup.json";
          a.click();
          URL.revokeObjectURL(url);
          setToast("作文备份文件已导出。");
        }}>导出作文备份</Button><Button variant="secondary" onClick={() => setPage("myEssays")}>查看我的作文</Button></div>
      <p className="mt-4 text-xs text-slate-400">已保存作文：{savedEssays.length} 篇。备份文件可以留在电脑里，方便日后恢复。</p>
    </Card>

    <Card className="mt-5 max-w-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-semibold text-slate-900">管理员入口</h2><p className="mt-1 text-xs text-slate-500">题库导入、来源核验和发布仅对获授权管理员开放。</p></div>
        <Button variant="secondary" onClick={() => setPage("admin")}>打开管理后台</Button>
      </div>
    </Card>
  </>;
  if (page === "landing") return Landing();
  return <div className="min-h-screen bg-[#F8FAFC] text-slate-800">{toast && <div role="status" className="fixed inset-x-3 top-3 z-50 sm:left-auto sm:right-5 sm:top-5 sm:max-w-sm rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-lg">{toast}</div>}<div className="flex min-h-screen">{Sidebar()}<div className="min-w-0 flex-1">{Topbar()}<main className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-7 md:px-8 md:py-9">{page === "dashboard" && Dashboard()}{(page === "library" || page === "writewiseBank" || page === "otherBank") && Library()}{page === "task1Learning" && Task1Learning()}{page === "task2Learning" && Task2Learning()}{page === "templateCenter" && TemplateCenter()}{page === "introLab" && IntroLab()}{page === "questionDetail" && QuestionDetail()}{page === "practice" && Practice()}{page === "vocabularyStudio" && VocabularyStudio()}{page === "myEssays" && MyEssays()}{page === "writing" && Writing()}{page === "report" && Report()}{page === "notebook" && Notebook()}{page === "progress" && Progress()}{page === "plan" && Plan()}{page === "settings" && Settings()}{page === "admin" && AdminPanel()}</main><footer className="border-t border-slate-200 bg-white px-5 py-4 text-center text-[11px] text-slate-400">WriteWise · Free IELTS Writing Learning Platform · AI 估分仅供学习参考</footer></div></div></div>;
};