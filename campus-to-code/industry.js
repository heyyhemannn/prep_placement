// Gate by headline and event before considering recency. Images are presentation only.
const newsIssuers={
 'Google AI':'Alphabet','AWS ML':'Amazon','NVIDIA':'NVIDIA','Microsoft':'Microsoft','OpenAI':'OpenAI'
};
export const watchedCompanies=[
 ['Alphabet',/\b(alphabet|google|deepmind|gemini|google cloud)\b/i],
 ['Amazon',/\b(amazon|aws|bedrock)\b/i],
 ['Apple',/\b(apple|siri)\b/i],
 ['Microsoft',/\b(microsoft|azure|copilot|github)\b/i],
 ['Meta',/\b(meta|facebook|instagram|whatsapp)\b/i],
 ['NVIDIA',/\bnvidia\b/i],['Walmart',/\bwalmart\b/i],
 ['JPMorgan Chase',/\bjp\s?morgan\b/i],['CVS Health',/\bcvs health\b/i],
 ['UnitedHealth',/\bunitedhealth\b/i]
];
const excludeNews=/\b(privacy information|investing in san francisco|holiday|stocking|christmas|santa|holiday|shopping|gift guide|coupon|deals?|bargain|buying guide|gadgets?|giveaway|movies?|games?|gaming|xbox|playstation|celebrity|merch|viral|slop|review|reviews|hands.on|unboxing|earbuds?|headphones?|smartphones?|smart glasses|laptops?|iphones?|smartwatch|televisions?|best apps|best of|how to watch|weekend|horoscope|rumou?rs?|leaks?|might|could launch|personal essay|sponsored|podcast|black friday|cyber monday|stock picks|price target|scandal|love you|who is|person of the year)\b|% off|\/(reviews?|shopping|deals|gear|entertainment|culture)\//i;
const aiSignal=/\b(ai|artificial intelligence|ml|machine learning|deep learning|neural networks?|llms?|genai|generative|openai|anthropic|claude|gemini|gpt|deepmind|mistral|chatgpt|synthid|copilot|codex|agentic|inference|hugging face|foundation models?|bedrock|deepseek|perplexity)\b/i;
const infraSignal=/\b(data cent(?:er|re)s?|cloud|aws|azure|gpus?|chips?|semiconductors?|server[s]?|database[s]?|developer[s]?|software|api[s]?|compute|infrastructure|cybersecurity|robotics?|open.source|enterprise|outages?|downtime|platform|automation|computing|encryption|technolog(?:y|ies)|programming|databricks|clickhouse|salesforce|snowflake|oracle|tsmc|intel|amd|adobe|sap|servicenow|ibm|broadcom)\b/i;
const eventSignal=/\b(computer use|outage|antitrust|breach|downtime|disruption|cloud|layoffs?|jobs?|hiring|cuts?|invest\w*|earnings|revenue|acqui\w*|merger|partnership|partners?|regulat\w*|lawsuit|raises?|funding|valuation|sales|contract|expands?|retir\w*|launch\w*|release\w*|introduc\w*|announc\w*|roll\w* out|deploy\w*|new|develop\w*|updates?|build\w*|model[s]?|agents?|research|agents?|inference|reasoning|security|safety|training|evaluat\w*|adopt\w*|chips?|datacenter[s]?|data cent(?:er|re)s?|tools?|coding|architecture|benchmark\w*|api[s]?|accelerat\w*|performance|privacy|scaling|govern\w*|integrat\w*|costs?|unveils?|CEO|restructur\w*|strategy|migration|fine.tuning|production|export\w*|regulation|regulators|automation|automating|workloads?)\b/i;
export function classifyIndustry(item,now=Date.now()){
  const title=item.title||'';
  const age=now-item.timestamp;
  if(!Number.isFinite(age)||age<0||age>7*86400000||!/^https:\/\//.test(item.url)||excludeNews.test(title)||/\/(reviews?|shopping|deals|gear|entertainment|culture)\//i.test(item.url))return null;
  const issuer=newsIssuers[item.source];
  const company=watchedCompanies.find(([name,re])=>name===issuer||re.test(title))?.[0];
  const ai=aiSignal.test(title)||issuer==='OpenAI'||issuer==='Google AI'||issuer==='Amazon';
  const big=!!company||/\b(oracle|ibm|intel|adobe|salesforce|samsung|amd|tsmc|tcs|infosys|wipro|accenture|broadcom|qualcomm|sap|netflix|cisco)\b/i.test(title);
  const sector=infraSignal.test(title);
  if(!ai&&!sector&&!big)return null;
  if(!eventSignal.test(title)&&!(issuer&&ai&&eventSignal.test(item.summary||'')))return null;
  if(!ai&&!big&&(!sector||!/\b(funding|raises?|invest\w*|acqui\w*|outage|partnership|launch\w*|semiconductors?|data cent\w+|enterprise|cloud|chips?|compute|infrastructure)\b/i.test(title)))return null;
  const [category,question,lesson]=/outage|downtime|disruption/i.test(title)?
    ['Reliability','How would you detect a service failure, limit its impact and restore service?','engineer/release/3']:
    /chip|gpu|inference|computing|compute|data cent/i.test(title)?
    ['AI infrastructure','Which bottleneck would you measure first, memory, latency or cost per request?','engineer/serving/4']:
    /funding|valuation|acqui|invest|hiring|layoff|earnings|revenue|raises?\b|sales/i.test(title)?
    ['Business strategy','What customer problem could justify this investment, and which metric would demonstrate value?','fde/discovery/3']:
    /agent|tool use|computer use/i.test(title)?
    ['AI agents','Which actions would you automate, and which would require human approval?','python/agents/2']:
    ai?['AI & ML','Which baseline and test cases would you use to check the claims in this story?','python/agents/4']:
    ['Enterprise tech','What integration risk would you test before rolling this out to a customer?','fde/integrate/3'];
  const newsEvent=/outage|introducing|announces?|launch|rolling out|raises|acqui|unveils|invests|new model|expands access|takes on|partners|computer use|deploys|released/i.test(title);
  const score=(newsEvent?24:0)+(issuer?0:5)+(ai?12:0)+(big?10:0)+(sector?5:0)+(/introduc|launch|outage|invest|raises|releas|deploy|acqui|\bgpt/i.test(title)?7:0)-age/3600000;
  return {...item,company,ai,big,category,question,lesson,score,official:!!issuer};
}
export function industryList(rows,now=Date.now()){
  const seen=new Set(),titles=new Set();
  return rows.map(x=>classifyIndustry(x,now)).filter(Boolean).sort((a,b)=>b.score-a.score||b.timestamp-a.timestamp).filter(x=>{
    const key=x.url.split(/[?#]/)[0].replace(/\/$/,'');
    const name=x.title.toLowerCase().replace(/[^a-z0-9]/g,'');
    if(seen.has(key)||titles.has(name))return false;
    seen.add(key);titles.add(name);return true;
  });
}
export function homeIndustry(items,now=Date.now()){
  const recent=items.filter(x=>now-x.timestamp<=48*3600000);
  const picks=[];
  for(const test of [x=>x.ai&&x.company,x=>x.big&&!x.ai,x=>x.ai&&!x.company,()=>true,()=>true,()=>true]){
    const available=recent.filter(x=>!picks.includes(x)&&test(x));
    const choice=available.find(x=>!picks.some(p=>p.source===x.source||p.category===x.category||p.company&&p.company===x.company))||
      available.find(x=>!picks.some(p=>p.source===x.source||p.category===x.category))||available.find(x=>!picks.some(p=>p.category===x.category))||available[0];
    if(choice)picks.push(choice);
    if(picks.length===3)break;
  }
  return picks;
}
