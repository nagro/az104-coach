const fs=require('fs');const path=require('path');
const lessons=['st01','st02','st03','st04','st05'].map(n=>require('./sto/'+n+'.js'));
const out={module:'sto',title:'Stockage',domain:'storage',lessons};
const file=path.join(__dirname,'..','content','03-storage.json');
fs.writeFileSync(file,JSON.stringify(out,null,2),'utf8');

// validation
const o=JSON.parse(fs.readFileSync(file,'utf8'));
const ids=new Set();let err=[];
const chk=(c,m)=>{if(!c)err.push(m)};
for(const l of o.lessons){
 chk(!ids.has(l.id),'dup '+l.id);ids.add(l.id);
 let svgs=0,fc=l.flashcards.length;
 for(const s of l.sections){
  if(s.svg){svgs++;chk(!/#[0-9a-fA-F]{3,6}|rgb|fill=|stroke=|style=|"/.test(s.svg),l.id+' svg couleur/quote');chk(!/<style|<script/.test(s.svg),'svg style');}
  for(const k of ['html','caption']) if(s[k]) chk(!/<[a-z][^>]*="/.test(s[k]),l.id+' guillemet attr');
 }
 chk(svgs>=2,l.id+' svg<2');
 chk(l.keyPoints.length>=5&&l.keyPoints.length<=8,l.id+' kp '+l.keyPoints.length);
 chk(fc>=10&&fc<=12,l.id+' fc '+fc);
 chk(l.quiz.length>=8&&l.quiz.length<=10,l.id+' quiz');
 chk(l.links.length>=2&&l.links.length<=4,l.id+' links');
 for(const q of l.quiz){
  chk(!ids.has(q.id),'dup '+q.id);ids.add(q.id);
  if(q.type==='single')chk(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.choices.length,q.id+' ans');
  if(q.type==='multi')chk(Array.isArray(q.answer)&&q.answer.every(a=>a>=0&&a<q.choices.length),q.id+' ans');
  if(q.type==='yesno')chk(q.answer.length===q.statements.length,q.id+' yn');
  if(q.type==='order')chk(q.items.length>=3,q.id+' order');
 }
 console.log(l.id,'svg',svgs,'fc',fc,'quiz',l.quiz.length,'types',l.quiz.map(q=>q.type[0]).join(''));
}
console.log(err.length?err.join('\n'):'OK');
