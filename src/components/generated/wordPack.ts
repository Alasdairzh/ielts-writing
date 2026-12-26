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
const fresh=`crime-law|acquit|宣告无罪|acquit a defendant|宣告被告无罪|A jury may acquit a defendant if the evidence is inconclusive.|若证据不足以得出定论，陪审团可能判被告无罪。
crime-law|reintegration|重返社会|support reintegration|帮助重返社会|Training and stable housing can support reintegration after release.|培训和稳定的住所能帮助刑满释放人员重返社会。
crime-law|discretion|自由裁量权|exercise discretion|行使裁量权|Judges need room to exercise discretion in unusual cases.|在特殊案件中，法官需要有行使裁量权的空间。
crime-law|proportionate|相称的|proportionate to the offence|与罪行轻重相称|Penalties should be proportionate to the offence.|刑罚应当与罪行的轻重相称。
environment|sequester|封存；隔离|sequester carbon|固碳|Peatlands sequester carbon as plant material accumulates.|泥炭地通过植物残体的积累封存碳。
environment|biodegradable|可生物降解的|biodegradable packaging|可生物降解包装|Some forms of biodegradable packaging require industrial composting.|部分可降解包装需要工业堆肥处理。
environment|contaminate|污染；使受污染|contaminate groundwater|污染地下水|Leaks from storage tanks can contaminate groundwater.|储罐泄漏可能污染地下水。
environment|replenish|补充；恢复储量|replenish aquifers|补给地下含水层|Rainwater can replenish aquifers where the soil is permeable.|在土壤透水的地区，雨水能够补给地下含水层。
education|scaffolding|教学支架；循序渐进的辅助|provide scaffolding|提供阶段性学习支持|Teachers can provide scaffolding by modelling the first step.|教师可以示范第一步，为学生提供阶段性支持。
education|vocational|职业技能方面的|vocational qualifications|职业资格|Employers may value vocational qualifications as highly as degrees.|雇主可能同样重视职业资格和大学文凭。
education|enrolment|入学人数；注册入学|boost enrolment|提高入学人数|Free school meals can boost enrolment in poorer districts.|免费校餐有助于提高贫困地区的入学人数。
education|curiosity|求知欲；好奇心|spark curiosity|激发好奇心|A surprising experiment can spark curiosity about physics.|出人意料的实验能激发学生对物理的好奇心。
technology|algorithmic|算法的|algorithmic bias|算法偏差|Independent audits can reveal algorithmic bias in hiring tools.|独立审查可以揭示招聘工具中的算法偏差。
technology|surveillance|监控；监视|mass surveillance|大规模监控|Mass surveillance may discourage legitimate public debate.|大规模监控可能抑制正当的公共讨论。
technology|streamline|简化流程|streamline operations|精简业务流程|Shared databases can streamline operations across departments.|共享数据库能简化跨部门业务流程。
technology|compatible|兼容的|compatible with existing systems|与现有系统兼容|New software must be compatible with existing systems.|新软件必须与现有系统兼容。
health|adherence|遵从；坚持|adherence to treatment|治疗依从性|Simpler schedules can improve adherence to treatment.|简化用药安排能够提高治疗依从性。
health|outbreak|疾病暴发|contain an outbreak|控制疫情暴发|Early detection can help contain an outbreak.|及早发现有助于控制疫情暴发。
health|affordability|价格可负担性|improve affordability|提高可负担性|Generic medicines can improve affordability for patients.|仿制药能减轻患者的经济负担。
health|longevity|长寿；寿命|increased longevity|寿命延长|Increased longevity does not always mean more years in good health.|寿命延长并不总意味着健康年数增加。
government|procurement|采购|public procurement|政府采购|Open bidding can make public procurement more transparent.|公开招标能提高政府采购的透明度。
government|redistribute|重新分配|redistribute wealth|重新分配财富|Progressive taxes can redistribute wealth across generations.|累进税可以在代际之间重新分配财富。
government|mandate|授权；委托|a public mandate|公众授权|The council sought a public mandate for the reform.|市议会为改革寻求公众授权。
government|decentralisation|权力下放|fiscal decentralisation|财政分权|Fiscal decentralisation gives local authorities greater control over spending.|财政分权让地方政府对支出拥有更大自主权。
society|solidarity|团结互助|intergenerational solidarity|代际互助|Shared housing can strengthen intergenerational solidarity.|合住可以加强不同世代之间的互助。
society|alienation|疏离感|social alienation|社会疏离感|Long periods without work can lead to social alienation.|长期失业可能导致社会疏离感。
society|discrimination|歧视|combat discrimination|抵制歧视|Clear hiring criteria help combat discrimination.|明确的招聘标准有助于抵制歧视。
society|caregiver|照护者|unpaid caregivers|无偿照护者|Unpaid caregivers often reduce their working hours.|无偿照护者往往会缩短工作时间。
work-economy|recession|经济衰退|a prolonged recession|长期经济衰退|A prolonged recession can delay investment in new equipment.|长期经济衰退可能使企业推迟投资新设备。
work-economy|apprenticeship|学徒培训|a paid apprenticeship|有薪学徒培训|A paid apprenticeship allows trainees to earn while they learn.|有薪学徒培训让学员可以边学边赚。
work-economy|stability|稳定性|job stability|工作稳定性|Parents may value job stability more than a higher salary.|与高薪相比，父母可能更看重工作的稳定性。
work-economy|purchasing power|购买力|erode purchasing power|削弱购买力|Rising prices erode purchasing power when wages remain fixed.|工资不变时，物价上涨会削弱购买力。
media|impartiality|公正性；中立性|editorial impartiality|编辑立场的公正性|Reliance on a single sponsor may threaten editorial impartiality.|依赖单一赞助商可能影响编辑立场的公正性。
media|disclose|披露|disclose sponsorship|披露赞助关系|Influencers should disclose sponsorship in product reviews.|网络博主应在产品测评中披露赞助关系。
media|portrayal|描绘；塑造|media portrayal|媒体呈现方式|The media portrayal of ageing can shape public attitudes.|媒体对老龄化的描绘会影响公众态度。
media|misleading|误导性的|misleading claims|误导性说法|Advertisers should be held responsible for misleading claims.|广告商应对误导性说法负责。
culture|revive|复兴；使恢复活力|revive a language|复兴一门语言|Community classes can help revive a language that few children speak.|社区课程有助于复兴一门很少有孩子使用的语言。
culture|artefact|文物；人工制品|historical artefacts|历史文物|Museums can lend historical artefacts to regional galleries.|博物馆可将历史文物借给地方展馆。
culture|transmission|传承；传递|cultural transmission|文化传承|Storytelling is a powerful means of cultural transmission.|讲故事是文化传承的有效方式。
culture|intangible|非物质的；无形的|intangible cultural heritage|非物质文化遗产|Traditional songs form part of a community’s intangible cultural heritage.|传统歌谣是社区非物质文化遗产的一部分。
transport|pedestrianise|把街道改为步行区|pedestrianise the city centre|将市中心改为步行区|Plans to pedestrianise the city centre have divided local traders.|将市中心改为步行区的计划让当地商户意见不一。
transport|sprawl|无序扩张|urban sprawl|城市蔓延|Urban sprawl increases the distance between homes and workplaces.|城市蔓延拉大了住处和工作地点之间的距离。
transport|connectivity|连通性|improve connectivity|改善交通连通性|New bridges can improve connectivity between rural communities.|新桥可以改善乡村社区之间的交通联系。
transport|bottleneck|瓶颈；堵点|a traffic bottleneck|交通堵点|A narrow bridge can become a traffic bottleneck at rush hour.|一座窄桥在高峰时段可能成为交通堵点。
globalisation|protectionism|贸易保护主义|a rise in protectionism|贸易保护主义抬头|A rise in protectionism may increase the cost of imported parts.|贸易保护主义抬头可能推高进口零件成本。
globalisation|multinational|跨国的|multinational corporations|跨国公司|Multinational corporations often source components from several countries.|跨国公司通常从多个国家采购零部件。
globalisation|liberalisation|自由化|trade liberalisation|贸易自由化|Trade liberalisation can expose smaller firms to stronger competition.|贸易自由化可能使小企业面临更激烈的竞争。
globalisation|interconnected|相互关联的|interconnected markets|相互联系的市场|A local shortage can affect prices across interconnected markets.|局部短缺会影响多个相互联系的市场的价格。
task1-trends|plummet|骤降|plummet to a low of|暴跌至低点|Sales plummeted to a low of 300 units in May.|五月销量骤降至三百件的低点。
task1-trends|surge|激增|a sudden surge in|突然大幅增加|There was a sudden surge in demand in June.|六月需求突然激增。
task1-trends|stabilise|趋于稳定|stabilise at around|稳定在约某一数值|The figure stabilised at around 40% after 2015.|该比例在2015年后稳定在约40%。
task1-trends|gradual|逐渐的|a gradual decline in|逐步下降|The graph shows a gradual decline in coal use.|图中煤炭使用量逐渐下降。
task1-comparisons|exceed|超过|exceed the figure for|超过某项的数值|Spending on food exceeded the figure for clothing by £40.|食品支出比服装支出高四十英镑。
task1-comparisons|negligible|微不足道的|a negligible difference|微小的差异|There was a negligible difference between the two regions.|两地之间的差异微乎其微。
task1-comparisons|comparable|相近的；可比较的|broadly comparable|大致相当|The figures for France and Italy were broadly comparable.|法国与意大利的数据大致相当。
task1-comparisons|narrow|缩小；变窄|narrow the gap|缩小差距|The gap narrowed from eight to three percentage points.|差距从八个百分点缩小到三个百分点。
task2-syntax|although|虽然；尽管|although it is true that|尽管……确实如此|Although it is true that cars offer flexibility, they also take up valuable urban space.|汽车固然出行灵活，却也占用了宝贵的城市空间。
task2-syntax|unless|除非；如果不|unless measures are taken|除非采取措施|Unless measures are taken, rents may continue to rise.|除非采取措施，否则租金可能继续上涨。
task2-syntax|whereas|然而；用于对照|whereas others argue that|而另一些人认为|Some favour higher taxes, whereas others argue that spending should fall.|有人支持加税，而另一些人主张削减支出。
task2-syntax|provided|假如；以……为条件|provided that|只要；在……前提下|Remote work can improve productivity provided that staff have adequate support.|只要员工得到充分支持，远程办公就能提高生产率。`
export function expand<T extends {term:string}>(base:T[],topics:{id:string,slug:string}[]){
 const seen=new Set(base.map(e=>e.term.toLowerCase()))
 const additions=[...rows.split("\n"),...fresh.split("\n")].flatMap((row,index)=>{
 const isNew=index>=rows.split("\n").length
 const [slug,word,meaning,phrase,translation,example_sentence,example_translation_zh]=row.split("|")
 const topic_id=topics.find(t=>t.slug===slug)?.id
 if(!topic_id)return []
 return [word,phrase].flatMap((term,i)=>{
 if(seen.has(term.toLowerCase()))return []
 seen.add(term.toLowerCase())
 return [{id:(isNew?'ww25-':'ww23-')+term,term,topic_id,meaning_zh:i?translation:meaning,entry_type:i||term.includes(' ')?'phrase':'word',subtopic:isNew?'写作进阶 03':'写作进阶 02',example_sentence,example_translation_zh,collocations:[phrase],synonyms:[],usage_notes_zh:phrase+' · '+translation,definition_en:null,part_of_speech:null,ipa:null,target_band:null,sort_order:900}]
 })
 })
 return [...base,...additions]
}
