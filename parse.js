const CATEGORIES=['Rent & Mortgage','Council & Strata','Electricity','Gas','Water','Internet & Phone','Health Insurance','Insurance','Medical','Groceries','Dining','Fuel','Opal & Transport','Car','School & Childcare','Cricket','Home','Subscriptions','Shopping','Entertainment & Travel','Gifts & Donations','Bills','Other'];
const KEYWORDS={'Rent & Mortgage':'rent|mortgage|home loan','Council & Strata':'council|strata|rates','Electricity':'electricity|power bill','Gas':'gas','Water':'water bill|sydney water','Internet & Phone':'internet|nbn|phone|mobile|telstra|optus|vodafone','Health Insurance':'health insurance|private health|medibank|bupa|hcf|nib','Insurance':'insurance','Medical':'doctor|gp|medical|pharmacy|chemist|medicine|dentist|physio|hospital|optometrist','Groceries':'grocery|groceries|woolworths|woolies|coles|aldi|milk|vegetables','Dining':'lunch|dinner|breakfast|coffee|restaurant|takeaway|food','Fuel':'petrol|fuel|diesel','Opal & Transport':'opal|train|bus|metro|ferry|light rail|uber|taxi|toll|tolls|parking','Car':'car|rego|registration|tyres|mechanic','School & Childcare':'school|tuition|uniform|books|childcare|daycare','Cricket':'cricket|bat|balls|coaching','Home':'furniture|bunnings|repair|cleaning|appliance','Subscriptions':'netflix|spotify|subscription|disney|youtube','Shopping':'clothes|shoes|amazon|kmart|shopping','Entertainment & Travel':'movie|movies|holiday|flight|flights|hotel','Gifts & Donations':'gift|donation|temple|charity','Bills':'bill'};
const MONTHS=['january','february','march','april','may','june','july','august','september','october','november','december'];
const DAYS=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
const WORDS={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
function iso(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function newId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function parseExpense(text,now){
  let s=' '+text.toLowerCase()+' ';
  let d=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const take=re=>{const m=s.match(re);if(m)s=s.replace(m[0],' ');return m};
  const mon=MONTHS.join('|');
  const setDM=(day,mi,y)=>{const c=new Date(y||now.getFullYear(),mi,day);if(c.getMonth()!==mi)return;if(!y&&c>d)c.setFullYear(c.getFullYear()-1);d=c};
  let m;
  if(take(/\bday before yesterday\b/))d.setDate(d.getDate()-2);
  else if(take(/\byesterday\b/))d.setDate(d.getDate()-1);
  else if(take(/\btoday\b/)){}
  else if(m=take(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?(?: of)? (${mon})(?: (20\\d\\d))?\\b`)))setDM(+m[1],MONTHS.indexOf(m[2]),+m[3]||0);
  else if(m=take(new RegExp(`\\b(${mon}) (\\d{1,2})(?:st|nd|rd|th)?\\b(?: (20\\d\\d))?`)))setDM(+m[2],MONTHS.indexOf(m[1]),+m[3]||0);
  else if(m=take(/\b(\d{1,2})\/(\d{1,2})(?:\/(20\d\d))?\b/))setDM(+m[1],m[2]-1,+m[3]||0);
  else if(m=take(new RegExp(`\\b(?:last |on )?(${DAYS.join('|')})\\b`)))d.setDate(d.getDate()-((d.getDay()-DAYS.indexOf(m[1])+7)%7||7));
  let type='Personal';
  if(take(/\bbusiness\b/))type='Business';else take(/\bpersonal\b/);
  const num='(\\d[\\d,]*(?:\\.\\d{1,2})?)';
  let amount='';
  m=s.match(new RegExp(`\\$\\s?${num}(?: and (\\d{1,2}) cents)?`))||s.match(new RegExp(`${num} ?(?:dollars?|bucks)(?:(?: and)? (\\d{1,2})(?: cents)?\\b)?`))||s.match(new RegExp(num));
  if(m){amount=Number(m[1].replace(/,/g,''))+(m[2]?m[2]/100:0)}
  else{const w=Object.keys(WORDS).join('|');m=s.match(new RegExp(`\\b(${w})(?:[ -](${w}))? (?:dollars?|bucks)`));if(m)amount=WORDS[m[1]]+(m[2]?WORDS[m[2]]:0)}
  let category='Other';
  for(const [c,k] of Object.entries(KEYWORDS))if(new RegExp(`\\b(?:${k})\\b`).test(s)){category=c;break}
  return {amount,date:iso(d),category,type,note:text.trim()};
}
const COLS=['id','date','amount','category','type','note'];
function toCSV(items){const q=v=>{v=String(v);if(/^[=+\-@']/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};return [COLS.join(','),...items.map(x=>COLS.map(c=>q(x[c])).join(','))].join('\r\n')}
function fromCSV(t){const rows=[];let row=[],v='',q=false;t=t.replace(/^﻿/,'');
  for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){v+='"';i++}else q=false}else v+=c}else if(c==='"')q=true;else if(c===','){row.push(v);v=''}else if(c==='\n'){row.push(v);rows.push(row);row=[];v=''}else if(c!=='\r')v+=c}
  if(v||row.length){row.push(v);rows.push(row)}
  const head=(rows.shift()||[]).map(h=>h.trim().toLowerCase());
  return rows.map(r=>{const o={};COLS.forEach(c=>{let x=r[head.indexOf(c)]??'';if(/^'[=+\-@']/.test(x))x=x.slice(1);o[c]=x});o.amount=Number(o.amount);o.id=o.id||newId();return o}).filter(o=>o.amount>0&&/^\d{4}-\d\d-\d\d$/.test(o.date))}
