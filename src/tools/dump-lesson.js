// Usage: node src/tools/dump-lesson.js <module.json> > out.txt — texte lisible d'un module (pour relecture)
const fs=require('fs');const m=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const t=s=>String(s||'').replace(/<svg[\s\S]*?<\/svg>/g,'[SCHÉMA]').replace(/<br\s*\/?>/g,'\n').replace(/<\/(p|li|tr|h4)>/g,'\n').replace(/<t[dh][^>]*>/g,'').replace(/<\/t[dh]>/g,' | ').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\n{3,}/g,'\n\n').trim();
for(const l of m.lessons){
  console.log('\n\n==================== '+l.id+' · '+l.title+' ====================');
  console.log('ACCROCHE: '+t(l.hook));
  for(const s of l.sections){
    if(s.callout) console.log('\n['+s.callout.toUpperCase()+'] '+t(s.html));
    else if(s.try) console.log('\n[À TOI] '+(s.h?s.h+' — ':'')+t(s.try.q)+'\n  -> Réponse : '+t(s.try.a));
    else if(s.widget) console.log('\n[WIDGET '+s.widget+']');
    else { if(s.h) console.log('\n## '+s.h); if(s.html) console.log(t(s.html)); if(s.svg) console.log('[SCHÉMA SVG : textes visibles = '+(s.svg.match(/>([^<]{2,})</g)||[]).map(x=>x.slice(1,-1)).join(' / ')+']'); if(s.caption) console.log('Légende : '+t(s.caption)); }
  }
  console.log('\nPONT AWS: '+t(l.awsBridge));
  if(l.lab){console.log('\nLAB: '+t(l.lab.title)+' — '+t(l.lab.goal));(l.lab.steps||[]).forEach((x,i)=>console.log('  '+(i+1)+'. '+t(x)));if(l.lab.cli)console.log('  CLI:\n'+l.lab.cli);}
  console.log('\nQUIZ:'); for(const q of l.quiz) console.log('- '+t(q.q)+(q.choices?' ['+q.choices.map(t).join(' | ')+']':'')+(q.statements?' ['+q.statements.map((x,i)=>t(x)+' => '+(q.answer[i]?'Oui':'Non')).join(' | ')+']':'')+(q.items?' ['+q.items.map(t).join(' | ')+']':'')+'\n  Explication : '+t(q.explain));
}
