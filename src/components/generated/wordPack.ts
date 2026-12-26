export type Pair=[string,string]
export type Definition={term:string;zh:string;pos:string;usage:string;example:Pair;phrases:Pair[];syn:Pair[];ant:Pair[];line:Pair}
export const fragile:Definition={
 term:"fragile",zh:"易碎的；脆弱的；不稳固的",pos:"adjective · 形容词",
 usage:"形容物品时指容易破碎，形容生态、经济或关系时强调经不起冲击。形容人容易受到伤害，常用 vulnerable to，不能直接把 fragile 换进这个搭配。",
 example:["Even a small rise in water temperature can damage a fragile coral reef.","水温即使只上升一点，也可能破坏脆弱的珊瑚礁。"],
 phrases:[["a fragile ecosystem","脆弱的生态系统"],["a fragile recovery","尚不稳固的复苏"],["a fragile truce","随时可能破裂的停战协议"],["fragile goods","易碎品"]],
 syn:[["delicate","娇嫩的、易损的，侧重需要小心呵护"],["vulnerable","易受伤害的，常接 to 表示威胁来源"],["brittle","硬而易碎的，常用于玻璃等材料"],["precarious","不稳固的，常用于生计或处境"]],
 ant:[["robust","强健的，能承受冲击的"],["resilient","受冲击后能恢复的"],["sturdy","坚固耐用的，多形容实物"]],
 line:["Where local livelihoods depend on a fragile ecosystem, protecting biodiversity is also a way of protecting jobs.","在当地居民依靠脆弱生态系统谋生的地区，保护生物多样性也是在保护就业。"]
}
const rows=`environment|fragile|脆弱的|a fragile ecosystem|脆弱的生态系统|A single road can split a fragile ecosystem in two.|一条道路就可能把脆弱的生态系统一分为二。
environment|restore|恢复；修复|restore wetlands|修复湿地|Towns can restore wetlands to reduce flood damage.|城镇可以通过修复湿地减少洪灾损失。
environment|deplete|耗尽；大量消耗|deplete reserves|消耗储备|Water-intensive crops can deplete reserves during a drought.|干旱期间，高耗水作物会大量消耗储备水源。
environment|mitigate|减轻不利影响|mitigate climate risks|降低气候风险|Coastal forests help mitigate climate risks.|沿海森林有助于降低气候风险。
crime-law|lenient|宽大的；从轻的|a lenient sentence|从轻的判决|A lenient sentence may be justified for a minor first offence.|对于初次轻微犯罪，从轻判决可能有合理依据。
crime-law|deter|威慑；阻止|deter potential offenders|威慑潜在犯罪者|Better lighting may deter potential offenders.|改善照明或许能威慑潜在犯罪者。
crime-law|prosecute|提起公诉|prosecute offenders|起诉违法者|Without reliable evidence it is difficult to prosecute offenders.|没有可靠证据就很难起诉违法者。
crime-law|impartial|公正的；不偏袒的|an impartial hearing|公正的听证|Both sides are entitled to an impartial hearing.|双方都有权获得公正的听证。
education|autonomy|自主权|learner autonomy|学习者自主性|Allowing pupils to choose their reading promotes learner autonomy.|允许学生选择读物有助于培养学习自主性。
education|equip|使具备|equip students with practical skills|使学生掌握实用技能|Short placements can equip students with practical skills.|短期实习能使学生掌握实用技能。
technology|obsolete|过时的|obsolete equipment|淘汰的设备|Schools often lack funds to replace obsolete equipment.|学校往往缺乏更换老旧设备的资金。
technology|bridge|弥合|bridge the digital divide|缩小数字鸿沟|Affordable broadband can help bridge the digital divide.|价格合理的宽带有助于缩小数字鸿沟。
health|chronic|慢性的|chronic illness|慢性病|Flexible hours help people with chronic illness stay in work.|弹性工时有助于慢性病患者继续工作。
health|alleviate|缓解|alleviate pressure on hospitals|减轻医院压力|Local clinics can alleviate pressure on hospitals.|社区诊所可以减轻医院压力。
government|allocate|分配；拨出|allocate funds|拨付资金|Councils should allocate funds according to local needs.|地方议会应根据当地需求拨款。
government|enforce|强制执行|enforce safety standards|落实安全标准|Inspectors need adequate resources to enforce safety standards.|检查人员需要充足资源来落实安全标准。
society|marginalised|被边缘化的|marginalised groups|边缘群体|Public consultations rarely reach marginalised groups.|公众咨询很少触及边缘群体。
society|foster|促进；培养|foster mutual trust|增进互信|Shared projects can foster mutual trust among neighbours.|共同参与项目可以增进邻里互信。
work-economy|stagnant|停滞的|stagnant wages|停滞不涨的工资|Rising rents and stagnant wages leave tenants little room to save.|租金上涨而工资停滞让租户很难存钱。
work-economy|diversify|使多样化|diversify the economy|推动经济多元化|Investment in local firms can diversify the economy.|投资本地企业可以推动经济多元化。
media|verify|核实|verify a claim|核实某一说法|Reporters should verify a claim before publishing it.|记者应在发布前核实说法。
transport|reliable|可靠的|a reliable bus service|可靠的公交服务|A reliable bus service can reduce car use.|可靠的公交服务可以减少汽车使用。
culture|preserve|保护；保留|preserve local traditions|保留地方传统|Community festivals help preserve local traditions.|社区节日有助于保留地方传统。
globalisation|domestic|国内的|domestic producers|国内生产商|Cheaper imports can put pressure on domestic producers.|低价进口商品可能给国内生产商带来压力。`
export function expand<T extends {term:string}>(base:T[],topics:{id:string,slug:string}[]){
 const seen=new Set(base.map(e=>e.term.toLowerCase()))
 const additions=rows.split("\n").flatMap(row=>{
 const [slug,word,meaning,phrase,translation,example_sentence,example_translation_zh]=row.split("|")
 const topic_id=topics.find(t=>t.slug===slug)?.id
 if(!topic_id)return []
 return [word,phrase].flatMap((term,i)=>{
 if(seen.has(term.toLowerCase()))return []
 seen.add(term.toLowerCase())
 return [{id:'ww23-'+term,term,topic_id,meaning_zh:i?translation:meaning,entry_type:i?'phrase':'word',subtopic:'写作进阶 02',example_sentence,example_translation_zh,collocations:[phrase],synonyms:[],usage_notes_zh:phrase+' · '+translation,definition_en:null,part_of_speech:null,ipa:null,target_band:null,sort_order:900}]
 })
 })
 return [...base,...additions]
}
