const model = "deepseek-flash";
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, apikey",
  "Cache-Control": "no-store",
};
function json(status: number, data: unknown) {
  return Response.json(data, { status, headers });
}
async function readInput(request: Request) {
  if (!request.body) throw new Error("missing_body");
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let body = "";
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(body + decoder.decode());
      size += value.length;
      if (size > 10000) {
        await reader.cancel();
        throw new Error("too_large");
      }
      body += decoder.decode(value, { stream: true });
    }
  } finally { reader.releaseLock(); }
}
const limitMessages: Record<string, string> = {
  browser_cooldown: "请求发送得太快，请等几秒再试。",
  site_cooldown: "当前 AI 请求较多，请稍等一分钟再试。",
  browser_limit: "今天的 10 次作文批改已用完，北京时间零点后可以继续。出题与生成范文另计。",
  daily_limit: "今天的全站批改额度已用完，请明天再试。",
  monthly_budget: "本月 AI 费用预算已用完，请下月再试。",
  monthly_limit: "本月的全站批改额度已用完，请下月再试。",
};
Deno.serve(async request => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return json(405, { error: "method_not_allowed" });
  if (request.headers.get("apikey") !== "sb_publishable_DK_W29C4H_TPh-j964yLew_1bJ_6v8x") return json(401,{message:"请从 WriteWise 生成计划。"});
  let payload;
  try { payload = await readInput(request); } catch { return json(400, { error: "invalid_input", message: "内容太长，或请求格式有误。" }); }

  const {browserId,goal,days,step,minutes,exam,mean,weak,accuracy,wrong}=payload??{};
  const requestId=crypto.randomUUID();
  const bounded=(x:unknown,max:number)=>Number.isInteger(x)&&Number(x)>=0&&Number(x)<=max;
  if(typeof browserId!=='string'||browserId.length!==36||!uuid.test(browserId)||
     typeof goal!=='number'||goal<4||!bounded(goal*2,18)||!bounded(days,180)||days<1||
     ![1,2,3,7].includes(step)||![15,30,45,60,90].includes(minutes)||!['A','G'].includes(exam)||
     !(mean===null||bounded(mean,90))||!(accuracy===null||bounded(accuracy,100))||
     !bounded(wrong,100000)||!['task','logic','lexis','grammar','unknown'].includes(weak))
    return json(400,{message:'请检查计划参数。'});
  const generationQuota = true;
  const key = Deno.env.get("DEEPSEEK_API_KEY");
  const dbUrl = Deno.env.get("SUPABASE_URL");
  const dbKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!key || !dbUrl || !dbKey) return json(503, { error: "configuration_unavailable" });
  const dbHeaders = { Authorization: "Bearer " + dbKey, apikey: dbKey, "Content-Type": "application/json" };
  const requestRow = dbUrl + "/rest/v1/writewise_ai_requests?browser_id=eq." + browserId + "&request_id=eq." + requestId;
  async function reserve() {
    const response = await fetch(dbUrl + "/rest/v1/rpc/" + (generationQuota ? "writewise_reserve_generation" : "writewise_reserve_grading"), {
      method: "POST", headers: dbHeaders, body: JSON.stringify({ p_browser: browserId, p_request: requestId }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("quota_unavailable");
    return await response.json();
  }
  try {
    const status = await reserve();
    if (limitMessages[status]) return json(429, { error: status, message: generationQuota && status === "browser_limit" ? "今天的 10 次生成额度已用完。学习计划、在线查词、出题和生成范文共用额度。" : limitMessages[status].replace("批改额度", "AI 调用额度") });
    if (status !== "reserved") throw new Error("unexpected_reservation");
  } catch { return json(503, { error: "quota_unavailable", message: "暂时无法检查查询额度，请稍后重试。" }); }

  const instructions='你是雅思写作教练。goal为目标分，mean为最近平均估分乘10，null代表暂无，weak为相对最低项，accuracy为近30次词汇作答正确率百分数或null，wrong为当前错词数。A学术，G培训。days为总天数，step为任务间隔天数，minutes为每日分钟数。仅输出 JSON {"phases":[{"focus":"task","tip":"中文具体训练指令"}]}。按计划前中后各1段，必须正好3段。focus从task,logic,lexis,grammar中选。tip用中文写25至75字可执行练习，给出自检标准，适配时间和目标，侧重弱项，后期复盘。短计划首段也须独立适用。不可虚构表现或承诺分数。';
  let upstream: Response;
  try {
    upstream = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(35000),
      body: JSON.stringify({
        model, thinking:{type:"disabled"}, max_tokens: 650,
        response_format: { type: "json_object" },
        messages: [
          {role:"system",content:instructions},{role:"user",content:JSON.stringify({goal,mean,weak,accuracy,wrong,exam,days,step,minutes})},
        ],
      }),
    });
  } catch {
    return json(502, { error: "provider_unreachable" });
  }
  if (!upstream.ok) return json(502, { error: "provider_rejected", providerStatus: upstream.status });

  try {
    const data = await upstream.json();
    // Use peak Flash prices in nano USD per token, irrespective of off-peak discounts.
    const usage = data.usage;
    const count = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 1000000;
    if (data.model === model && count(usage?.prompt_tokens) && count(usage.completion_tokens)) {
      const hits = count(usage.prompt_cache_hit_tokens) &&
        count(usage.prompt_cache_miss_tokens) &&
        usage.prompt_cache_hit_tokens + usage.prompt_cache_miss_tokens === usage.prompt_tokens
        ? usage.prompt_cache_hit_tokens : 0;
      const settled = hits * 6 + (usage.prompt_tokens - hits) * 300 + usage.completion_tokens * 1200;
      try {
        await fetch(requestRow, {
          method: "PATCH", headers: dbHeaders,
          body: JSON.stringify({ settled_nano_usd: settled }),
          signal: AbortSignal.timeout(5000),
        });
      } catch {
        // Keep the full reservation if settlement cannot be written.
      }
    }
    const choice = data.choices?.[0];
    if (choice?.finish_reason !== "stop") return json(502, { error: "incomplete_response" });
    const x = JSON.parse(choice.message.content);

    if(!Array.isArray(x.phases)||x.phases.length!==3)throw Error();
    const phases=x.phases.map(({focus,tip}:any)=>{
      if(!['task','logic','lexis','grammar'].includes(focus)||typeof tip!=='string'||tip.length>145||!/[一-龥]/.test(tip)||/https?:/.test(tip))throw Error();
      return {focus,tip};
    });
    return json(200,{phases});
  }catch{return json(502,{message:'计划内容不完整，可先使用本地计划。'})}
});
