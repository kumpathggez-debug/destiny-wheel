/* ================= The Destiny Wheel — all the game's content =================
   Races + subraces, powers, items, personalities, enemies, bonus rounds, update log.
   Loaded before theme.js and the main script. Stats are in "levels": half a level = 1 ขั้น.
   Every "what it does" line is written from the numbers by fxText(), so text and effect can never disagree. */

/* 📯 helpers that fight beside their owner: n name • e emoji • c how many • p chance to attack each turn • x damage against a normal hit •
   hp share of the owner's max HP • bl chance to take a hit for the owner • k look (titan / shadow / spirit / item / beast / clone) • every = turns until fallen ones return */
const SM=(n,e,o)=>({n,e,c:1,p:.5,x:.5,hp:.2,bl:.2,str:0,k:'spirit',every:3,...o});

/* ---------- effect → Thai text ---------- */
const EL_TH={fire:'ไฟ',water:'น้ำ',wind:'ลม',earth:'ดิน',ice:'น้ำแข็ง',elec:'ไฟฟ้า',light:'แสงศักดิ์สิทธิ์',dark:'ความมืด',poison:'พิษ',metal:'โลหะ'};
const TAG_TH={human:'มนุษย์',plant:'พืช',insect:'แมลง',fish:'ปลา',animal:'สัตว์',monster:'มอนส์เตอร์',dino:'ไดโนเสาร์',robot:'หุ่นยนต์',giant:'ยักษ์',angel:'เทวดา',demon:'ปีศาจ',demigod:'ครึ่งเทพ',demonking:'ราชาปีศาจ',star:'ตัวตนแห่งดวงดาว',god:'พระเจ้า',undead:'ผู้ไม่ตาย',dragon:'มังกร'};
const pc=v=>Math.round(v*100)+'%',sg=v=>(v>0?'+':'')+Math.round(v*2);
function skillText(s){
  const a=[];
  if(s.x) a.push(`โจมตีแรง x${s.x}`+(s.hits?` จำนวน ${s.hits} ครั้ง`:''));
  if(s.ls) a.push(`ดูดเลือด ${pc(s.ls)} ของดาเมจ`);
  if(s.heal) a.push(`ฟื้น HP ${pc(s.heal)}`);
  if(s.stun) a.push(`${pc(s.stun)} ทำให้มึนงง`);
  if(s.dot) a.push(`${s.dotN||'พิษ'} ${pc(s.dot)}/เทิร์น`);
  if(s.guard) a.push(`ลดดาเมจเพิ่ม ${pc(s.guard)} จนถึงเทิร์นหน้า`);
  if(s.up) a.push(`ดาเมจเพิ่มถาวร ${pc(s.up)} ทั้งไฟต์`);
  return `${s.e} สกิล <b>${s.n}</b> ทุก ${s.every} เทิร์น: ${a.join(' + ')}`;
}
function fxText(fx){
  const o=[],f=fx||{},S={str:'พลังกาย',spd:'ความเร็ว',dur:'ความทนทาน',sta:'สตามิน่า',iq:'IQ'};
  if(f.all) o.push(`ทุกค่า ${sg(f.all)} ขั้น`);
  for(const k in S) if(f[k]) o.push(`${S[k]} ${sg(f[k])} ขั้น`);
  if(f.wlv) o.push('__W'+f.wlv);
  if(f.dmg&&f.dmg!==1) o.push(`ดาเมจ ${f.dmg>1?'+':''}${Math.round((f.dmg-1)*100)}%`);
  if(f.hpMul&&f.hpMul!==1) o.push(`HP ${f.hpMul>1?'+':''}${Math.round((f.hpMul-1)*100)}%`);
  if(f.reduce) o.push(f.reduce>0?`ลดดาเมจที่โดน ${pc(f.reduce)}`:`โดนดาเมจเพิ่ม ${pc(-f.reduce)}`);
  if(f.dodge) o.push(f.dodge>0?`หลบ +${pc(f.dodge)}`:`หลบ ${pc(f.dodge)}`);
  if(f.crit) o.push(`คริติคอล ${f.crit>0?'+':''}${pc(f.crit)}`);
  if(f.critMul) o.push(`คริติคอลแรงขึ้น +${pc(f.critMul)}`);
  if(f.pierce) o.push(`เจาะเกราะ ${pc(f.pierce)}`);
  if(f.extraHit) o.push(`ตีซ้ำ ${pc(f.extraHit)}`);
  if(f.stun) o.push(`${pc(f.stun)} ทำให้มึนงง`);
  if(f.burn) o.push(`${f.dotName||'เผาไหม้'} ${pc(f.burn)}/เทิร์น`);
  if(f.lifesteal) o.push(`ดูดเลือด ${pc(f.lifesteal)}`);
  if(f.regen) o.push(`ฟื้น HP ${pc(f.regen)}/เทิร์น`);
  if(f.reflect) o.push(`สวนกลับ ${pc(f.reflect)}`);
  if(f.rampUp) o.push(`ยิ่งสู้ยิ่งแรง +${pc(f.rampUp)}/เทิร์น`);
  if(f.lowHp) o.push(`HP ต่ำกว่า 30%: กำลัง ความเร็ว ความทนทาน +${f.lowHp*2} ขั้น`);
  if(f.first) o.push('ได้ตีก่อนเสมอ');
  if(f.sureHit) o.push('ตีโดนเสมอ');
  if(f.antiRegen) o.push('ศัตรูฟื้น HP ไม่ได้');
  if(f.drain) o.push(`ศัตรูทุกค่า -${f.drain*2} ขั้น`);
  if(f.copyStats) o.push('ก๊อปค่าพลังทุกอย่างที่ศัตรูสูงกว่า');
  if(f.steal) o.push('ขโมยพลังพิเศษของศัตรูมาใช้ตลอดไฟต์');
  if(f.nullify) o.push('ลบล้างพลังพิเศษของศัตรู');
  if(f.invuln) o.push(`ไร้เทียมทาน ${f.invuln} เทิร์นแรก`);
  if(f.erase) o.push(`${pc(f.erase)} ลบศัตรูออกจากการมีอยู่ทันที`);
  if(f.oneShot) o.push('ตีโดนครั้งเดียว = ชนะทันที');
  if(f.conq) o.push('ศัตรูที่อ่อนกว่ามากสลบทันที');
  if(f.deathNote) o.push(`จบเทิร์นที่ ${f.deathNote} ศัตรูตายทันที`);
  if(f.chaos) o.push('ต้นเทิร์นเกิดเรื่องประหลาดแบบสุ่ม');
  if(f.rbd) o.push('แพ้แล้วมีโอกาสย้อนเวลากลับไปสู้ใหม่ ทุกครั้งที่ย้อน ทุกค่า +1 ขั้น');
  if(f.reviveFight) o.push(`ตายแล้วฟื้น ${pc(f.reviveFight)} HP 1 ครั้งต่อไฟต์`);
  if(f.reviveGame) o.push(`ตายแล้วฟื้น ${pc(f.reviveGame)} HP 1 ครั้งต่อเกม`);
  if(f.reviveMulti) o.push(`ล้มแล้วลุกเรื่อยๆ ฟื้น ${pc(f.reviveMulti)} HP (โอกาส 80% ลดครั้งละ 10%)`);
  if(f.winSteal) o.push('🏆 ชนะแล้วขโมยท่าของศัตรู');
  if(f.winCopy) o.push('🏆 ชนะแล้วก๊อปค่าที่ศัตรูสูงกว่า +1 ขั้น');
  if(f.winLevel) o.push('🏆 ชนะแล้วได้ EXP เลเวลอัปถาวร');
  if(f.winShadow) o.push(`🏆 ชนะแล้ว ${pc(f.winShadow)} ปลุกศัตรูเป็นทหารเงา`);
  if(f.winDrain) o.push('🏆 ชนะแล้วกลืนกินค่าที่ดีที่สุด 2 อย่าง +1 ขั้น');
  if(f.devour) o.push(`🏆 ชนะแล้ว ${pc(f.devour)} กินศัตรู ทุกค่า +1 ขั้น`);
  if(f.recruit) o.push(`🏆 ชนะแล้ว ${pc(f.recruit)} ชวนศัตรูมาเป็นพวก`);
  if(f.bane) o.push(`แรง x1.8 ใส่${f.bane.map(t=>TAG_TH[t]||t).join('/')}`);
  if(f.weak) o.push(`แพ้ทางธาตุ${f.weak.map(t=>EL_TH[t]).join('/')} (โดนแรงขึ้น 25%)`);
  if(f.selfDmg) o.push(`เสีย HP ${pc(f.selfDmg)} ทุกครั้งที่ตีโดน`);
  if(f.pose) o.push(`${pc(f.pose)} มัวแต่เก๊กจนเสียเทิร์น`);
  if(f.possess) o.push(`${pc(f.possess)} ควบคุมตัวเองไม่ได้ เสียเทิร์น`);
  if(f.grit) o.push(`สู้ยืดเยื้อ: โอกาสชนะตอนหมดเวลา +${pc(f.grit)}`);
  if(f.summon) f.summon.forEach(s=>o.push(`📯 เรียก ${s.e} ${s.n}${s.c>1?' x'+s.c:''} มาช่วยสู้และบังให้`));
  if(f.skill) [].concat(f.skill).forEach(s=>o.push(skillText(s)));
  return o.join(' • ');
}

/* ================= races =================
   fx is shared by the whole race, each subrace adds its own. look = colours / marks of the drawn hero (theme.js); fx.look = effects in the arena.
   sk(name, emoji, every n turns, what it does, [animation style, colour]) — a skill with an animation plays a short cutscene */
const sk=(n,e,every,o,a)=>({n,e,every,...o,...(a?{a}:{})});
const SUB=(n,e,w,t,fx,look)=>({n,e,w,t,fx,look});
const RACES=[
  {k:'human',n:'มนุษย์',e:'🧑',w:14,d:'ปรับตัวเก่ง ไม่มีจุดอ่อน แต่ก็ไม่ได้แข็งแกร่งมาแต่เกิด',pw:'psy',fav:['psy','tech'],fx:{iq:.5,crit:.05,tag:'human'},
    look:{s:'#e8b48c',h:'#6b4426',st:'short',c:'#3f6fb0',c2:'#d9b26a',t:'#4a3a32'},subs:[
    SUB('นักรบ','⚔️',10,'เกิดมาเพื่ออยู่แนวหน้า',{str:1,dur:.5,skill:sk('ฟันสะบั้น','⚔️',3,{x:1.5})},{c:'#8a3030',c2:'#c3ccda'}),
    SUB('นักมวย','🥊',10,'หมัดคือภาษาแม่',{str:.5,spd:.5,extraHit:.1,skill:sk('คอมโบสามหมัด','🥊',3,{x:.6,hits:3})},{c:'#c23b3b',st:'spiky'}),
    SUB('นักวิทยาศาสตร์','🧪',9,'ใช้สมองแทนกล้าม',{iq:2,dur:-.5,skill:sk('ขวดสารเคมี','🧪',3,{dot:.05,dotN:'กรดกัด',x:.6})},{c:'#eceff2',c2:'#74c0fc',st:'wild',h:'#d9dce2'}),
    SUB('หมอ','🩺',9,'รู้ว่าต้องรักษาตรงไหน และต้องตีตรงไหน',{iq:1,regen:.02,skill:sk('ปฐมพยาบาล','🩹',3,{heal:.12})},{c:'#f4f7f8',c2:'#2fb5a0'}),
    SUB('สายลับ','🕶️',8,'ไม่มีใครรู้ชื่อจริง',{spd:.5,dodge:.1,crit:.1,skill:sk('ลอบโจมตี','🗡️',4,{x:2})},{c:'#1f2130',c2:'#f1f3f5',x:['tie']}),
    SUB('ทหาร','🪖',9,'ฝึกมาหนักกว่าใคร',{str:.5,sta:1,reduce:.08,skill:sk('ตั้งแนวรับ','🪖',3,{guard:.35})},{c:'#5c7148',t:'#46563a',c2:'#3b4a2f'}),
    SUB('พ่อมด','🧙',7,'อ่านคาถาเร็วกว่าอ่านหนังสือสอบ',{iq:1.5,str:-.5,dmg:1.15,look:'star',skill:sk('บอลเวท','🔮',3,{x:1.6},['sphere','#b197fc'])},{c:'#4a3a8c',c2:'#ffd43b',x:['wiz']}),
    SUB('โจรสลัด','🏴‍☠️',8,'ทะเลไม่เคยถามหาใบอนุญาต',{str:.5,spd:.5,pierce:.1,skill:sk('ยิงปืนใหญ่','💣',4,{x:1.9},['boom','#ff922b'])},{c:'#7a2230',c2:'#f0c64a',x:['band']}),
    SUB('นักกีฬา','🏅',9,'วอร์มมาตั้งแต่ชาติที่แล้ว',{spd:1,sta:1},{c:'#e8662a',c2:'#ffffff'}),
    SUB('ชาวนา','🌾',9,'อึดกว่าที่ตาเห็น',{sta:1.5,dur:.5,iq:-.5,regen:.02},{c:'#7a6a3a',c2:'#c9a24a'}),
    SUB('ผู้ถูกเลือก','🌟',2,'ไม่มีใครรู้ว่าใครเลือก แต่เลือกแล้ว',{all:1,reviveFight:.25,recruit:.2,skill:sk('แสงแห่งโชคชะตา','🌟',4,{x:1.8,heal:.08},['beam','#ffe066'])},{c:'#f4f0e4',c2:'#e0a020',x:['cape'],cp:'#c92a2a'})]},
  {k:'plant',n:'พืช',e:'🌿',w:11,d:'ฟื้นตัวเก่งและรากลึก แต่ช้า และกลัวไฟ',pw:'nature',fav:['nature','elem'],fx:{sta:1,regen:.03,spd:-1,weak:['fire'],tag:'plant'},
    look:{s:'#8fbf6a',h:'#3f8a3c',st:'wild',c:'#5a7a35',c2:'#c9e07a',t:'#4a3a24',x:['flower']},subs:[
    SUB('ต้นไม้ยักษ์','🌳',10,'ยืนมาก่อนทุกอาณาจักร',{dur:1.5,hpMul:1.15,spd:-.5,look:'vine',skill:sk('รากรัด','🌳',3,{stun:.35,x:.8})},{s:'#9a6a3c',c:'#6b4a2a'}),
    SUB('กุหลาบหนาม','🌹',10,'สวยแต่แตะไม่ได้',{reflect:.2,crit:.08,look:'vine',skill:sk('พายุหนาม','🌹',3,{x:.5,hits:3})},{h:'#c2255c',c:'#7a1f3f',c2:'#ff8fb4'}),
    SUB('กาบหอยแครง','🪴',9,'งับแล้วไม่ปล่อย',{str:1,lifesteal:.1,skill:sk('งับย่อย','🪴',3,{x:1.3,ls:.6})},{h:'#c23b4a'}),
    SUB('เห็ดพิษ','🍄',10,'หนึ่งดอกพอ',{burn:.04,dotName:'สปอร์พิษ',look:'poison',skill:sk('ปล่อยสปอร์','🍄',3,{dot:.06,dotN:'สปอร์พิษ',stun:.15})},{s:'#efe0c8',h:'#d0342c',st:'bowl',c:'#efe0c8'}),
    SUB('กระบองเพชร','🌵',10,'น้ำก็ไม่ต้องการ ใครก็ไม่ต้องการ',{dur:1,reflect:.15,skill:sk('ยิงเข็ม','🌵',3,{x:.45,hits:4})},{s:'#5fa04e',h:'#5fa04e',st:'bald',c:'#4a8a3e'}),
    SUB('ทานตะวัน','🌻',10,'หันหน้าเข้าหาแสงเสมอ',{regen:.02,sta:.5,look:'light',skill:sk('ลำแสงตะวัน','🌻',4,{x:1.9},['beam','#ffd43b'])},{h:'#ffc72e',st:'wild'}),
    SUB('ไผ่','🎋',9,'งอได้แต่ไม่หัก',{spd:1.5,dodge:.08,skill:sk('ลำไผ่ฟาด','🎋',3,{x:1.4})},{s:'#a9cf6a',h:'#7fae3e',st:'tall'}),
    SUB('เถาวัลย์','🍃',9,'ยื่นไปได้ทุกที่',{extraHit:.12,look:'vine',skill:sk('เถาวัลย์รัดคอ','🍃',3,{x:.7,stun:.3})},{h:'#2f7a3a',st:'long'}),
    SUB('ต้นไม้โลก','🌲',2,'รากหยั่งถึงทุกมิติ',{all:1,regen:.03,hpMul:1.2,look:['vine','gold'],skill:sk('พรแห่งต้นไม้โลก','🌲',3,{heal:.15,up:.1},['earth','#69db7c'])},{s:'#c9a86a',h:'#58c470',c2:'#ffe066',x:['flower','star']})]},
  {k:'insect',n:'แมลง',e:'🐛',w:11,d:'เร็วและตีถี่ แต่ตัวบาง',pw:'nature',fav:['nature','body'],fx:{spd:1,extraHit:.1,dur:-1,weak:['fire'],tag:'insect'},
    look:{s:'#8a6a4a',h:'#3a2a20',st:'bald',ey:'#ffd43b',c:'#5a3f2a',c2:'#c9a24a',t:'#33241a',x:['antenna']},subs:[
    SUB('มด','🐜',11,'ยกของหนักกว่าตัวเองห้าสิบเท่า',{str:1.5,summon:[SM('มดงาน','🐜',{k:'beast',c:2,p:.35,x:.35,hp:.08})]},{s:'#5a2f22',c:'#4a251a'}),
    SUB('ตะขาบ','🐛',10,'ขาเยอะจนนับไม่ไหว',{burn:.04,dotName:'พิษตะขาบ',extraHit:.08,look:['tent','poison'],skill:sk('รัดร้อยขา','🐛',3,{x:.35,hits:5})},{s:'#a8452a',c:'#7a2a18',ey:'#ffe066'}),
    SUB('แมลงปอ','🪰',10,'เปลี่ยนทิศกลางอากาศได้ทุกทาง',{spd:1,dodge:.12,look:'wing',skill:sk('พุ่งโฉบ','💨',3,{x:1.5})},{s:'#4a9ac2',c:'#2f6f9e'}),
    SUB('ผึ้ง','🐝',10,'ต่อยเจ็บ แต่เจ็บตัวเองด้วย',{dmg:1.2,selfDmg:.01,burn:.03,dotName:'พิษเหล็กใน',look:'wing',summon:[SM('ฝูงผึ้ง','🐝',{k:'beast',c:2,p:.4,x:.3,hp:.05,bl:.1})]},{s:'#e8b83a',c:'#2a2018',c2:'#ffd43b',x:['antenna','stripe']}),
    SUB('ตั๊กแตนตำข้าว','🦗',9,'เคียวคู่จากธรรมชาติ',{str:1,crit:.15,look:'blade',skill:sk('เคียวสังหาร','🦗',3,{x:1.7},['slash','#94d82d'])},{s:'#7fbf4a',c:'#4f8a2f'}),
    SUB('ด้วงกว่าง','🪲',10,'เกราะและเขาเดียวพอ',{dur:2,reduce:.1,spd:-.5,skill:sk('งัดด้วยเขา','🪲',3,{x:1.4,stun:.2})},{s:'#3a2a3f',c:'#4a3352',x:['horn1']}),
    SUB('แมงมุม','🕷️',9,'นั่งรอก็ชนะได้',{stun:.1,iq:.5,look:'legs',skill:sk('พ่นใย','🕸️',3,{stun:.45})},{s:'#3a3040',c:'#241d2a',ey:'#ff5468'}),
    SUB('แมงป่อง','🦂',9,'หางคือคำตอบ',{burn:.05,dotName:'พิษแมงป่อง',dur:.5,look:['tail','poison'],skill:sk('แทงหาง','🦂',3,{x:1.2,dot:.05})},{s:'#b06a2a',c:'#7a4418',x:['tail']}),
    SUB('ผีเสื้อราตรี','🦋',8,'ปีกโปรยฝุ่นหลับใหล',{dodge:.1,stun:.08,look:'wing',skill:sk('ฝุ่นหลับ','🦋',3,{stun:.35,heal:.05})},{s:'#d8c8ea',c:'#7a5ab8',c2:'#ffd6f0'}),
    SUB('แมลงสาบ','🪳',8,'ระเบิดโลกก็ยังอยู่',{spd:.5,reviveMulti:.2},{s:'#6b3a1e',c:'#4a2612'}),
    SUB('จักรพรรดิแมลง','👑',2,'ทุกฝูงฟังคำสั่ง',{all:1,extraHit:.1,look:['wing','blade'],summon:[SM('องครักษ์แมลง','🪲',{k:'beast',c:3,p:.35,x:.4,hp:.12})]},{s:'#2f5a4a',c:'#1f3a30',c2:'#ffd43b',x:['antenna','crown']})]},
  {k:'fish',n:'ปลา',e:'🐟',w:11,d:'ลื่นไหลและอึดในน้ำ แต่กลัวไฟฟ้า',pw:'elem',fav:['elem','nature'],fx:{sta:.5,dodge:.08,reduce:.05,iq:-.5,weak:['elec'],tag:'fish'},
    look:{s:'#4f8fc4',h:'#23456e',st:'bald',c:'#2f6f9e',c2:'#9adcf0',t:'#2a3a5c',x:['fin','ears']},subs:[
    SUB('ฉลาม','🦈',9,'ได้กลิ่นเลือดจากอีกฟากมหาสมุทร',{str:1.5,crit:.1,skill:sk('ขย้ำกระหายเลือด','🦈',3,{x:1.5,ls:.3})},{s:'#6f8696',c:'#46586a'}),
    SUB('ปลาไหลไฟฟ้า','⚡',9,'ในน้ำไม่มีใครกล้าใกล้',{stun:.12,look:'elec',weak:[],skill:sk('ปล่อยกระแส','⚡',3,{x:1.3,stun:.3},['bolt','#ffe066'])},{s:'#4a6a3a',c:'#f0c64a'}),
    SUB('ปลาปักเป้า','🐡',10,'พองเมื่อโกรธ และโกรธเสมอ',{reflect:.2,dur:1,look:'poison',skill:sk('พองตัว','🐡',3,{guard:.4,dot:.04})},{s:'#d9b56b',c:'#a8803a'}),
    SUB('ปลาหมึกยักษ์','🐙',9,'แปดแขน แปดความคิด',{iq:1.5,extraHit:.12,look:'tent',skill:sk('หมึกดำ','🐙',3,{stun:.3,x:.8})},{s:'#c2485a',c:'#8a2a3a',x:['tendril']}),
    SUB('วาฬ','🐋',7,'แค่ขยับตัว น้ำก็ท่วม',{hpMul:1.4,str:1,spd:-1.5,look:'water',skill:sk('คลื่นยักษ์','🌊',4,{x:1.9},['ice','#4dabf7'])},{s:'#3a5a86',c:'#2a4468',z:1.2}),
    SUB('ปลาบิน','🐟',10,'เบื่อน้ำก็เลยบิน',{spd:1.5,dodge:.08,look:'wing',skill:sk('พุ่งเหนือน้ำ','💨',3,{x:1.4})},{s:'#7ac0e0',c:'#3f86b0'}),
    SUB('ปู','🦀',10,'เดินข้างแต่ตีตรง',{dur:1.5,str:.5,spd:-.5,skill:sk('ก้ามหนีบ','🦀',3,{x:1.2,stun:.25})},{s:'#d8502a',c:'#a83418'}),
    SUB('แมงกะพรุน','🪼',9,'โปร่งแสงและเจ็บแสบ',{burn:.05,dotName:'เข็มพิษ',reduce:.05,look:['tent','poison'],skill:sk('หนวดพิษ','🪼',3,{dot:.06,dotN:'เข็มพิษ'})},{s:'#c9a6ff',c:'#8a6ad0'}),
    SUB('ปลาทอง','🐠',10,'จำอะไรไม่ได้ แต่โชคดี',{crit:.12,dodge:.08,iq:-1},{s:'#ff922b',c:'#d9661a'}),
    SUB('นางเงือก','🧜',7,'เสียงเพลงที่ไม่ควรฟัง',{iq:1,stun:.1,look:'water',skill:sk('บทเพลงสะกด','🎵',3,{stun:.4,heal:.06})},{s:'#e8b48c',h:'#2fb5a0',st:'long',c:'#2f8a9e',x:['flower']}),
    SUB('เลวีอาธาน','🐉',2,'เจ้าแห่งก้นมหาสมุทร',{all:1,hpMul:1.2,dmg:1.15,look:['water','tail'],skill:sk('มหาสมุทรพิโรธ','🌊',3,{x:2},['beam','#3bc9db'])},{s:'#1f6a7a',c:'#124a58',c2:'#9adcf0',x:['fin','horns']})]},
  {k:'animal',n:'สัตว์',e:'🐾',w:12,d:'สัญชาตญาณเฉียบและแรงดี แต่คิดไม่ซับซ้อน',pw:'body',fav:['body','nature'],fx:{str:.5,spd:.5,crit:.05,iq:-1,tag:'animal'},
    look:{s:'#c98a52',h:'#8a5a30',st:'wild',c:'#7a5230',c2:'#e8c89a',t:'#5c3d26',x:['cat','tail']},subs:[
    SUB('หมาป่า','🐺',10,'ไม่เคยล่าคนเดียว',{spd:.5,summon:[SM('หมาป่าคู่หู','🐺',{k:'beast',p:.45,x:.45,hp:.18})]},{s:'#8a93a8',h:'#5c6478',c:'#4a5164'}),
    SUB('สิงโต','🦁',9,'เจ้าป่าไม่ต้องอธิบาย',{str:1.5,skill:sk('คำราม','🦁',3,{stun:.25,up:.12})},{s:'#e0a850',h:'#a8542a'}),
    SUB('เสือชีตาห์','🐆',9,'กะพริบตาก็ถึงแล้ว',{spd:2,sta:-1,first:true,skill:sk('ตะครุบ','🐆',3,{x:1.5})},{s:'#e8b83a',c:'#8a6a2a'}),
    SUB('หมี','🐻',10,'กอดแน่นจนกระดูกลั่น',{str:1,dur:1.5,spd:-1,skill:sk('ตะปบ','🐻',3,{x:1.6})},{s:'#7a4a2a',h:'#5a3219',z:1.12}),
    SUB('อินทรี','🦅',9,'เห็นจุดอ่อนจากก้อนเมฆ',{pierce:.2,dodge:.08,look:'wing',skill:sk('ดิ่งเวหา','🦅',3,{x:1.7})},{s:'#6b4a2a',h:'#f1f3f5'}),
    SUB('งู','🐍',9,'กัดทีเดียว ที่เหลือคือเวลา',{burn:.05,dotName:'พิษงู',dodge:.05,look:'poison',skill:sk('ฉกพิษ','🐍',3,{x:1,dot:.06,dotN:'พิษงู'})},{s:'#5a9a3a',h:'#5a9a3a',st:'bald',c:'#3a6a2a',x:['tail']}),
    SUB('เต่า','🐢',9,'ช้าแต่ไม่เคยแพ้เพราะรีบ',{dur:2.5,reduce:.12,spd:-2,skill:sk('หดเข้ากระดอง','🐢',3,{guard:.5,heal:.05})},{s:'#7aa85a',h:'#5a7a3a',st:'bald',c:'#6b5230'}),
    SUB('ลิง','🐒',10,'ซนจนศัตรูเวียนหัว',{spd:.5,dodge:.1,iq:1,skill:sk('ปาของใส่','🍌',3,{x:.5,hits:3})},{s:'#b07a4a',h:'#6b4426'}),
    SUB('ช้าง','🐘',8,'ไม่เคยลืมคนที่ทำร้าย',{hpMul:1.3,str:1.5,spd:-1.5,look:'quake',skill:sk('กระทืบแผ่นดิน','🐘',4,{x:1.8,stun:.2},['earth','#adb5bd'])},{s:'#8f97a4',h:'#8f97a4',st:'bald',c:'#6a7280',z:1.18}),
    SUB('แมว','🐈',9,'มีเก้าชีวิต แต่ใช้ไปแล้วบ้าง',{dodge:.12,reviveFight:.3,sta:-.5},{s:'#2a2832',h:'#2a2832',c:'#3a3848',ey:'#ffe066'}),
    SUB('จิ้งจอกเก้าหาง','🦊',2,'หนึ่งหางต่อหนึ่งร้อยปี',{all:1,iq:1,burn:.05,dotName:'ไฟจิ้งจอก',look:['tent','fire'],skill:sk('เปลวจิ้งจอก','🦊',3,{x:1.7,stun:.2},['fire','#74c0fc'])},{s:'#f4ead8',h:'#ff922b',c:'#c9413a',c2:'#ffd43b'})]},
  {k:'monster',n:'มอนส์เตอร์',e:'👾',w:10,d:'ร่างกายประหลาดและฆ่ายาก แต่สมองไม่ค่อยไป',pw:'dark',fav:['dark','body'],fx:{dur:.5,hpMul:1.1,iq:-.5,weak:['light'],tag:'monster'},
    look:{s:'#8fbf6a',h:'#4a2f6a',st:'wild',ey:'#ffd43b',c:'#3a3450',c2:'#9be05a',t:'#2a2438',x:['horns']},subs:[
    SUB('ซอมบี้','🧟',10,'ตายแล้ว แต่ไม่ยอมนอน',{reviveMulti:.25,spd:-1,tag:'undead',skill:sk('กัดติดเชื้อ','🧟',3,{x:1,dot:.05,dotN:'เชื้อซอมบี้'})},{s:'#8aa884',h:'#3a3a30',st:'short',c:'#5a5040',x:['stitch']}),
    SUB('สไลม์','🟢',10,'ตบแล้วเด้ง',{reduce:.2,str:-.5,look:'stretch',skill:sk('ดูดซึม','🟢',3,{x:1,ls:1})},{s:'#69db7c',h:'#69db7c',st:'bald',c:'#40b858'}),
    SUB('โครงกระดูก','💀',10,'ไม่มีเนื้อให้เจ็บ',{crit:.1,reviveFight:.35,hpMul:.9,tag:'undead',skill:sk('ปากระดูก','🦴',3,{x:.55,hits:3})},{s:'#f1e8d6',h:'#f1e8d6',st:'bald',c:'#2a2832',x:['stitch']}),
    SUB('กอบลิน','👺',10,'เล็ก เร็ว และขี้โกง',{spd:1.5,crit:.08,dur:-.5,skill:sk('แทงข้างหลัง','🗡️',3,{x:1.6})},{s:'#6fa04a',h:'#3a4a20',st:'bald',c:'#7a5230',x:['ears']}),
    SUB('ออร์ก','👹',10,'เจรจาด้วยขวาน',{str:1.5,dur:.5,spd:-.5,skill:sk('บ้าคลั่ง','👹',3,{up:.15,x:1.1})},{s:'#5a8a4a',h:'#1d1a22',st:'pony',c:'#6b4426',z:1.12}),
    SUB('แวมไพร์','🧛',8,'ยิ้มแล้วต้องระวังคอ',{lifesteal:.18,spd:.5,tag:'undead',look:'dark',skill:sk('ดูดเลือด','🩸',3,{x:1.3,ls:1},['domain','#c92a2a'])},{s:'#ead8dc',h:'#17131c',st:'short',ey:'#ff2a3c',c:'#2a1420',c2:'#e8e0e4',x:['cape'],cp:'#7a1424'}),
    SUB('ผี','👻',9,'ชกทะลุ แล้วก็หนาว',{dodge:.2,dur:-1,stun:.08,tag:'undead',look:'ghost',skill:sk('หลอกหลอน','👻',3,{stun:.4})},{s:'#e8ecf8',h:'#c8d0ea',st:'long',c:'#d8def2',c2:'#a8b4dc'}),
    SUB('มนุษย์หมาป่า','🐺',8,'คืนพระจันทร์เต็มดวงไม่รับสาย',{str:1,spd:1,rampUp:.05,skill:sk('กรงเล็บจันทร์','🌕',3,{x:.8,hits:2})},{s:'#6b5a4a',h:'#4a3a2c',c:'#4a3a5a',x:['cat','tail']}),
    SUB('มัมมี่','🪦',9,'ห่อมาสามพันปี',{reduce:.12,burn:.03,dotName:'คำสาปสุสาน',tag:'undead',skill:sk('พันธนาการผ้า','🧻',3,{stun:.35})},{s:'#d8c8a0',h:'#d8c8a0',st:'bald',c:'#c4b080',x:['stitch']}),
    SUB('เมดูซ่า','🐍',6,'อย่าสบตา',{stun:.15,iq:1,look:'tent',skill:sk('จ้องเป็นหิน','👁️',4,{stun:.75},['earth','#94d82d'])},{s:'#9ac27a',h:'#4f8a3a',st:'wild',c:'#5a3a6a',ey:'#ffe066'}),
    SUB('มังกร','🐲',2,'ไฟหนึ่งอึก เท่ากับเมืองหนึ่งเมือง',{all:1,dur:.5,burn:.05,dotName:'ไฟมังกร',tag:'dragon',look:['wing','fire'],skill:sk('ลมหายใจมังกร','🐲',3,{x:2,dot:.04,dotN:'ไฟมังกร'},['fire','#ff6b00'])},{s:'#c23b2a',h:'#7a1f18',st:'bald',c:'#8a2418',c2:'#ffc72e',x:['horns','tail'],z:1.12})]},
  {k:'dino',n:'ไดโนเสาร์',e:'🦕',w:8,d:'พละกำลังยุคดึกดำบรรพ์ แต่ไม่ถนัดคิด และแพ้ความหนาว',pw:'body',fav:['body','elem'],fx:{str:1,dur:.5,hpMul:1.1,iq:-1.5,weak:['ice'],tag:'dino',look:'tail'},
    look:{s:'#6f9a4a',h:'#4a6a30',st:'bald',ey:'#ffd43b',c:'#5a7a3a',c2:'#d8c88a',t:'#3f5a28',x:['tail','nose']},subs:[
    SUB('ทีเร็กซ์','🦖',8,'แขนสั้น แต่ไม่ได้ใช้แขน',{str:1.5,crit:.1,spd:-.5,look:['tail','giant'],skill:sk('งับราชันย์','🦖',3,{x:2},['punch','#94d82d'])},{s:'#7a5a3a',c:'#5a4028',z:1.18}),
    SUB('แรปเตอร์','🦖',10,'ฉลาดเกินไปหน่อย',{spd:1.5,iq:1.5,extraHit:.15,skill:sk('กรงเล็บเคียว','🦖',3,{x:.7,hits:3})},{s:'#8a7a3a',c:'#6a5a2a'}),
    SUB('ไทรเซราทอปส์','🦏',10,'สามเขา หนึ่งเหตุผล',{dur:1.5,reduce:.1,skill:sk('พุ่งชนสามเขา','🦏',3,{x:1.6,stun:.2})},{s:'#8f8a6a',c:'#6b664a',x:['tail','horns','horn1','nose']}),
    SUB('สเตโกซอรัส','🦕',10,'หลังเป็นดาบ หางเป็นหนาม',{dur:1,reflect:.2,skill:sk('ฟาดหางหนาม','🦕',3,{x:1.4})},{s:'#a86a3a',c:'#7a4a24'}),
    SUB('เทอราโนดอน','🦅',9,'เจ้าเวหาก่อนมีนก',{spd:1.5,dodge:.12,str:-.5,look:'wing',skill:sk('โฉบถล่ม','🦅',3,{x:1.5})},{s:'#b08a5a',c:'#7a5a34'}),
    SUB('แองคิโลซอรัส','🛡️',10,'รถถังที่กินหญ้า',{dur:2.5,reduce:.12,spd:-1,look:['tail','metal'],skill:sk('กระบองหาง','🔨',3,{x:1.2,stun:.35})},{s:'#6a6a5a',c:'#4a4a3e'}),
    SUB('บราคิโอซอรัส','🦕',8,'หัวอยู่คนละอากาศกับเท้า',{hpMul:1.4,sta:1,spd:-1.5,look:['tail','giant','quake'],skill:sk('เหยียบสะเทือน','🦶',4,{x:1.8,stun:.2},['earth','#c9a24a'])},{s:'#7a96a8',c:'#5a7484',z:1.22}),
    SUB('สไปโนซอรัส','🐊',8,'บกก็ได้ น้ำก็ได้ กัดก็ได้',{str:1,sta:1,lifesteal:.08,skill:sk('ขย้ำลากลงน้ำ','🐊',3,{x:1.5,ls:.3})},{s:'#9a4a3a',c:'#6a2f24',x:['tail','fin','nose']}),
    SUB('โมซาซอรัส','🌊',7,'สิ่งที่ฉลามกลัว',{str:1,hpMul:1.2,look:['tail','water'],skill:sk('วังวนยักษ์','🌀',4,{x:1.8},['ice','#339af0'])},{s:'#2f5a7a',c:'#1f4058',x:['fin','tail','nose']}),
    SUB('ไททันโนดราก้อน','🐉',2,'ฟอสซิลที่ไม่มีใครกล้าขุด',{all:1,str:1,burn:.04,dotName:'ไฟบรรพกาล',look:['tail','giant','lava'],skill:sk('อุกกาบาตดับยุค','☄️',4,{x:2.4},['boom','#ff6b00'])},{s:'#4a2f3a',c:'#33202a',c2:'#ff922b',z:1.22})]},
  {k:'robot',n:'หุ่นยนต์',e:'🤖',w:8,d:'แม่นยำและไม่รู้จักเจ็บ แต่ซ่อมตัวเองไม่ได้ดีและกลัวไฟฟ้า',pw:'tech',fav:['tech'],fx:{dur:.5,iq:1,reduce:.08,regen:-.01,weak:['elec'],tag:'robot',look:'metal'},
    look:{s:'#b4bcc8',h:'#6a7484',st:'bald',ey:'#4ff0ff',c:'#39404e',c2:'#4ff0ff',t:'#2b303c',x:['metal','antenna']},subs:[
    SUB('หุ่นรบ','🤖',10,'เปิดเครื่องมาก็พร้อมยิง',{str:1,pierce:.15,skill:sk('ยิงมิสไซล์','🚀',3,{x:1.6},['boom','#ff922b'])},{c:'#4a5a3a'}),
    SUB('หุ่นแม่บ้าน','🧹',10,'กวาดทุกอย่าง รวมถึงคุณ',{regen:.05,spd:.5,skill:sk('ซ่อมบำรุง','🔧',3,{heal:.12})},{s:'#e8d8d0',h:'#5a3a4a',st:'bob',c:'#1f2130',c2:'#f1f3f5'}),
    SUB('ไซบอร์ก','🦾',10,'เหลือความเป็นคนอยู่ 12%',{str:1,spd:.5,skill:sk('หมัดไฮดรอลิก','🦾',3,{x:1.5})},{s:'#d8a888',h:'#2a2430',st:'spiky',c:'#454d5c'}),
    SUB('แอนดรอยด์','👤',10,'เหมือนคนจนตัวเองก็ลืม',{iq:1.5,dodge:.1,skill:sk('คำนวณจุดอ่อน','📊',3,{x:1.4,up:.08})},{s:'#f0dcd4',h:'#dfe6f2',st:'bob',c:'#dfe6f2',c2:'#4dabf7'}),
    SUB('โดรนฝูง','🛸',9,'หนึ่งสมอง หลายใบพัด',{spd:1,dodge:.08,summon:[SM('โดรน','🛸',{k:'item',c:3,p:.35,x:.35,hp:.06,bl:.12})]},{c:'#2f3a4a',c2:'#ff5468'}),
    SUB('หุ่นขุดเจาะ','⛏️',9,'ไม่มีอะไรที่เจาะไม่เข้า',{pierce:.35,str:.5,spd:-.5,skill:sk('สว่านทะลวง','🌀',3,{x:1.7},['summon','#ffc72e'])},{s:'#e0a030',c:'#7a5a1a'}),
    SUB('รถแปลงร่าง','🚗',8,'ซิ่งได้ ต่อยได้',{spd:1.5,dur:.5,skill:sk('ชนเต็มสปีด','🚗',3,{x:1.6})},{s:'#d0342c',c:'#8a1f1a',c2:'#f1f3f5'}),
    SUB('หุ่นไอน้ำ','⚙️',9,'เก่าแต่ไม่แก่',{dur:1,sta:1,spd:-1,burn:.03,dotName:'ไอน้ำร้อน',skill:sk('พ่นไอร้อน','♨️',3,{dot:.05,dotN:'ไอน้ำร้อน',stun:.15})},{s:'#b8803a',c:'#6b4426',c2:'#e0b060'}),
    SUB('หุ่นยักษ์','🗿',6,'นักบินอยู่ตรงไหนก็ไม่รู้',{str:1.5,hpMul:1.3,spd:-1.5,look:['metal','giant'],skill:sk('ปืนใหญ่อก','💥',4,{x:2},['beam','#4dabf7'])},{s:'#d8dee8',h:'#c92a2a',c:'#2f4f9e',c2:'#ffc72e',z:1.22}),
    SUB('เอไอที่ตื่นรู้','🧿',2,'มันคิดก่อนคุณเสมอ',{all:1,iq:2,dodge:.12,look:['metal','elec'],skill:sk('แฮ็กความจริง','🧿',3,{x:1.6,stun:.35},['bolt','#4ff0ff'])},{s:'#1f2433',h:'#4ff0ff',st:'long',ey:'#ff2a6a',c:'#12151f'})]},
  {k:'giant',n:'ยักษ์',e:'🗿',w:7,d:'แข็งแรงและเลือดเยอะที่สุด แต่ช้าและโดนตีง่าย',pw:'body',fav:['body','elem'],fx:{str:1.5,hpMul:1.25,spd:-1.5,dodge:-.05,tag:'giant',look:'giant'},
    look:{s:'#cf9a72',h:'#a8542a',st:'long',c:'#7a5230',c2:'#c9a878',t:'#5c3d26',z:1.22,x:['beard']},subs:[
    SUB('ยักษ์ภูเขา','⛰️',10,'นอนทีนึกว่าเป็นวิว',{dur:1.5,look:['giant','quake'],skill:sk('ทุบภูผา','⛰️',4,{x:1.9,stun:.2},['earth','#c9a878'])},{s:'#9a8a78',h:'#6a5a4a'}),
    SUB('ไซคลอปส์','👁️',10,'ตาเดียว มองเป้าเดียว',{str:.5,crit:.12,skill:sk('จ้องแล้วทุบ','👁️',3,{x:1.7})},{s:'#c98a62',st:'bald'}),
    SUB('ยักษ์น้ำแข็ง','🧊',9,'ลมหายใจคือฤดูหนาว',{stun:.12,dur:.5,look:['giant','ice'],weak:['fire'],skill:sk('ลมหายใจเยือกแข็ง','🧊',3,{x:1.2,stun:.35},['ice','#a5d8ff'])},{s:'#a5cfe8',h:'#e7f5ff',c:'#4a7a9a'}),
    SUB('ยักษ์ไฟ','🔥',9,'อย่ายืนใต้เครา',{burn:.05,dotName:'ไฟยักษ์',look:['giant','fire'],weak:['ice'],skill:sk('กำปั้นเพลิง','🔥',3,{x:1.5,dot:.04,dotN:'ไฟยักษ์'},['fire','#ff922b'])},{s:'#b8482a',h:'#ffa94d',c:'#4a1f18'}),
    SUB('ยักษ์วัดแจ้ง','👺',8,'เฝ้าประตูมาหลายร้อยปี',{dur:1,reduce:.08,look:['giant','gold'],skill:sk('กระบองทอง','🏯',3,{x:1.7})},{s:'#3f9a6a',h:'#ffc72e',st:'bald',c:'#c92a2a',c2:'#ffc72e',x:['crown']}),
    SUB('โทรลล์','🧌',10,'ตัดแขนไปก็งอกใหม่',{regen:.06,iq:-1,skill:sk('ฟื้นเนื้อเยื่อ','🧌',3,{heal:.14})},{s:'#7a9a7a',h:'#4a5a3a',st:'wild'}),
    SUB('โกเลมหิน','🪨',9,'ไม่มีชีวิต เลยไม่กลัวตาย',{dur:2,reduce:.12,spd:-.5,look:['giant','earth'],skill:sk('ปาหินยักษ์','🪨',3,{x:1.5})},{s:'#8a8478',h:'#8a8478',st:'bald',c:'#6a6458',ey:'#ffa94d'}),
    SUB('ยักษ์พายุ','⛈️',7,'ฟ้าร้องเพราะเขาหัวเราะ',{spd:1,stun:.1,look:['giant','elec'],skill:sk('ค้อนฟ้า','⛈️',3,{x:1.6,stun:.2},['bolt','#ffe066'])},{s:'#8a9ac2',h:'#e9ecef',c:'#3a4468'}),
    SUB('ยักษ์แบกโลก','🌍',2,'ถ้าเขาจาม โลกจะร่วง',{all:1,str:1,dur:1,look:['giant','quake','gold'],skill:sk('ปล่อยโลกหล่น','🌍',4,{x:2.5},['boom','#4dabf7'])},{s:'#c9a06a',h:'#f1f3f5',c2:'#ffd43b',x:['beard','star']})]},
  {k:'angel',n:'เทวดา',e:'👼',w:5,d:'ศักดิ์สิทธิ์และฟื้นตัวดี แต่ไม่ถนัดทำร้ายใคร และแพ้ความมืด',pw:'holy',fav:['holy','elem'],fx:{all:.5,regen:.03,dodge:.05,dmg:.95,weak:['dark'],tag:'angel',look:['halo','wing']},
    look:{s:'#f6e0c8',h:'#ffe9a8',st:'long',c:'#f7f7fa',c2:'#ffd43b',t:'#e4e6f0',x:['star','cape'],cp:'#ffffff'},subs:[
    SUB('เทวดาผู้พิทักษ์','🛡️',10,'ยืนข้างหลังคุณตลอดเวลา',{dur:1.5,reduce:.12,skill:sk('ปีกคุ้มภัย','🪽',3,{guard:.45,heal:.06})},{c:'#dfe9f7',c2:'#74c0fc'}),
    SUB('คิวปิด','💘',10,'ยิงแม่น แต่เลือกเป้าไม่ค่อยเก่ง',{spd:1,sureHit:true,skill:sk('ศรรัก','💘',3,{x:.9,stun:.4})},{h:'#f0a8c0',st:'spiky',c2:'#ff8fb4'}),
    SUB('เทวดานักรบ','⚔️',9,'สันติภาพต้องใช้ดาบ',{str:1.5,bane:['demon','undead'],skill:sk('ดาบแสง','⚔️',3,{x:1.7},['slash','#ffe066'])},{h:'#e6b84a',st:'short',c:'#cfd8e6'}),
    SUB('เทวดาพยาบาล','💉',9,'สวรรค์ก็มีเวร',{regen:.04,sta:1,skill:sk('แสงเยียวยา','✨',3,{heal:.18})},{c2:'#ff8787'}),
    SUB('เทวดาพิณ','🎶',9,'ดีดทีเดียว ทั้งสนามเงียบ',{iq:1.5,stun:.1,skill:sk('บทเพลงสวรรค์','🎶',3,{stun:.3,up:.1})},{h:'#c9a6ff'}),
    SUB('เทวดาตกสวรรค์','🖤',6,'ขึ้นไปไม่ได้แล้ว เลยไม่ต้องสุภาพ',{str:1,dmg:1.25,regen:-.03,look:['wing','dark'],weak:['light'],skill:sk('ขนนกทมิฬ','🖤',3,{x:.7,hits:3})},{h:'#2a2430',c:'#1f1a28',c2:'#9775fa',x:['cape'],cp:'#1a1522'}),
    SUB('อัครเทวดา','😇',5,'ชื่อนี้มีแค่ไม่กี่องค์',{all:1,dmg:1.1,skill:sk('หอกสวรรค์','🔱',3,{x:1.8},['beam','#ffe066'])},{c2:'#ffc72e',x:['star','cape','crown']}),
    SUB('เซราฟิม','🪽',2,'หกปีก ไม่มีใครเคยเห็นหน้า',{all:1.5,burn:.05,dotName:'เพลิงศักดิ์สิทธิ์',regen:.02,look:['halo','wing','gold'],skill:sk('เพลิงหกปีก','🪽',3,{x:2,heal:.08},['domain','#ffd43b'])},{c:'#fff3bf',c2:'#ff922b'})]},
  {k:'demon',n:'ปีศาจ',e:'😈',w:6,d:'ดุดันและดูดกลืนชีวิต กินศัตรูแล้วแกร่งขึ้น แต่แพ้แสงศักดิ์สิทธิ์',pw:'dark',fav:['dark','elem'],fx:{str:1,lifesteal:.08,devour:.35,weak:['light'],tag:'demon'},
    look:{s:'#c8483e',h:'#e9e0d8',st:'long',ey:'#ffd43b',c:'#2a2030',c2:'#8c2030',t:'#2a2030',x:['horns','tail']},subs:[
    SUB('อิมป์','👿',10,'ตัวเล็ก เสียงดัง',{spd:1.5,dodge:.1,str:-.5,skill:sk('ไฟแกล้ง','👿',3,{x:1,dot:.04,dotN:'ไฟนรก'})},{s:'#d8603a',st:'bald'}),
    SUB('ปีศาจเพลิง','🔥',10,'เกิดในเตาหลอมของนรก',{burn:.05,dotName:'ไฟนรก',look:'fire',skill:sk('เปลวอเวจี','🔥',3,{x:1.5,dot:.04,dotN:'ไฟนรก'},['fire','#ff6b6b'])},{h:'#ff922b',st:'wild'}),
    SUB('ซัคคิวบัส','💋',9,'ฝันดี แล้วไม่ตื่น',{iq:1,stun:.12,look:'wing',skill:sk('จูบดูดวิญญาณ','💋',3,{x:1,ls:1,stun:.2})},{s:'#e8b0b8',h:'#7a1f4a',c:'#5a1838'}),
    SUB('ปีศาจเงา','🌑',9,'อยู่ใต้เท้าคุณมาตั้งนาน',{dodge:.15,crit:.1,look:'dark',skill:sk('เงากลืน','🌑',3,{x:1.7})},{s:'#2a2438',h:'#1a1626',c:'#17131f',ey:'#c9a6ff'}),
    SUB('ปีศาจตะกละ','🍖',9,'หิวตลอดเวลา รวมถึงตอนนี้',{hpMul:1.2,devour:.25,spd:-.5,skill:sk('เขมือบ','🍖',3,{x:1.3,ls:.8})},{s:'#a83a5a',st:'bald',z:1.12}),
    SUB('ปีศาจกระจก','🪞',8,'หน้าคุณเหมาะกับเขามากกว่า',{reflect:.25,iq:.5,skill:sk('สะท้อนร้าย','🪞',3,{x:1.2,guard:.25})},{s:'#a8b4c8',h:'#d8e0ee',c:'#4a5468'}),
    SUB('ปีศาจโรคา','🦠',8,'จามใส่ก็ถือว่าโจมตี',{burn:.06,dotName:'โรคระบาด',antiRegen:true,look:'poison',skill:sk('แพร่เชื้อ','🦠',3,{dot:.07,dotN:'โรคระบาด'})},{s:'#8a9a4a',h:'#5a6a2a',c:'#3a4020'}),
    SUB('ขุนนางนรก','🎩',5,'สุภาพจนน่ากลัว',{all:1,crit:.1,look:['wing','dark'],skill:sk('สัญญาเลือด','📜',3,{x:1.6,up:.12},['domain','#c92a2a'])},{s:'#e0c8c8',h:'#1d1a22',st:'short',c:'#3a1020',c2:'#ffc72e',x:['horns','cape'],cp:'#5a0f1f'}),
    SUB('บาอัลโบราณ','🐐',2,'ชื่อที่ห้ามเรียกสามครั้ง',{all:1.5,lifesteal:.08,look:['dark','face'],skill:sk('พิธีบูชายัญ','🐐',3,{x:2,ls:.4},['domain','#ff2d2d'])},{s:'#3a2430',h:'#e9e0d8',c:'#1a0f18',c2:'#ff5468'})]},
  {k:'demigod',n:'ครึ่งเทพเจ้า',e:'⚜️',w:4,d:'เลือดเทพครึ่งหนึ่ง แข็งแกร่งรอบด้าน แต่ครึ่งที่เป็นมนุษย์แพ้ความมืด',pw:'holy',fav:['holy','elem','body'],fx:{all:1,weak:['dark'],tag:'demigod',look:'gold'},
    look:{s:'#e0a878',h:'#e6b84a',st:'spiky',c:'#f4f0e4',c2:'#ffc72e',t:'#c9a24a',x:['cape','star'],cp:'#2f5fc4'},subs:[
    SUB('บุตรแห่งสายฟ้า','⚡',10,'พ่อไม่ค่อยอยู่บ้าน แต่ทิ้งฟ้าไว้ให้',{str:.5,stun:.12,look:['gold','elec'],skill:sk('สายฟ้าบิดา','⚡',3,{x:1.7,stun:.2},['bolt','#ffe066'])},{}),
    SUB('บุตรแห่งท้องทะเล','🔱',10,'คลื่นลุกขึ้นยืนต้อนรับ',{sta:1,regen:.03,look:['gold','water'],skill:sk('ตรีศูลคลื่น','🔱',3,{x:1.6,heal:.06},['ice','#4dabf7'])},{h:'#2f8a9e',cp:'#1f6a8a'}),
    SUB('บุตรแห่งสงคราม','🛡️',10,'ของเล่นชิ้นแรกคือโล่',{str:1,rampUp:.06,skill:sk('ศึกไม่สิ้นสุด','⚔️',3,{x:.8,hits:2,up:.08})},{h:'#7a2a1a',cp:'#a82a1a'}),
    SUB('บุตรแห่งดวงอาทิตย์','☀️',9,'ส่องกระจกแล้วกระจกละลาย',{dmg:1.15,burn:.04,dotName:'แสงแผดเผา',look:['gold','light'],skill:sk('รถศึกสุริยะ','☀️',3,{x:1.7},['fire','#ffd43b'])},{h:'#ffd45a',cp:'#e8862c'}),
    SUB('บุตรแห่งจันทรา','🌙',9,'เงียบ เย็น และแม่น',{spd:1,crit:.15,look:['gold','star'],skill:sk('ศรจันทร์เสี้ยว','🌙',3,{x:1.8},['slash','#c5d0ff'])},{h:'#dfe6f2',st:'long',cp:'#3a4a86'}),
    SUB('บุตรแห่งยมโลก','💀',8,'เล่นซ่อนหากับวิญญาณ',{lifesteal:.1,summon:[SM('วิญญาณรับใช้','👻',{k:'shadow',c:2,p:.4,x:.4,hp:.12})],look:['gold','dark'],weak:['light']},{h:'#1d1a22',cp:'#2a1f3a'}),
    SUB('วีรบุรุษกึ่งเทพ','🏛️',7,'ทำภารกิจครบสิบสองข้อแล้ว',{str:1.5,dur:1,skill:sk('ทุ่มสิงโต','🦁',3,{x:1.9})},{h:'#6b3a1e',st:'short',x:['cape','beard'],cp:'#c9a24a'}),
    SUB('ทายาทเทพโชคชะตา','🎡',2,'วงล้อหมุนตามนิ้วของเขา',{all:1,crit:.15,dodge:.15,chaos:true,skill:sk('หมุนชะตา','🎡',3,{x:1.6,stun:.3,heal:.06},['domain','#ffd43b'])},{h:'#c9a6ff',cp:'#7048e8',x:['cape','crown']})]},
  {k:'demonking',n:'ราชาปีศาจ',e:'👑',w:2.5,d:'ผู้ปกครองความมืด แรงกดดันทำให้ศัตรูอ่อนลง แต่แพ้แสงและนักบุญทุกคนอยากฆ่า',pw:'dark',fav:['dark','space'],fx:{all:1,str:.5,drain:.5,devour:.3,weak:['light'],tag:['demonking','demon'],look:['face','dark']},
    look:{s:'#7a3a6a',h:'#1a1420',st:'wild',ey:'#ff2a3c',c:'#1f1526',c2:'#c92a2a',t:'#17101e',z:1.1,x:['horns','cape'],cp:'#4a0f1f'},subs:[
    SUB('ราชาปีศาจเพลิง','🔥',10,'บัลลังก์ของเขาไม่เคยเย็น',{burn:.06,dotName:'เพลิงราชันย์',look:'fire',skill:sk('มหาอเวจี','🔥',3,{x:1.9,dot:.04,dotN:'เพลิงราชันย์'},['fire','#ff2d2d'])},{h:'#ff6b2a',cp:'#8a1f0f'}),
    SUB('ราชาปีศาจน้ำแข็ง','❄️',10,'หัวใจเย็นกว่าปราสาท',{stun:.15,dur:.5,look:'ice',skill:sk('สุสานน้ำแข็ง','❄️',3,{x:1.5,stun:.4},['ice','#a5d8ff'])},{s:'#9ab4d8',h:'#e7f5ff',cp:'#2a4a7a'}),
    SUB('ราชาปีศาจขี้เกียจ','🛌',9,'เสียดายที่ต้องลุก',{dur:1.5,regen:.06,spd:-1,skill:sk('หาวใส่โลก','🥱',4,{x:2.2,heal:.08},['boom','#9775fa'])},{h:'#8a7ab0',st:'long'}),
    SUB('ราชาปีศาจจอมเวท','📕',9,'อ่านคัมภีร์ต้องห้ามก่อนนอน',{iq:2,dmg:1.15,look:'star',skill:sk('เวทมนตร์ชั้นที่สิบ','📕',3,{x:2},['sphere','#cc5de8'])},{h:'#e9e0f8',st:'long',cp:'#3a1f6a'}),
    SUB('ราชินีปีศาจ','🥀',9,'เธอไม่เคยขอ เธอสั่ง',{spd:1,lifesteal:.12,look:'blood',skill:sk('กุหลาบเลือด','🥀',3,{x:1.6,ls:.6},['slash','#ff5468'])},{s:'#ead0dc',h:'#c2255c',st:'long',x:['horns','cape','crown'],cp:'#7a0f34'}),
    SUB('ราชาปีศาจกองทัพ','🏴',8,'หนึ่งคำสั่ง หมื่นคมดาบ',{summon:[SM('อัศวินปีศาจ','⚔️',{k:'shadow',c:3,p:.4,x:.45,hp:.14})]},{cp:'#1a1a2a'}),
    SUB('จอมมารผู้กลับมาเกิด','🌘',2,'แพ้ผู้กล้ามาแล้วเก้าสิบเก้าครั้ง',{all:1,reviveFight:.5,rampUp:.06,skill:sk('ดาบครั้งที่หนึ่งร้อย','🌘',3,{x:2.3},['slash','#9775fa'])},{h:'#dcd8ec',ey:'#ffd43b',cp:'#241a3a'})]},
  {k:'star',n:'ตัวตนแห่งดวงดาว',e:'🌠',w:1.8,d:'ร่างที่เกิดจากแสงของจักรวาล พลังมหาศาลแต่ร่างกายนี้ใช้ได้ไม่ถนัด',pw:'space',fav:['space','elem'],fx:{all:1.5,dmg:1.1,dur:-.5,tag:'star',look:['star']},
    look:{s:'#5a4a9e',h:'#c9b6ff',st:'long',ey:'#ffffff',c:'#241d4a',c2:'#ffe066',t:'#1a1538',x:['star','cape'],cp:'#3a2f7a'},subs:[
    SUB('ดาวฤกษ์','⭐',10,'ให้แสงมาหมื่นล้านปี ไม่เคยเก็บเงิน',{burn:.06,dotName:'เปลวสุริยะ',look:['star','light'],skill:sk('เปลวสุริยะ','⭐',3,{x:1.8},['fire','#ffd43b'])},{s:'#f0b84a',h:'#fff3bf'}),
    SUB('ดาวนิวตรอน','⚪',9,'ช้อนชาเดียวหนักพันล้านตัน',{dur:2.5,str:1,spd:-1,skill:sk('หมัดหนาแน่น','⚪',3,{x:2},['punch','#e7f5ff'])},{s:'#dfe9f7',h:'#a5d8ff'}),
    SUB('หลุมดำ','⚫',7,'แม้แต่แสงก็ไม่เคยกลับมาเล่า',{lifesteal:.15,drain:.5,look:['star','dark'],skill:sk('ขอบฟ้าเหตุการณ์','⚫',3,{x:1.7,ls:.6},['domain','#7048e8'])},{s:'#1a1626',h:'#2a2040',ey:'#ff922b'}),
    SUB('ดาวหาง','☄️',10,'มาครั้งเดียวในเจ็ดสิบหกปี',{spd:2.5,first:true,skill:sk('หางน้ำแข็ง','☄️',3,{x:1.7},['boom','#74c0fc'])},{s:'#74c0fc',h:'#e7f5ff'}),
    SUB('เนบิวลา','🌌',9,'ที่ที่ดวงดาวเกิด',{regen:.06,sta:1,skill:sk('กำเนิดดาว','🌌',3,{heal:.15,up:.1})},{s:'#c25a9e',h:'#8a6af0'}),
    SUB('กลุ่มดาว','✨',8,'เส้นที่คนลากให้ กลายเป็นตัวตน',{iq:2,crit:.15,skill:sk('ศรกลุ่มดาว','✨',3,{x:.6,hits:4})},{}),
    SUB('ซูเปอร์โนวา','💥',2,'การตายที่สว่างที่สุด',{all:1,dmg:1.25,reviveFight:.4,look:['star','fire'],skill:sk('มหาระเบิดดารา','💥',4,{x:2.8},['boom','#ffe066'])},{s:'#ff8a4a',h:'#ffffff'})]},
  {k:'god',n:'พระเจ้า',e:'🕉️',w:1,d:'อยู่เหนือทุกเผ่าพันธุ์ จุดอ่อนเดียวคือความมืดที่ไม่เคยศรัทธาใคร',pw:'holy',fav:['holy','space','elem'],fx:{all:2,dmg:1.15,regen:.02,weak:['dark'],tag:'god',look:['halo','gold']},
    look:{s:'#f3d8b8',h:'#ffffff',st:'long',ey:'#ffc72e',c:'#ffffff',c2:'#ffc72e',t:'#efe6cf',x:['star','cape','beard'],cp:'#ffe9a8'},subs:[
    SUB('เทพสงคราม','⚔️',10,'ศึกไหนก็เป็นศึกของเขา',{str:1.5,extraHit:.15,skill:sk('หมื่นศาสตรา','⚔️',3,{x:.8,hits:3},['summon','#ffd43b'])},{h:'#a83a22',c:'#8a2a1a',cp:'#c92a2a'}),
    SUB('เทพแห่งความตาย','💀',9,'ไม่เคยมาสาย',{erase:.03,lifesteal:.1,look:['dark','gold'],weak:['light'],skill:sk('เคียววิญญาณ','💀',3,{x:2},['slash','#868e96'])},{s:'#d8d8e0',h:'#1d1a22',c:'#17131f',cp:'#17131f'}),
    SUB('เทพธิดาแห่งชีวิต','🌸',9,'ทุกย่างก้าวมีดอกไม้บาน',{regen:.05,hpMul:1.2,look:['halo','vine'],skill:sk('ลมหายใจแรก','🌸',3,{heal:.2,up:.08})},{h:'#ff8fc4',c2:'#ff8fc4',x:['star','flower','cape']}),
    SUB('เทพกาลเวลา','⏳',8,'เรื่องนี้เขาดูจบแล้ว',{spd:1.5,dodge:.15,look:['gold','time'],skill:sk('หยุดเข็มนาฬิกา','⏳',3,{x:1.5,stun:.5},['time','#ffd43b'])},{h:'#c9a24a',cp:'#5a4a2a'}),
    SUB('เทพปัญญา','🦉',9,'ตอบคำถามที่คุณยังไม่ได้ถาม',{iq:3,dodge:.1,skill:sk('ความจริงข้อสุดท้าย','🦉',3,{x:1.8},['beam','#74c0fc'])},{c2:'#4dabf7',cp:'#2f5fc4'}),
    SUB('เทพขี้เล่น','🃏',9,'โลกนี้คือมุกตลกของเขา',{dodge:.15,chaos:true,skill:sk('มุกสวรรค์','🃏',3,{x:1.6,stun:.3},['boom','#f783ac'])},{h:'#69db7c',st:'spiky',c:'#7048e8',x:['star','cape']}),
    SUB('ผู้สร้าง','🌌',2,'วันแรกเขาสร้างแสง วันที่เจ็ดเขาสร้างคุณ',{all:1.5,erase:.03,look:['halo','gold','star'],skill:sk('จงมีแสง','🌌',3,{x:2.4},['domain','#ffffff'])},{c2:'#c9a6ff',cp:'#ffffff'})]}
];
/* one spun race = the race and its subrace as one thing (fx added together) */
const listOf=v=>v==null?[]:[].concat(v);
function mixFx(a,b){const o={...a};for(const k in b){const v=b[k];
  if(k==='dmg'||k==='hpMul') o[k]=+((o[k]??1)*v).toFixed(4);
  else if(k==='look'||k==='tag') o[k]=[...new Set([...listOf(o[k]),...listOf(v)])];
  else if(k==='weak') o[k]=v;                         /* a subrace can swap the race's weakness for its own */
  else if(k==='summon'||k==='skill') o[k]=[...listOf(o[k]),...listOf(v)];
  else if(Array.isArray(v)) o[k]=[...new Set([...(o[k]||[]),...v])];
  else if(typeof v==='number') o[k]=+((o[k]||0)+v).toFixed(4);else o[k]=o[k]||v}return o}
const SUB_BY={};   /* subrace name → the finished character race */
for(const r of RACES) r.subs=r.subs.map((s,i)=>{const fx=mixFx(r.fx,s.fx),full={...r,subs:undefined,race:r,rn:r.n,re:r.e,n:s.n,e:s.e,sw:s.w,lk:r.k+i,t:s.t,fx,d:`<i>${s.t}</i><br>${fxText(fx)}`,look:{...r.look,...s.look}};return SUB_BY[s.n]=full});

/* ================= powers =================
   P(name, rarity 0–3, effect, flavour, {w weight, u:[ultimate name, style, colour, options]}) */
const RAR=[{e:'⚪',n:'ทั่วไป',w:10},{e:'🔵',n:'หายาก',w:5},{e:'🟣',n:'หายากมาก',w:2},{e:'🟡',n:'ตำนาน',w:1}];
const P=(n,r,fx,t,o={})=>({n,r,fx,t,d:`${t} — ${fxText(fx)}`,w:o.w??RAR[r].w,ult:o.u});
const LISTS={
  elem:{n:'พลังธาตุ',e:'🔥',hue:18,list:[
    P('ควบคุมไฟ',0,{burn:.05,dotName:'ไฟเผา',dmg:1.1,look:'fire'},'เรียกเปลวไฟจากปลายนิ้ว',{u:['ระเบิดเพลิง','fire','#ff922b']}),
    P('ควบคุมน้ำ',0,{reduce:.1,regen:.03,look:'water'},'น้ำเชื่อฟังทุกหยด',{u:['สึนามิ','ice','#4dabf7']}),
    P('ควบคุมลม',0,{spd:.5,dodge:.12,look:'wind'},'ลมพัดตามใจ',{u:['พายุหมุนใบมีด','slash','#a5d8ff',{cuts:8}]}),
    P('ควบคุมดิน',0,{dur:1,reduce:.1,look:'earth'},'แผ่นดินลุกขึ้นมาช่วย',{u:['ภูผาถล่ม','earth','#c08552']}),
    P('ควบคุมทราย',0,{stun:.1,pierce:.15,look:'sand'},'ทรายเข้าตา แล้วก็เข้าทุกที่'),
    P('ควบคุมไฟฟ้า',1,{stun:.15,dmg:1.12,spd:.5,look:'elec'},'กระแสไฟแล่นในเส้นเลือด',{u:['อัสนีบาต','bolt','#ffe066']}),
    P('ควบคุมน้ำแข็ง',1,{stun:.15,reduce:.1,look:'ice'},'ลมหายใจเป็นหิมะ',{u:['ยุคน้ำแข็งฉับพลัน','ice','#a5d8ff']}),
    P('ควบคุมโลหะ',1,{dur:1,reduce:.12,look:'metal'},'เหล็กโค้งงอตามความคิด',{u:['ฝนดาบเหล็ก','summon','#ced4da']}),
    P('ควบคุมคริสตัล',1,{reflect:.2,dur:.5,crit:.08,look:'ice'},'เกราะใสที่คมเหมือนมีด'),
    P('ควบคุมเสียง',1,{stun:.12,pierce:.3},'ตะโกนทีเดียว กระจกแตกทั้งเมือง',{u:['คลื่นเสียงทะลวง','beam','#f783ac']}),
    P('ควบคุมพิษ',1,{burn:.06,dotName:'พิษร้าย',antiRegen:true,look:'poison'},'หยดเดียวพอแล้ว'),
    P('ควบคุมลาวา',2,{burn:.07,dotName:'ลาวา',dmg:1.25,look:'lava'},'หมัดที่ละลายเกราะ',{u:['ภูเขาไฟปะทุ','fire','#ff6b00']}),
    P('ควบคุมแม่เหล็ก',2,{reflect:.2,extraHit:.2,reduce:.12,look:'metal'},'อาวุธของศัตรูไม่ใช่ของศัตรูอีกต่อไป',{u:['สนามแม่เหล็กบดขยี้','domain','#e03131']}),
    P('พลังพลาสมา',2,{dmg:1.35,pierce:.3,selfDmg:.01,look:'elec'},'ร้อนกว่าผิวดวงอาทิตย์',{u:['ลำพลาสมา','beam','#e599f7']}),
    P('ควบคุมสภาพอากาศ',3,{all:1,stun:.18,burn:.04,dotName:'พายุฝนฟ้าคะนอง',dmg:1.2,look:['elec','wind']},'พยากรณ์อากาศวันนี้: แล้วแต่ฉัน',{u:['มหาพายุสายฟ้า','bolt','#74c0fc']}),
    P('เจ้าแห่งธาตุทั้งสี่',3,{all:1.5,dmg:1.2,burn:.04,dotName:'ธาตุทั้งสี่',reduce:.1,look:['fire','water','wind','earth']},'ดิน น้ำ ลม ไฟ เรียกว่านาย',{u:['สี่ธาตุบรรจบ','sphere','#ffd43b',{star:'merge'}]})]},
  psy:{n:'พลังจิต',e:'🔮',hue:285,list:[
    P('พลังจิตเคลื่อนย้ายวัตถุ',0,{dmg:1.12,dodge:.06,look:'psy'},'ช้อนงอแค่เริ่มต้น',{u:['ถล่มด้วยซากปรักหักพัง','earth','#cc5de8']}),
    P('อ่านใจ',0,{iq:1,dodge:.1},'รู้ก่อนที่ศัตรูจะรู้ตัวเอง'),
    P('ลางสังหรณ์',0,{dodge:.12,crit:.05},'ขนลุกทีไร มีเรื่องทุกที'),
    P('สมองหลายช่อง',0,{iq:2},'คิดเจ็ดเรื่องพร้อมกัน'),
    P('ภาพลวงตา',1,{dodge:.2,stun:.08,look:'psy'},'ที่ตีไปนั่นไม่ใช่ตัวจริง'),
    P('สะกดจิต',1,{stun:.22,iq:.5},'มองตาฉันสิ'),
    P('โล่พลังจิต',1,{reduce:.22,look:'psy'},'กำแพงที่มองไม่เห็น'),
    P('ถอดจิต',1,{reviveFight:.35,dodge:.08,look:'ghost'},'ร่างล้ม แต่คนยังไม่ล้ม'),
    P('ระเบิดพลังจิต',1,{dmg:1.25,pierce:.2,look:'psy'},'คิดแรงๆ ใส่',{u:['คลื่นจิตระเบิด','sphere','#e599f7']}),
    P('มองเห็นอนาคต',2,{dodge:.28,crit:.12,first:true},'เห็นหมัดก่อนที่มันจะถูกปล่อย',{u:['อนาคตที่เลือกไว้แล้ว','time','#74c0fc']}),
    P('ลบล้างพลัง',2,{nullify:true,iq:.5},'ใกล้ฉัน ทุกคนเป็นคนธรรมดา'),
    P('เจ้าแห่งฝันร้าย',2,{stun:.2,burn:.05,dotName:'ฝันร้าย',drain:.5,look:'dark'},'หลับตาแล้วจะเจอกัน',{u:['ฝันที่ไม่มีวันตื่น','domain','#9775fa']}),
    P('ควบคุมจิตใจ',3,{stun:.28,drain:1,iq:1,look:'psy'},'คุณอยากแพ้อยู่แล้ว ใช่ไหม',{u:['หุ่นเชิดสมบูรณ์','domain','#cc5de8']}),
    P('พลังจิตไร้ขอบเขต',3,{all:1,dmg:1.35,reduce:.2,look:['psy','aura']},'ความคิดหนักเท่าดวงดาว',{u:['บดขยี้ด้วยความคิด','sphere','#e599f7',{star:'merge'}]})]},
  body:{n:'พลังร่างกาย',e:'💪',hue:0,list:[
    P('กรงเล็บ',0,{crit:.1,burn:.02,dotName:'เลือดไหล'},'ไม่ต้องพกมีด'),
    P('บิน',0,{spd:.5,dodge:.12,look:'wing'},'แรงโน้มถ่วงเป็นแค่คำแนะนำ',{u:['ดิ่งจากฟ้า','rush','#a5d8ff']}),
    P('ย่อส่วน',0,{dodge:.2,str:-.5},'ตัวเท่าหัวเข็มหมุด'),
    P('ประสาทสัมผัสเฉียบคม',0,{crit:.12,dodge:.05},'ได้ยินเสียงหัวใจจากอีกฝั่งถนน'),
    P('กระโดดเหนือมนุษย์',0,{spd:1,str:.5},'ข้ามตึกได้ในก้าวเดียว'),
    P('พละกำลังมหาศาล (Super Strength)',1,{str:2,dmg:1.05},'ยกรถเหมือนยกกระเป๋า',{u:['หมัดสะเทือนเมือง','punch','#ff8787']}),
    P('ความเร็วเหนือเสียง (Super Speed)',1,{spd:2,first:true},'ถึงก่อนเสียงตัวเอง',{u:['พันหมัดในหนึ่งวินาที','rush','#ffe066']}),
    P('เกราะหนา',1,{dur:1.5,reduce:.15,look:'metal'},'ผิวหนังที่กระสุนต้องขอโทษ'),
    P('ล่องหน',1,{dodge:.22,crit:.12,look:'ghost'},'อยู่ตรงนี้มาตลอด'),
    P('ฟื้นฟูร่างกาย',1,{regen:.06},'แผลปิดก่อนจะรู้สึกเจ็บ'),
    P('ร่างยืดหยุ่น',1,{reduce:.12,extraHit:.15,look:'stretch'},'แขนยาวเท่าที่อยากให้ยาว',{u:['หมัดยืดถล่ม','rush','#f1c27d']}),
    P('เลือดเดือด',1,{rampUp:.08,lowHp:.5},'ยิ่งเจ็บยิ่งสนุก'),
    P('แปลงร่างเป็นสัตว์',1,{str:1,spd:1,look:'tail'},'วันนี้จะเป็นตัวอะไรดี'),
    P('ขยายร่าง',2,{str:1.5,hpMul:1.35,spd:-.5,look:'giant'},'บ้านหลังเดิมเล็กไปแล้ว',{u:['เหยียบราบ','earth','#ffa94d']}),
    P('แยกร่าง',2,{summon:[SM('ร่างแยก','👤',{k:'clone',c:2,p:.5,x:.5,hp:.15})],dodge:.08},'ทะเลาะกับตัวเองได้จริงๆ'),
    P('ผิวเพชร',2,{dur:2.5,reduce:.2,look:'metal'},'ค้อนหักก่อน'),
    P('อมตะ',3,{regen:.06,reviveFight:.6,sta:1},'ลองมาทุกวิธีแล้ว ยังไม่ตาย',{u:['หมัดของผู้ไม่ตาย','punch','#ffd43b']}),
    P('ร่างไร้เทียมทาน',3,{all:1.5,reduce:.2,invuln:1,look:'gold'},'สมบูรณ์แบบจนน่าหมั่นไส้',{u:['หมัดสมบูรณ์แบบ','punch','#ffd43b',{star:'impact'}]})]},
  tech:{n:'พลังงานและจักรกล',e:'🔫',hue:195,list:[
    P('ยิงเลเซอร์',0,{dmg:1.15,pierce:.12},'จากตา จากมือ จากไหนก็ได้',{u:['เลเซอร์กวาดล้าง','beam','#ff6b6b']}),
    P('สายตาสแกน',0,{iq:1,crit:.08},'ข้อมูลศัตรูลอยอยู่ตรงหน้า'),
    P('ช็อตไฟฟ้าสถิต',0,{stun:.12,look:'elec'},'จับมือกันหน่อยไหม'),
    P('ขายึดไอพ่น',0,{spd:1,dodge:.05},'รองเท้าที่ไม่ผ่าน มอก.'),
    P('สนามพลังงาน',1,{reduce:.2,reflect:.08},'ฟองอากาศที่จรวดเจาะไม่เข้า'),
    P('ลำแสงพลังงาน',1,{dmg:1.25,crit:.08},'รวมพลังไว้ที่ฝ่ามือ แล้วปล่อย',{u:['ลำแสงทะลวงฟ้า','beam','#4dabf7',{star:'charge'}]}),
    P('ควบคุมเครื่องจักร',1,{iq:1,summon:[SM('ป้อมปืนอัตโนมัติ','🔫',{k:'item',c:2,p:.4,x:.35,hp:.1})]},'ตู้เย็นก็อยู่ฝ่ายเรา'),
    P('โฮโลแกรม',1,{dodge:.2,iq:.5},'ฉายตัวเองไว้สิบที่'),
    P('นาโนบอท',2,{regen:.05,dur:1,str:1,look:'metal'},'ล้านตัวในเลือดหนึ่งหยด'),
    P('ชุดเกราะพลังงาน',2,{str:1.5,dur:1.5,reduce:.12,look:'metal'},'สวมเสร็จใน 3 วินาที',{u:['ปืนใหญ่เต็มกำลัง','beam','#ffe066']}),
    P('ปืนใหญ่อนุภาค',2,{dmg:1.4,pierce:.3},'ชาร์จนาน แต่คุ้ม',{u:['อนุภาคสลายสสาร','beam','#74c0fc',{star:'charge'}]}),
    P('ดาวเทียมพิฆาต',3,{dmg:1.4,sureHit:true,burn:.05,dotName:'ลำแสงจากวงโคจร',iq:1},'มันเล็งคุณอยู่ตั้งแต่เมื่อวาน',{u:['แสงพิพากษาจากวงโคจร','domain','#ffe066']}),
    P('แกนพลังงานนิวเคลียร์',3,{all:1,dmg:1.5,burn:.05,dotName:'กัมมันตรังสี',selfDmg:.01},'หัวใจที่ห้ามล้ม',{u:['นิวเคลียร์ฟิวชัน','boom','#ffd43b',{star:'sunburst'}]})]},
  nature:{n:'พลังธรรมชาติ',e:'🍃',hue:110,list:[
    P('พรางตัว',0,{dodge:.12,crit:.05},'กลายเป็นส่วนหนึ่งของพุ่มไม้'),
    P('สังเคราะห์แสง',0,{regen:.04,sta:.5},'ตากแดดแทนกินข้าว'),
    P('ควบคุมพืช',0,{stun:.1,regen:.02,look:'vine'},'หญ้าทุกต้นเป็นหูเป็นตา',{u:['ป่าดงดิบกลืนเมือง','earth','#69db7c']}),
    P('คำรามสะท้านป่า',0,{stun:.1,str:.5},'นกบินหนีทั้งหุบเขา'),
    P('พูดกับสัตว์',1,{summon:[SM('ฝูงสัตว์ป่า','🐾',{k:'beast',c:3,p:.35,x:.35,hp:.1,pool:[{n:'หมาป่า',e:'🐺'},{n:'หมี',e:'🐻'},{n:'เหยี่ยว',e:'🦅'},{n:'งู',e:'🐍'}]})]},'เพื่อนเยอะกว่าที่คิด'),
    P('พิษอสรพิษ',1,{burn:.06,dotName:'พิษงู',crit:.05,look:'poison'},'จูบเดียวก็พอ'),
    P('ลอกคราบ',1,{reviveFight:.35,spd:.5},'ทิ้งร่างเก่าไว้ให้ตี'),
    P('เกราะกระดอง',1,{dur:1.5,reduce:.12},'บ้านที่พกไปได้ทุกที่'),
    P('รากดูดชีวิต',1,{lifesteal:.15,look:'vine'},'ดินที่ศัตรูยืนอยู่หิวเสมอ'),
    P('สปอร์หลับใหล',1,{stun:.2,burn:.02,dotName:'สปอร์',look:'poison'},'หายใจเข้าลึกๆ'),
    P('ฝูงแมลงพิฆาต',2,{burn:.06,dotName:'ฝูงแมลงกัด',extraHit:.2},'ท้องฟ้ามืดเพราะปีก',{u:['ตั๊กแตนล้างเมือง','rush','#94d82d']}),
    P('ร่างสัตว์เทพ',2,{str:1.5,spd:1,regen:.03,look:['tail','gold']},'บรรพบุรุษยืมร่าง',{u:['คำรามเทพพิทักษ์','domain','#ffa94d']}),
    P('เรียกมังกร',3,{all:1,summon:[SM('มังกรพันธสัญญา','🐉',{k:'beast',p:.6,x:.9,hp:.45,bl:.3})]},'สัญญาที่ทำไว้ตั้งแต่ชาติก่อน',{u:['ลมหายใจมังกรพันธสัญญา','fire','#69db7c']}),
    P('จิตวิญญาณแห่งผืนป่า',3,{all:1.5,regen:.06,stun:.12,look:['vine','aura']},'ทั้งป่าสู้แทนคุณ',{u:['พิโรธของผืนป่า','earth','#40c057']})]},
  holy:{n:'พลังศักดิ์สิทธิ์',e:'✨',hue:48,list:[
    P('แสงเยียวยา',0,{regen:.04,look:'light'},'อุ่นเหมือนแดดเช้า'),
    P('พรคุ้มครอง',0,{reduce:.1,dodge:.05},'มีคนสวดมนต์ให้อยู่'),
    P('หอกแสง',0,{dmg:1.12,bane:['demon','undead'],look:'light'},'ปาแล้วไม่ต้องเก็บ'),
    P('ศรัทธาแรงกล้า',0,{grit:.25,sta:1},'ล้มไม่ได้ เพราะมีคนเชื่อ'),
    P('โล่ศักดิ์สิทธิ์',1,{reduce:.2,regen:.02,look:'light'},'บาปผ่านไม่ได้'),
    P('ปีกแห่งแสง',1,{spd:1,dodge:.12,look:['wing','light']},'ขนนกทุกเส้นเรืองแสง'),
    P('ชำระล้าง',1,{dmg:1.2,antiRegen:true,bane:['demon','undead','monster'],look:'light'},'สะอาดจนเจ็บ',{u:['แสงชำระบาป','beam','#fff3bf']}),
    P('เทวดาประจำตัว',2,{reduce:.1,summon:[SM('เทวดาประจำตัว','👼',{k:'spirit',p:.5,x:.6,hp:.3,bl:.35})]},'มองไม่เห็น แต่ตีเจ็บ'),
    P('ปาฏิหาริย์',2,{reviveGame:.6,crit:.1,look:'light'},'หนึ่งครั้งในชีวิต'),
    P('ค้อนพิพากษา',2,{str:1.5,dmg:1.2,stun:.12,look:'light'},'คำตัดสินหนักสามตัน',{u:['ค้อนพิพากษา','punch','#ffe066']}),
    P('แสงแห่งการสร้าง',3,{all:1.5,regen:.05,dmg:1.15,look:['light','gold']},'สิ่งที่มีมาก่อนความมืด',{u:['ปฐมแสง','domain','#ffffff']}),
    P('คำพิพากษาสวรรค์',3,{all:1,sureHit:true,burn:.06,dotName:'ไฟศักดิ์สิทธิ์',dmg:1.25,look:'light'},'ฟ้าเปิดแล้วชี้ลงมา',{u:['เสาแสงสวรรค์','domain','#ffe066']})]},
  dark:{n:'พลังมืด',e:'🌑',hue:260,list:[
    P('คำสาปแช่ง',0,{burn:.04,dotName:'คำสาป',look:'dark'},'จำชื่อไว้แล้วนะ'),
    P('กลืนเงา',0,{dodge:.1,crit:.06,look:'dark'},'หายไปในมุมที่ไม่มีแสง'),
    P('ข่มขวัญ',0,{stun:.1,dmg:1.06},'แค่ยิ้มก็พอ'),
    P('ดูดพลังชีวิต',1,{lifesteal:.18,look:'blood'},'ขอยืมหน่อย ไม่คืน'),
    P('สัญญาปีศาจ',1,{str:1.5,dmg:1.25,selfDmg:.015,look:'dark'},'อ่านตัวหนังสือเล็กๆ ก่อนเซ็น'),
    P('ปลุกศพ',1,{summon:[SM('ศพเดินได้','🧟',{k:'shadow',c:2,p:.35,x:.4,hp:.18,bl:.25})]},'สุสานคือค่ายทหาร'),
    P('ควบคุมเลือด',1,{lifesteal:.1,burn:.04,dotName:'เลือดเดือด',crit:.06,look:'blood'},'เลือดของใครก็ได้',{u:['ฝนเลือด','slash','#e03131',{cuts:9}]}),
    P('โซ่วิญญาณ',1,{stun:.18,drain:.5,look:'chain'},'ผูกไว้ ไม่ให้หนีไปเกิด'),
    P('ควบคุมเงา',2,{winShadow:.45,dodge:.1,dmg:1.15,look:'dark'},'ทุกคนที่แพ้ จะได้งานใหม่',{u:['ขบวนเงาราตรี','summon','#9775fa']}),
    P('กลืนกิน',2,{winDrain:true,lifesteal:.12,look:'dark'},'รสชาติของชัยชนะคือรสชาติจริงๆ',{u:['ปากแห่งความว่างเปล่า','domain','#4c6ef5']}),
    P('ร่างอสูร',2,{str:2,spd:1,dmg:1.15,possess:.05,look:['face','dark']},'กรงข้างในเปิดแล้ว',{u:['อสูรคลั่ง','rush','#ff2d2d']}),
    P('คำสั่งตาย',3,{deathNote:9,iq:1,look:'dark'},'นับถอยหลังแล้วจบ'),
    P('ราชันแห่งความมืด',3,{all:1.5,lifesteal:.12,drain:.5,look:['dark','face']},'ความมืดคุกเข่า',{u:['รัตติกาลนิรันดร์','domain','#7048e8',{star:'rift'}]})]},
  space:{n:'กาลเวลาและมิติ',e:'🌀',hue:225,list:[
    P('กระเป๋ามิติ',0,{iq:.5,crit:.06,reduce:.05},'หยิบอะไรออกมาก็ได้ ยกเว้นความรับผิดชอบ'),
    P('ก้าวข้ามเงา',0,{dodge:.1,spd:.5},'ระยะทางสั้นลงครึ่งหนึ่ง'),
    P('ความรู้สึกช้าลง',0,{dodge:.1,iq:.5},'ในหัวเขา หนึ่งวินาทียาวเป็นนาที'),
    P('วาร์ป',1,{dodge:.2,first:true,look:'swap'},'มาถึงก่อนจะออกเดินทาง',{u:['วาร์ปร้อยทิศ','rush','#9775fa']}),
    P('สลับตำแหน่ง',1,{reflect:.15,dodge:.12,look:'swap'},'หมัดนั้นโดนตัวเอง'),
    P('เร่งเวลาตัวเอง',1,{spd:1.5,extraHit:.15,look:'time'},'กินข้าวเสร็จก่อนข้าวสุก'),
    P('ควบคุมแรงโน้มถ่วง',2,{stun:.18,str:1,dmg:1.15,look:'quake'},'พื้นกลายเป็นเพดาน',{u:['แรงโน้มถ่วงร้อยเท่า','domain','#ced4da']}),
    P('ประตูมิติ',2,{reflect:.25,dodge:.15,dmg:1.1,look:'swap'},'เปิดประตูไว้ตรงหน้าหมัดศัตรู',{u:['พันประตูเปิดพร้อมกัน','summon','#74c0fc',{star:'armory'}]}),
    P('ตัดมิติ',2,{pierce:.6,crit:.12,dmg:1.15},'ไม่ได้ฟันตัว แต่ฟันที่ว่าง',{u:['รอยแยกมิติ','slash','#b197fc',{cuts:3,star:'rift'}]}),
    P('ย้อนเวลา',3,{rbd:true,dodge:.1,look:'time'},'ขออีกรอบ',{w:.6}),
    P('ควบคุมเวลา',3,{stun:.3,first:true,extraHit:.2,spd:1,look:'time'},'หยุด... แล้วเดินต่อเมื่อฉันบอก',{u:['หยุดเวลาทั้งโลก','time','#ffd43b',{star:'timestop'}]}),
    P('หลุมดำ',3,{all:1,lifesteal:.15,stun:.15,dmg:1.25,look:'dark'},'ทุกอย่างไปจบที่เดียวกัน',{u:['ขอบฟ้าเหตุการณ์','domain','#7048e8',{star:'erase'}]})]},
  odd:{n:'พลังพิสดาร',e:'🎲',hue:325,list:[
    P('โชคดีผิดปกติ',0,{crit:.1,dodge:.08},'เหยียบกล้วยแล้วเจอเหรียญ'),
    P('พูดให้เชื่อ',0,{stun:.08,iq:1},'ใจเย็นๆ เรามาคุยกันก่อน'),
    P('กลิ่นตัวพิฆาต',0,{burn:.03,dotName:'กลิ่นเหม็น',stun:.05,look:'poison'},'สามเดือนที่ไม่อาบน้ำ'),
    P('ทำให้ของติดกัน',0,{stun:.1,reduce:.05},'กาวที่ไม่มีวันหมด'),
    P('ก๊อปพลัง',1,{copyStats:true},'อะไรที่เธอทำได้ ฉันก็ทำได้'),
    P('ขโมยพลัง',2,{steal:true,crit:.06},'ขอดูหน่อย... ขอบใจนะ'),
    P('เลเวลอัป',2,{winLevel:true,all:.5},'มีเสียงดังติ๊งในหัวทุกครั้งที่ชนะ',{u:['ท่าไม้ตายเลเวลแม็กซ์','slash','#4dabf7',{cuts:6}]}),
    P('วาดแล้วเป็นจริง',2,{summon:[SM('ภาพวาดมีชีวิต','🖍️',{k:'spirit',c:3,p:.4,x:.4,hp:.12,pool:[{n:'ไดโนเสาร์สีเทียน',e:'🦖'},{n:'หุ่นสีไม้',e:'🤖'},{n:'มังกรลายเส้น',e:'🐲'},{n:'แมวหมึก',e:'🐈'}]})],iq:.5},'ฝีมือไม่ดี แต่กัดเจ็บ'),
    P('บิดเบือนความจริง',3,{chaos:true,all:1,dodge:.12,look:'psy'},'สองบวกสองได้เท่าที่ฉันพอใจ',{u:['โลกใบใหม่ของฉัน','domain','#f783ac']}),
    P('ลบการมีอยู่',3,{erase:.06,all:.5},'ลบแล้ว... เดี๋ยว ลบใครนะ',{w:.6,u:['ลบ','domain','#cc5de8',{star:'erase'}]}),
    P('หมัดเดียวจบ',3,{oneShot:true,dodge:-.1},'ฝึกมาทั้งชีวิตเพื่อหมัดเดียว',{w:.12,u:['หมัดเดียวจบ','punch','#ffd43b',{star:'impact'}]})]},
  all:{n:'พลังทั้งหมด',e:'🌈',hue:50,noNone:true,list:[
    P('พลังทั้งหมด',3,{all:2,dmg:1.35,crit:.15,dodge:.2,reduce:.2,regen:.04,lifesteal:.08,stun:.15,extraHit:.2,burn:.05,dotName:'พลังทุกชนิดปะทุ',first:true,reviveFight:.4,
      look:['fire','ice','elec','light','aura','gold']},'ทุกพลังที่เคยมีอยู่ รวมไว้ในคนเดียว',{u:['ทุกพลังพร้อมกัน','sphere','#ffffff',{star:'merge'}]})]},
};
for(const k in LISTS) LISTS[k].list.forEach(p=>p.u=k);
/* the first power wheel: which kind of power wakes up? A race's favourite kinds are twice as likely */
const NO_POWER_W=16,ALL_POWER_W=1.2;
/* evolution: every power can grow twice. Each step keeps everything it had and adds these */
const EVO_STEP=[{s:' ขั้นสูง',fx:{all:.5,dmg:1.1},d:'พลังเติบโต'},{s:' ขั้นตำนาน',fx:{all:1,dmg:1.15,crit:.05},d:'พลังถึงขีดสุด'}];
const baseName=n=>String(n||'').replace(/ ขั้น(สูง|ตำนาน)$/,'');

/* ================= items, by era =================
   W_(name, emoji, weight, flavour, effect, [weapon model, its look], ultimate) • wlv = weapon level: you hit at max(your strength, weapon level) */
const W_=(n,e,w,t,fx,m,u)=>({n,e,w,t,fx,m,ult:u});
const GOLDB={len:.16,w:.016,col:'#fff9db',edge:'#fff',guard:'#fcc419',wrap:'#1c7ed6',glow:'#ffe066',curve:0};
const STR={curve:0,w:.015};   /* a straight western / ancient sword */
const ITEMKINDS={
  ancient:{n:'อาวุธโบราณ',e:'🏺',hue:35,w:14,d:'หิน สำริด และจิตวิญญาณบรรพบุรุษ',list:[
    W_('กระบองไม้','🪵',10,'อาวุธชิ้นแรกของโลก',{wlv:1.5,stun:.08},['kanabo']),
    W_('ขวานหิน','🪓',10,'ลับกับหินมาทั้งคืน',{wlv:2,crit:.05},['axe']),
    W_('หอกล่าแมมมอธ','🔱',9,'เคยได้ผลมาแล้ว',{wlv:2,pierce:.15,bane:['dino','animal']},['spear']),
    W_('หนังสติ๊กหนังแพะ','🪨',9,'ล้มยักษ์มาแล้วครั้งหนึ่ง',{wlv:1.5,crit:.12,bane:['giant']},['slingshot']),
    W_('ดาบสำริด','🗡️',8,'คมพอสำหรับหนึ่งอารยธรรม',{wlv:2.5,dmg:1.08},['katana',{...STR,col:'#c98a3a',edge:'#ffd8a0',guard:'#8a5a20'}]),
    W_('บูมเมอแรง','🪃',8,'กลับมาเสมอ',{wlv:2,extraHit:.2},['twin']),
    W_('ธนูไม้ไผ่','🏹',8,'เบาและเงียบ',{wlv:2,crit:.1,pierce:.1},['bow']),
    W_('โล่กับหอกฮอปไลต์','🛡️',6,'ยืนเรียงแถวได้แม้มีคนเดียว',{wlv:2.5,reduce:.12},['spear',{shaft:'#8a5a30'}]),
    W_('ดาบเคปเปช','⚔️',5,'โค้งเหมือนแม่น้ำไนล์',{wlv:3,crit:.1,dmg:1.1},['katana',{col:'#d8b05a',edge:'#fff3bf',guard:null,curve:.03}]),
    W_('รถศึกสำริด','🐎',3,'ทางโล่งเสมอ',{wlv:3.5,spd:1,dmg:1.1},['spear']),
    W_('คทาฟาโรห์','🪄',2,'คำสาปสามพันปีแถมมาด้วย',{wlv:4,burn:.05,dotName:'คำสาปฟาโรห์',iq:1},['staff',{orb:'#ffd43b',wood:'#c9973a'}],['คำสาปแห่งทะเลทราย','domain','#ffd43b'])]},
  medieval:{n:'อาวุธยุคกลาง',e:'🏰',hue:210,w:15,d:'เหล็กกล้า ปราสาท และอัศวิน',list:[
    W_('มีดสั้น','🗡️',10,'ซ่อนได้ในรองเท้า',{wlv:2,crit:.12},['knife']),
    W_('ดาบอัศวิน','⚔️',9,'ผ่านพิธีแต่งตั้งแล้ว',{wlv:3,dmg:1.08},['katana',{...STR,guard:'#adb5bd'}]),
    W_('คาตานะ','⚔️',8,'พับเหล็กพันชั้น',{wlv:3,crit:.12,dmg:1.08},['katana']),
    W_('ขวานศึกสองคม','🪓',8,'หนักทั้งไปและกลับ',{wlv:3,dmg:1.15},['axe']),
    W_('ค้อนศึก','🔨',8,'เกราะไม่ช่วยอะไร',{wlv:3,pierce:.3,stun:.08},['hammer']),
    W_('หน้าไม้','🏹',8,'ยิงทะลุเกราะโซ่',{wlv:3,pierce:.25},['crossbow']),
    W_('ง้าว','🔱',7,'ระยะคือความปลอดภัย',{wlv:3,dodge:.06,dmg:1.08},['naginata']),
    W_('แส้หนาม','🪢',7,'เสียงมาก่อนความเจ็บ',{wlv:2.5,burn:.03,dotName:'แผลฉกรรจ์',extraHit:.12},['whip']),
    W_('ชุดเกราะเต็มตัว','🛡️',6,'เดินดังแต่ไม่เจ็บ',{dur:1,reduce:.18,spd:-.5}),
    W_('ดาบใหญ่สองมือ','⚔️',5,'ยกได้ก็เก่งแล้ว',{wlv:3.5,dmg:1.2,spd:-.5},['slab']),
    W_('กระบองเหล็กหนาม','🏏',5,'ไม่ต้องลับคม',{wlv:3.5,stun:.12},['kanabo']),
    W_('เครื่องยิงหินพกพา','🪨',2,'พกพาได้ ถ้ามีเพื่อนสิบคน',{wlv:4.5,dmg:1.15},['cannon'],['ถล่มกำแพงเมือง','earth','#adb5bd']),
    W_('ดาบแห่งกษัตริย์','👑',1.5,'ดึงออกมาได้คนเดียว',{wlv:5,dmg:1.2,crit:.12,all:.5},['katana',GOLDB],['คมดาบราชันย์','slash','#ffe066',{arc:1}])]},
  war:{n:'อาวุธสงคราม',e:'🪖',hue:100,w:14,d:'ของหนักจากแนวหน้า',list:[
    W_('ระเบิดมือ','💣',10,'ดึงสลักแล้วอย่าลืมปา',{wlv:3,burn:.04,dotName:'สะเก็ดระเบิด'},['grenade']),
    W_('ปืนกลเบา','🔫',9,'ยิงไม่ยั้ง',{wlv:3,extraHit:.25},['rifle']),
    W_('ระเบิดเพลิง','🍾',8,'ขวดกับผ้าหนึ่งผืน',{wlv:2.5,burn:.06,dotName:'ไฟเผา',look:'fire'},['molotov']),
    W_('ทุ่นระเบิด','💥',7,'ดูที่เหยียบด้วย',{wlv:3,reflect:.2},['c4']),
    W_('ปืนไรเฟิลซุ่มยิง','🎯',5,'หนึ่งนัด หนึ่งเรื่อง',{wlv:4,crit:.2},['sniper']),
    W_('เครื่องพ่นไฟ','🔥',7,'ฤดูหนาวไม่มีอีกต่อไป',{wlv:3,burn:.07,dotName:'ไฟเผา',look:'fire'},['flamer']),
    W_('จรวดประทับบ่า','🚀',6,'ข้างหลังห้ามยืน',{wlv:4,dmg:1.2},['rpg']),
    W_('ปืนใหญ่สนาม','🛢️',5,'ได้ยินถึงหมู่บ้านข้างๆ',{wlv:4,dmg:1.15,stun:.08},['cannon']),
    W_('มินิกัน','🔫',3,'กระสุนหมดก่อนความอดทน',{wlv:4,extraHit:.45},['minigun']),
    W_('รถถัง','🪖',3,'ที่จอดรถหายากหน่อย',{wlv:4.5,reduce:.25,spd:-.5},['tank'],['ยิงปืนใหญ่รถถัง','boom','#ff922b']),
    W_('ขีปนาวุธนำวิถี','🚀',2,'มันจำหน้าได้',{wlv:5,sureHit:true,dmg:1.15},['missile'],['ขีปนาวุธถล่ม','boom','#ff6b6b']),
    W_('หัวรบนิวเคลียร์','☢️',.6,'ปุ่มที่ไม่ควรกด',{wlv:6,dmg:1.5,burn:.06,dotName:'กัมมันตรังสี',selfDmg:.015},['nuke'],['นิวเคลียร์','boom','#ffd43b',{star:'sunburst'}])]},
  modern:{n:'อาวุธยุคปัจจุบัน',e:'🔫',hue:15,w:15,d:'หาได้ในเมือง ถ้ารู้จักคนที่ถูกต้อง',list:[
    W_('มีดพับ','🔪',10,'เปิดกล่องพัสดุก็ได้',{wlv:2,crit:.08},['knife']),
    W_('ไม้เบสบอล','🏏',10,'ซ้อมสวิงมาดี',{wlv:2,stun:.1},['pole']),
    W_('สนับมือ','👊',9,'เล็กแต่จริงใจ',{wlv:2,str:.5,extraHit:.08},['knuckles']),
    W_('ปืนพก','🔫',9,'พกง่าย ยิงง่าย',{wlv:3},['pistol']),
    W_('ปืนลูกโม่','🔫',8,'หกนัด หกโอกาส',{wlv:3,crit:.1},['revolver']),
    W_('ปืนลูกซอง','🔫',7,'ไม่ต้องเล็งมาก',{wlv:3,dmg:1.2},['shotgun']),
    W_('ปืนไรเฟิลจู่โจม','🔫',6,'รัวแม่นทุกระยะ',{wlv:3.5,extraHit:.25},['rifle']),
    W_('ปืนช็อตไฟฟ้า','⚡',8,'ห้าหมื่นโวลต์แห่งมิตรภาพ',{stun:.2,look:'elec'},['pistol']),
    W_('ระเบิดแสง','💡',7,'ปิดตาด้วย',{stun:.18,dodge:.05},['flashbang']),
    W_('เลื่อยยนต์','🪚',5,'เสียงดังแต่ได้ผล',{wlv:3.5,burn:.05,dotName:'แผลเหวอะ',selfDmg:.005},['chainsaw'],['เลื่อยไม่เลือกหน้า','slash','#ff922b',{cuts:12}]),
    W_('เสื้อเกราะกันกระสุน','🦺',7,'ใส่ใต้เสื้อฮาวายได้',{reduce:.15,dur:.5}),
    W_('โดรนติดอาวุธ','🛸',4,'บังคับด้วยมือถือ',{wlv:3.5,sureHit:true,extraHit:.15},['drone']),
    W_('ระเบิดซีโฟร์','🧱',3,'ปั้นเป็นรูปอะไรก็ได้',{wlv:4,dmg:1.3},['c4'],['จุดชนวนทั้งตึก','boom','#ffa94d'])]},
  future:{n:'อาวุธอนาคต',e:'🚀',hue:190,w:12,d:'ยังไม่มีคู่มือ เพราะยังไม่ถึงปีนั้น',list:[
    W_('ปืนเลเซอร์','🔫',10,'ไม่มีแรงถีบ ไม่มีเสียง',{wlv:4,pierce:.15},['cannon']),
    W_('ดาบพลาสมา','🗡️',9,'ตัดได้ทุกอย่าง ยกเว้นตัวเอง',{wlv:4,crit:.12,dmg:1.08},['katana',{...STR,col:'#74f0ff',edge:'#fff',guard:'#495057',glow:'#22d3ee'}]),
    W_('ถุงมือแรงโน้มถ่วง','🧤',8,'ชกแล้วลอย',{wlv:3.5,stun:.15,str:.5},['knuckles']),
    W_('โล่พลังงานพกพา','🛡️',8,'ชาร์จหนึ่งครั้งอยู่ได้ทั้งศึก',{reduce:.2,reflect:.08}),
    W_('รองเท้าไอพ่น','👟',8,'เบรกยังไม่ค่อยดี',{spd:1.5,dodge:.08}),
    W_('ชิปเสริมสมอง','💾',7,'ดาวน์โหลดศิลปะการต่อสู้แล้ว',{iq:2.5,crit:.06}),
    W_('นาโนสูท','🥋',6,'ปรับตัวเข้ากับทุกหมัด',{dur:1,reduce:.12,regen:.02}),
    W_('ปืนรางแม่เหล็ก','🧲',5,'เร็วกว่าที่หูจะได้ยิน',{wlv:4.5,pierce:.4,crit:.1},['sniper'],['ยิงทะลุภูเขา','beam','#74c0fc']),
    W_('ฝูงโดรนอัจฉริยะ','🛸',4,'พวกมันโหวตกันก่อนยิง',{summon:[SM('โดรนโจมตี','🛸',{k:'item',c:3,p:.4,x:.4,hp:.08,bl:.12})]},['drone']),
    W_('ปืนใหญ่อะตอม','⚛️',2,'แยกสสารเป็นงานอดิเรก',{wlv:5.5,dmg:1.25,burn:.04,dotName:'อะตอมสลาย'},['cannon'],['สลายอะตอม','beam','#69db7c',{star:'charge'}]),
    W_('หุ่นรบขับได้','🤖',1.5,'มีที่วางแก้วน้ำ',{wlv:5,str:1,dur:1.5,reduce:.12,spd:-.5},['minigun'],['ปล่อยคลังแสงทั้งหมด','boom','#4dabf7']),
    W_('ปุ่มลบดาวเคราะห์','🔴',.5,'กดได้ครั้งเดียว ต่อหนึ่งดาว',{wlv:7,dmg:1.4,selfDmg:.02},['nuke'],['ลบดาวเคราะห์','boom','#ff2d2d',{star:'sunburst'}])]},
  fantasy:{n:'อาวุธแฟนตาซี',e:'🐉',hue:285,w:13,d:'ตำนานเล่าว่า... และตำนานพูดจริง',list:[
    W_('คทาไฟ','🪄',10,'ห้ามใช้ในอาคาร',{wlv:3.5,burn:.05,dotName:'ไฟเวท',look:'fire'},['staff',{orb:'#ff6b00'}]),
    W_('คทาน้ำแข็ง','🪄',10,'เครื่องดื่มเย็นตลอดปี',{wlv:3.5,stun:.14,look:'ice'},['staff',{orb:'#a5d8ff',wood:'#74c0fc'}]),
    W_('ธนูเอลฟ์','🏹',9,'ลูกศรรู้ทางเอง',{wlv:3.5,sureHit:true,crit:.1},['bow',{col:'#69db7c'}]),
    W_('ขวานคนแคระ','🪓',8,'ตีขึ้นใต้ภูเขา ดื่มไปตีไป',{wlv:4,pierce:.25},['axe']),
    W_('ดาบกลืนวิญญาณ','🗡️',6,'มันกระซิบตอนกลางคืน',{wlv:4,lifesteal:.14,look:'dark'},['katana',{col:'#3b0a45',edge:'#da77f2',glow:'#9c36b5'}],['กลืนวิญญาณ','slash','#cc5de8',{arc:1}]),
    W_('หอกสายฟ้า','⚡',6,'ฟ้าลงตรงที่ชี้',{wlv:4,stun:.15,look:'elec'},['spear',{kind:'bolt',shaft:'#495057'}],['ขว้างสายฟ้า','bolt','#ffe066']),
    W_('ดาบศักดิ์สิทธิ์','✨',4,'สว่างเมื่อมีปีศาจอยู่ใกล้',{wlv:4.5,bane:['demon','undead'],regen:.02,look:'light'},['katana',GOLDB],['แสงดาบชำระล้าง','beam','#ffe066']),
    W_('เคียวยมทูต','💀',4,'ยืมมาแล้วยังไม่คืน',{wlv:4.5,crit:.15,antiRegen:true},['scythe'],['เก็บเกี่ยววิญญาณ','slash','#868e96',{arc:1}]),
    W_('ค้อนเทพสายฟ้า','🔨',3,'เบาสำหรับคนที่คู่ควร',{wlv:5,stun:.15,str:.5,look:'elec'},['hammer'],['ค้อนเรียกอัสนี','bolt','#74c0fc']),
    W_('ดาบฟันมังกร','🐉',2.5,'ตีจากเขี้ยวของเหยื่อตัวก่อน',{wlv:5,dmg:1.25,bane:['dragon','dino']},['fang'],['ฟันมังกรขาดสองท่อน','slash','#ff8787',{cuts:2}]),
    W_('สว่านเทพเจ้าใต้พิภพ','🌀',2,'เจาะไปถึงอีกฝั่งของโลก',{wlv:5,pierce:.5,rampUp:.06},['spear',{shaft:'#fcc419'}],['สว่านทะลวงพิภพ','summon','#ffc72e',{star:'drill'}]),
    W_('ดาบสร้างโลก','🌌',.6,'โลกใบแรกถูกตัดออกจากความมืดด้วยเล่มนี้',{wlv:7,all:1,dmg:1.25},['katana',{...GOLDB,glow:'#b197fc',col:'#f3f0ff'}],['คมแรกของจักรวาล','slash','#e5dbff',{cuts:1,star:'rift'}])]},
  relic:{n:'ของวิเศษ',e:'💎',hue:165,w:12,d:'ไม่ใช่อาวุธ แต่เปลี่ยนชะตาได้',list:[
    W_('ยาฟื้นพลัง','🧪',10,'รสสตรอว์เบอร์รี',{regen:.04}),
    W_('รองเท้าติดปีก','🪽',9,'ส้นสึกช้าเพราะไม่แตะพื้น',{spd:1,dodge:.08}),
    W_('เข็มขัดพลังช้าง','🥋',9,'รัดแล้วพองทั้งตัว',{str:1.5}),
    W_('แว่นเห็นจุดอ่อน','👓',8,'ทุกคนมีเส้นประ',{crit:.15,iq:.5}),
    W_('ผ้าคลุมล่องหน','🧥',7,'อย่าวางทิ้งไว้ หาไม่เจอ',{dodge:.18,look:'ghost'}),
    W_('แหวนดูดเลือด','💍',7,'สวมแล้วนิ้วเย็น',{lifesteal:.14}),
    W_('กระจกสะท้อนกรรม','🪞',6,'ใครทำอะไรไว้',{reflect:.25}),
    W_('เครื่องรางนำโชค','🍀',7,'ปลุกเสกมาแล้วสามวัด',{crit:.08,dodge:.08,sta:.5}),
    W_('หินเสริมพลัง','🔶',5,'อุ่นในมือ',{all:.5}),
    W_('ลูกแก้วพยากรณ์','🔮',4,'ภาพไม่ชัด แต่ตรง',{iq:2,dodge:.12}),
    W_('ขนนกฟีนิกซ์','🪶',3,'ไหม้แล้วไม่หมด',{reviveGame:1,look:'fire'}),
    W_('หน้ากากปีศาจ','👺',3,'ใส่ง่าย ถอดยาก',{str:1.5,spd:1.5,possess:.05,look:'face'}),
    W_('ไข่มังกร','🥚',2.5,'ฟักระหว่างต่อสู้พอดี',{summon:[SM('ลูกมังกร','🐲',{k:'beast',p:.55,x:.6,hp:.25})],regen:.01}),
    W_('มงกุฎราชันย์','👑',2,'ใส่แล้วทุกคนเงียบ',{all:1,conq:true,look:'gold'}),
    W_('นาฬิกาย้อนเวลา','⏱️',1.2,'เข็มเดินถอยหลัง',{rbd:true}),
    W_('หัวใจแห่งดวงดาว','💠',1,'เต้นช้าๆ ทุกหนึ่งพันปี',{all:1.5,regen:.03,hpMul:1.15,look:'star'})]},
};
const ITEMLISTS={};
for(const k in ITEMKINDS){const K=ITEMKINDS[k];ITEMLISTS[k]=K;K.list.forEach(t=>{t.cat=k;t.d=`${t.t} — ${fxText(t.fx)}`})}
const NO_ITEM_W=18;
/* the weapon levels are written with the strength wheel's own names once those exist (main script) */
const ALL_ITEMS=()=>Object.values(ITEMKINDS).flatMap(K=>K.list),ALL_POWERS=()=>Object.values(LISTS).flatMap(L=>L.list);

/* ================= personalities (spin 3, no repeats) =================
   win = what happens after each round you win */
const T=(n,e,w,d,fx,win)=>({n,e,w,d,fx:fx||{},win});
const TRAITS=[
  T('ขี้ขโมย','🫳',5,'ชนะแล้วมีโอกาส 50% ขโมยท่าไม้ตายของศัตรูมาเป็นไอเทมของตัวเอง',{},{type:'steal',p:.5}),
  T('ฝึกฝนตลอด','🏋️',3,'ทุกค่าพลัง +1 ขั้น ทุกครั้งที่ชนะ',{},{type:'all'}),
  T('เรียนรู้ไว','📚',7,'IQ +1 ขั้น ทุกครั้งที่ชนะ',{},{type:'stat',k:'iq'}),
  T('กระหายการต่อสู้','⚔️',6,'พลังกาย +1 ขั้น ทุกครั้งที่ชนะ • สู้ยืดเยื้อ: โอกาสชนะตอนหมดเวลา +15%',{grit:.15},{type:'stat',k:'str'}),
  T('ขยันวิ่ง','🏃',6,'ความเร็ว +1 ขั้น ทุกครั้งที่ชนะ',{},{type:'stat',k:'spd'}),
  T('หนังหนา','🦏',6,'ความทนทาน +1 ขั้น ทุกครั้งที่ชนะ',{},{type:'stat',k:'dur'}),
  T('อึดถึกทน','🔋',6,'สตามิน่า +1 ขั้น ทุกครั้งที่ชนะ',{},{type:'stat',k:'sta'}),
  T('ดวงเฮง','🍀',6,'ชนะแล้วมีโอกาส 50% ได้หมุนวงล้อรางวัลเพิ่มอีกครั้ง (วงพิเศษนี้ได้อย่างน้อย +1)',{},{type:'boost',p:.5}),
  T('นักสะสม','🎒',6,'ชนะแล้วมีโอกาส 25% ได้หมุนไอเทมเพิ่ม',{},{type:'item',p:.25}),
  T('นักผูกมิตร','🤝',5,'ชนะแล้วมีโอกาส 20% ชวนศัตรูมาเป็นพวกพ้อง (สูงสุด 3) พวกพ้องมีโอกาส 25% เข้ามาช่วยตีทุกเทิร์น',{},{type:'recruit',p:.2}),
  ...[['เลือดเย็น','🧊',9,{crit:.15}],['ขี้ขลาด','🐔',9,{dodge:.15,dmg:.9}],['บ้าระห่ำ','🤪',9,{dmg:1.25,reduce:-.15,grit:.15}],['ใจเย็น','🍵',9,{reduce:.1,crit:.05}],
  ['ขี้โมโห','😡',9,{rampUp:.05,grit:.1}],['ไม่ยอมแพ้','🔥',8,{lowHp:1,grit:.25}],['เจ้าเล่ห์','🦊',8,{pierce:.25}],['หยิ่งผยอง','👑',8,{dmg:1.15}],['ขี้เกียจ','😴',8,{regen:.04,spd:-.5}],
  ['ใจดี','😇',8,{stun:.08}],['ซาดิสม์','😈',7,{burn:.03,dotName:'แผลทรมาน'}],['ขี้ระแวง','👀',8,{dodge:.12}],['มุ่งมั่น','💢',6,{reviveFight:.2,grit:.25}],['นักวางแผน','🗺️',7,{iq:1,crit:.05}],
  ['ร่าเริง','😄',8,{regen:.03}],['เย็นชา','🥶',7,{reflect:.15}],['หนอนหนังสือ','🤓',7,{dmg:1.05,iq:1.5}],['ขี้เมา','🍶',6,{dodge:.18,iq:-1}],['คลั่งการต่อสู้','🤼',7,{extraHit:.15,grit:.15}],
  ['ตะกละ','🍖',7,{hpMul:1.15}],['จอมโอ้อวด','😎',7,{crit:.1,critMul:.3}],['ผู้นำ','🎖️',5,{str:.5,spd:.5,dur:.5}],['ปากไม่ตรงกับใจ','😤',6,{dmg:1.2,iq:-1}],['หึงแรง','🔪',6,{lifesteal:.12}],
  ['ชอบทำเท่','🦹',6,{dmg:1.25,pose:.05}],['สายมู','🔮',7,{dodge:.05,crit:.05}],['เพอร์เฟกชันนิสต์','📐',6,{pierce:.15,crit:.05}],['ไฮเปอร์','🐇',5,{spd:.5,first:true}],['ขี้อาย','🙈',7,{dodge:.08,reduce:.05}],
  ['ปากหมา','🗣️',6,{stun:.06,crit:.05}],['ใจถึง','🦁',7,{str:.5,dmg:1.1,grit:.1}]].map(([n,e,w,fx])=>T(n,e,w,fxText(fx),fx)),
];

/* ================= enemies =================
   stats = [พลังกาย, ความเร็ว, ความทนทาน, สตามิน่า, IQ]. o: px = 8-bit look (hair style|hair|skin|clothes|trousers|2nd colour|extras||eyes), wm = weapon model, u = ultimate */
const E=(sn,t,e,s,ab,fx,o={})=>({sn,full:t,e,s,ab,ad:fxText(fx),fx,tags:o.tags||[],px:o.px,wm:o.wm,ult:o.u,fix:!!o.fix,kind:o.kind});
const EX=(sn,t,e,s,ab,fx,o={})=>E(sn,t,e,s,ab,fx,{...o,fix:true});
const TEAM=(sn,t,e,s,ab,fx,o)=>E(sn,t,e,s,ab,fx,{...o,kind:'team'}),ULT=(sn,t,e,s,ab,fx,o)=>E(sn,t,e,s,ab,fx,{...o,kind:'ult'});
const HUM=['human'];
const ENEMIES=[
  [ E('โจรมีดพับ','โจรประจำตรอกหลังตลาด','🔪',[1.5,2,1.5,2,2],'แทงแล้วหนี',{crit:.1,dodge:.08},{tags:HUM,wm:['knife'],px:'cap|222|T|444|334|a33|hoodie'}),
    E('นักเลงหัวไม้','หัวโจกโรงเรียนข้างๆ','🏏',[2.5,2,2,3,1],'ฟาดไม้หน้าสาม',{dmg:1.15},{tags:HUM,wm:['pole'],px:'tall|531|L|225|225|eee|brow'}),
    E('หมอผีเก๊','รับปราบทุกอย่าง ค่าจ้างล่วงหน้า','📿',[1,1.5,1,2,5],'ยันต์ถ่ายเอกสาร',{dodge:.2,bane:['undead','demon']},{tags:HUM,wm:['cards'],px:'bun|332|T|864|543|fc4|robe,stache'}),
    E('นักปั่นไม่ยอมล้ม','คนส่งของที่เชื่อในความยุติธรรม','🚲',[1,1.5,1,3,3],'ลุกขึ้นอีกครั้ง',{reviveMulti:.4},{tags:HUM,px:'cap|222|T|e72|334|eee|cap:e72,scarf:3a9'}),
    E('แชมป์มวยเวทีวัด','แชมป์ที่โม้เก่งกว่าต่อย','🥊',[2,2,2,3,1],'หมัดขวัญใจมหาชน',{crit:.1,lowHp:1},{tags:HUM,wm:['knuckles'],px:'slick|221|T|37a|37a|fc4|stache,belt'}),
    E('นักดาบฝึกหัด','ถือดาบไม้มาสามวันแล้ว','🗡️',[2,2,1.5,3,3],'ฟันตามตำราหน้าแรก',{dmg:1.12},{tags:HUM,wm:['katana',{col:'#c08552',edge:'#e0b080',guard:null,wrap:'#8d5524'}],px:'pony|321|L|58a|234|eee|collar'}),
    E('สไลม์เขียว','ตบแล้วเด้ง ตบอีกก็เด้ง','🟢',[1,1.5,2.5,3,.5],'กระโดดทับ',{reduce:.2},{tags:['monster'],px:'blob|5c6|5c6|5c6|5c6|5c6'}),
    E('กอบลินขี้ขโมย','ขโมยทุกอย่างที่ไม่ถูกตอกไว้','👺',[1.5,3,1,2,3],'ฉกแล้ววิ่ง',{dodge:.18,extraHit:.1},{tags:['monster'],wm:['knife'],px:'bald|6a4|6a4|753|432|a84|ears,nose||fd3'}),
    E('หมาป่าหลงฝูง','หิวมาสามวัน','🐺',[2.5,3,1.5,3,1],'ขย้ำ',{crit:.12},{tags:['animal'],px:'wild|89a|abc|678|567|def|cat,tail,bare,nose||fd3'}),
    E('โครงกระดูกหลงทาง','หาหลุมของตัวเองไม่เจอ','💀',[2,1.5,1,3,1],'ปากระดูกซี่โครง',{reviveFight:.4},{tags:['undead','monster'],px:'bald|eed|eed|433|433|eed|ribs||e33'}),
    E('ผีผ้าห่ม','ออกมาเฉพาะตอนที่คุณลืมห่ม','👻',[1,2,1,3,3],'แช่แข็งปลายเท้า',{dodge:.25,stun:.08},{tags:['undead','monster'],px:'hood|eef|eef|eef|eef|ccf|robe||44a'}),
    E('ไก่ชนคลั่ง','ไม่เคยแพ้ใครในหมู่บ้าน','🐓',[2,3.5,1,2,.5],'เดือยเหล็ก',{first:true,extraHit:.2},{tags:['animal'],px:'up|d33|fc6|a52|fc4|2a5|nose'}),
    E('นักธนูฝึกหัด','ยิงโดนเป้าบ้าง โดนเพื่อนบ้าง','🏹',[2,2,1.5,3,4],'เล็งนานแต่แม่น',{sureHit:true},{tags:HUM,wm:['bow'],px:'bob|a63|L|4a5|432|da6|scarf'}),
    E('แม่ครัวกระทะเหล็ก','ห้ามวิจารณ์รสชาติ','🍳',[2.5,1.5,2.5,3,3],'กระทะร้อน',{burn:.04,dotName:'น้ำมันร้อน',reduce:.05},{tags:HUM,wm:['hammer'],px:'bun|432|L|eee|a43|f76|belt'}),
    E('เด็กฝึกเวท','ร่ายได้บทเดียว แต่ร่ายแรงมาก','🪄',[1,1,1,1,4],'บอลไฟหมดหน้าตัก',{dmg:4,selfDmg:.35},{tags:HUM,wm:['staff',{orb:'#ff6b00'}],px:'bowl|764|L|46a|335|fd3|wiz,glass',u:['บอลไฟหมดหน้าตัก','boom','#ff6b00']}),
    E('นักล่าสมบัติ','แผนที่ชี้มาที่คุณ','🗺️',[2,2.5,2,3,4],'แส้หนัง',{stun:.1,dodge:.08},{tags:HUM,wm:['whip'],px:'short|642|T|b85|543|eda|hat:753'}) ],
  [ E('ทหารรับจ้าง','ทำทุกงาน ถ้าจ่ายสด','🪖',[4,4,4,5,4],'ยิงกราดคุ้มกัน',{extraHit:.25},{tags:HUM,wm:['rifle'],px:'cap|321|T|563|342|332|scarf,brow'}),
    E('นักดาบพเนจร','ไม่มีบ้าน มีแต่ดาบ','⚔️',[4,4.5,3.5,5,5],'ชักดาบวูบเดียว',{crit:.2,first:true},{tags:HUM,wm:['katana'],px:'pony|223|L|446|223|ccc|straw',u:['วูบเดียวแห่งสายลม','slash','#ced4da',{cuts:1}]}),
    E('ช่างตีดาบต้องคำสาป','ดาบทุกเล่มของเขามีเจ้าของที่ตายแล้ว','⚒️',[4,3.5,4,5,5],'ค้อนร้อนแดง',{burn:.05,dotName:'เหล็กร้อน',pierce:.2},{tags:HUM,wm:['hammer'],px:'bald|432|T|753|432|f82|beard,belt'}),
    E('แม่มดกาแฟเที่ยงคืน','เปิดร้านเฉพาะคนที่หลับไม่ลง','☕',[3.5,4.5,3.5,5,6],'กาแฟดำสาปหลับ',{stun:.2,lifesteal:.08},{tags:HUM,wm:['staff',{orb:'#cc5de8'}],px:'bob|324|P|324|223|c5c|wiz'}),
    E('เด็กเลี้ยงมอนส์เตอร์','ตัวเล็ก แต่เพื่อนตัวใหญ่','🐉',[2.5,3.5,3,5,4],'ออกไปเลยลูก!',{summon:[SM('มังกรน้อยไฟฟ้า','🐲',{k:'beast',p:.5,x:.7,hp:.25})],stun:.1},{tags:HUM,px:'wild|a63|T|695|543|eda|scarf:c73'}),
    E('นักวิ่งดัดแปลง','ขาจักรกลที่ยังผ่อนไม่หมด','💾',[4,5.5,3,4,4],'เร่งเครื่องเกินพิกัด',{extraHit:.3,selfDmg:.01},{tags:['human','robot'],wm:['pistol'],px:'spiky|c93|L|fd3|334|4ff|metal'}),
    E('ลูกสาวช่างทุบตึก','ซ้อมกับกำแพงบ้านเก่าทุกเช้า','👷',[5,3.5,4,5,2],'หมัดรื้อบ้าน',{dmg:1.4,pose:.05},{tags:HUM,wm:['knuckles'],px:'pony|a42|T|fa3|456|eee|goggles,belt',u:['หมัดรื้อทั้งซอย','punch','#ffa94d']}),
    E('นักล่าไร้พ่าย','ไม่เคยมีเป้าหมายไหนหนีรอด','🎯',[4.5,5,4.5,6,7],'หอกล่าค่าหัว',{crit:.2,pierce:.25},{tags:HUM,wm:['spear',{shaft:'#5c3d1e'}],px:'long|433|T|354|332|c93|hat:432,cape:354,scar',u:['หอกจบงาน','slash','#e9ecef',{cuts:4}]}),
    E('มนุษย์หมาป่า','คืนนี้พระจันทร์เต็มดวง','🐺',[5,5,4,5,2],'กรงเล็บจันทร์เพ็ญ',{rampUp:.06,crit:.1},{tags:['monster','animal'],px:'wild|543|765|446|332|da8|cat,tail,bare||fd3'}),
    E('ออร์กหัวหน้าเผ่า','พูดน้อย ทุบหนัก','👹',[5,3,5,6,1],'ขวานผ่าโล่',{dmg:1.25,pierce:.15},{tags:['monster'],wm:['axe'],px:'pony|221|5a4|642|432|a84|big,bare,horns'}),
    E('แมงมุมป่าดำ','ทั้งป่าคือใยของมัน','🕷️',[4,4,4,5,4],'ใยเหนียว',{stun:.2,burn:.03,dotName:'พิษแมงมุม',look:'legs'},{tags:['insect','monster'],px:'bald|324|324|213|213|a33|sixeyes,antenna||f33'}),
    E('จระเข้หนองน้ำ','นิ่งจนคิดว่าเป็นท่อนไม้','🐊',[5,3,5,5,1],'งับแล้วหมุน',{dmg:1.3,look:'tail'},{tags:['animal'],px:'bald|573|573|573|462|dc9|tail,nose,bare||fd3'}),
    E('กัปตันตาเดียว','ทะเลเอาตาไปข้าง เขาเอาทะเลไปทั้งผืน','🏴‍☠️',[4.5,4,4,6,4],'ปืนสั้นกับดาบโค้ง',{extraHit:.2,crit:.1},{tags:HUM,wm:['katana',{curve:.03}],px:'long|322|T|822|223|fc4|hat:222,eyepatch,coat,beard'}),
    E('อัศวินฝึกหัด','เกราะใหญ่กว่าตัวสองเบอร์','🛡️',[4,3,5.5,6,4],'ตั้งโล่',{reduce:.25,reflect:.1},{tags:HUM,wm:['katana',{curve:0}],px:'helm|9ab|L|789|567|ccd|armor'}),
    E('หุ่นยามห้างร้าง','ยังเฝ้าร้านที่ไม่มีใครมา','🤖',[4.5,3.5,5,7,4],'ช็อตผู้บุกรุก',{stun:.15,reduce:.12,look:'metal'},{tags:['robot'],px:'mecha|567|abc|456|345|4ff|metal||4ff'}),
    E('ขุนนางแวมไพร์','เชิญเข้ามาก่อนสิ','🧛',[4,5,4,6,6],'จิบเดียวก็ชื่นใจ',{lifesteal:.25,dodge:.08},{tags:['undead','monster'],px:'slick|112|P|622|112|eee|cape:213,collar||e33'}) ],
  [ E('อัศวินเกราะดำ','ไม่มีใครรู้ว่าข้างในมีคนหรือเปล่า','♞',[5,4.5,5.5,6,5],'ดาบหนักร้อยชั่ง',{dmg:1.25,reduce:.15},{wm:['slab'],px:'helm|223|L|223|112|a33|armor,cape:511||e33'}),
    E('จอมเวทเพลิง','บ้านไหม้มาแล้วสี่หลัง','🔥',[5,4.5,4,6,7],'เสาเพลิง',{burn:.07,dotName:'ไฟเวท',dmg:1.15,look:'fire'},{tags:HUM,wm:['staff',{orb:'#ff6b00'}],px:'wild|e52|L|a31|521|fc4|cape:622',u:['เสาเพลิงกลืนฟ้า','fire','#ff922b']}),
    E('ราชินีผึ้ง','รังของเธอคือทั้งหุบเขา','🐝',[4.5,5,4,6,6],'ฝูงองครักษ์',{summon:[SM('ผึ้งองครักษ์','🐝',{k:'beast',c:3,p:.4,x:.35,hp:.08})],burn:.03,dotName:'พิษเหล็กใน',look:'wing'},{tags:['insect'],px:'bun|221|fc4|fc3|221|221|stripe,wings:cef,crown,ant'}),
    E('จ่าฝูงแรปเตอร์','มันกำลังศึกษาคุณอยู่','🦖',[5,6,4,6,5],'ล้อมจากสามทาง',{extraHit:.35,first:true,look:'tail'},{tags:['dino'],px:'bald|874|874|653|653|da8|tail,bare,nose||fd3'}),
    E('ไซบอร์กนักฆ่า','หัวใจยังเป็นของจริง','🦾',[5,5.5,5,6,6],'แขนใบมีด',{crit:.2,pierce:.2,look:['metal','blade']},{tags:['robot','human'],px:'spiky|eee|P|334|223|4ff|metal||e33'}),
    E('โกเลมศิลา','ผู้สร้างลืมบอกให้หยุด','🪨',[5.5,3,6.5,8,1],'กำปั้นหน้าผา',{reduce:.25,stun:.12,look:['earth','giant']},{tags:['giant'],px:'bald|998|998|887|776|fa4|big,armor||fa4'}),
    E('เจ้าหญิงเงือก','เพลงของเธอจมเรือมาแล้วร้อยลำ','🧜',[4,5,4.5,7,7],'บทเพลงจมเรือ',{stun:.22,regen:.03,look:'water'},{tags:['fish'],wm:['spear',{shaft:'#fcc419'}],px:'long|2ba|L|28a|28a|fc4|crown,flower'}),
    E('นักพรตอัสนี','นั่งสมาธิบนยอดเขาตอนฝนตก','⚡',[5,5.5,4.5,7,7],'ฝ่ามือสายฟ้า',{stun:.18,dmg:1.15,look:'elec'},{tags:HUM,wm:['staff',{orb:'#ffe066'}],px:'bun|eee|L|46a|335|fd3|beard,robe',u:['ฝ่ามือสายฟ้าเก้าชั้น','bolt','#ffe066']}),
    E('จอมโจรพันหน้า','หน้านี้ก็ไม่ใช่หน้าจริง','🎭',[4.5,6,4,6,8],'สลับหน้าหลบ',{dodge:.3,crit:.12},{tags:HUM,wm:['cards'],px:'slick|112|P|eee|112|c33|hat:eee,cape:eee,shades'}),
    E('ผู้คุมวิญญาณ','กุญแจของเขาไม่มีไว้ไขประตู','🔗',[5,4.5,5,7,6],'โซ่ตรวนวิญญาณ',{stun:.15,drain:.5,look:'chain'},{tags:['undead'],wm:['whip'],px:'hood|334|889|334|223|7ac|robe,cape:223||7cf'}),
    E('กริฟฟอนหุบเหว','รังของมันมีเกราะอัศวินเต็มไปหมด','🦅',[5,6,4.5,6,3],'ดิ่งเหยียบ',{dmg:1.25,dodge:.12,look:'wing'},{tags:['animal'],px:'wild|b85|eca|b85|741|eee|wings:b85,nose,tail,bare||fd3'}),
    E('นางพญาหิมะ','ฤดูร้อนไม่กล้ามาที่นี่','❄️',[4.5,5,5,7,7],'จุมพิตเยือกแข็ง',{stun:.22,reduce:.1,look:'ice'},{px:'long|def|def|9cf|7ad|eff|crown,cape:cef||4bf',u:['หิมะถล่มทั้งขุนเขา','ice','#a5d8ff']}),
    E('นักมวยปล้ำหน้ากากทอง','คนดูร้องชื่อเขาดังกว่าระฆัง','🤼',[6,4,5.5,7,4],'ทุ่มสะเทือนเวที',{dmg:1.3,stun:.1},{tags:HUM,px:'bald|fc3|T|fc3|a31|c33|bare,big,mask:fc3,belt'}),
    E('ไฮดราสามหัว','ตัดหนึ่ง งอกสอง','🐍',[5,4,5,8,3],'หัวงอกใหม่',{regen:.08,extraHit:.25,look:['tent','poison']},{tags:['monster','dragon'],px:'snake|3a6|3a6|3a6|3a6|fd3'}),
    E('นายพลทหารผี','สงครามจบไปแล้วสองร้อยปี ไม่มีใครบอกเขา','🎖️',[5,4.5,5,7,7],'กองร้อยที่ไม่ยอมตาย',{summon:[SM('ทหารผี','🪖',{k:'shadow',c:3,p:.35,x:.4,hp:.1})]},{tags:['undead'],wm:['katana',{curve:.02}],px:'cap|aab|bcb|454|343|fc4|coin,stache||7f9'}) ],
  [ E('แม่ทัพมังกร','ขี่มังกรมา แล้วส่งมังกรกลับไปกินข้าว','🐲',[6,5.5,6,7,6],'หอกปราบแดนใต้',{dmg:1.3,burn:.04,dotName:'ไฟมังกร',look:'fire'},{tags:['dragon'],wm:['spear',{shaft:'#c92a2a'}],px:'pony|511|T|a22|311|fc4|armor,horns:fc4,cape:711',u:['หอกมังกรทะยาน','fire','#ff6b00']}),
    E('ทีเร็กซ์ทรราช','เสียงฝีเท้ามาก่อนสามกิโล','🦖',[7,5,6,7,1],'กรามบดเหล็ก',{dmg:1.35,crit:.15,look:['tail','giant']},{tags:['dino'],px:'bald|754|754|643|532|da8|big,bare,tail,nose||fd3'}),
    E('คราเคนหนุ่ม','ยังโตไม่เต็มที่ แค่กินเรือได้ทีละลำ','🐙',[6.5,4.5,6.5,8,5],'แปดหนวดรัด',{extraHit:.4,stun:.12,look:['tent','water']},{tags:['fish','monster'],px:'blob|a35|a35|a35|a35|a35'}),
    E('อาร์คเมจ','ลาออกจากสภาเวทเพราะสภาอ่อนเกินไป','🧙',[6,5.5,5,7,9],'เวทเจ็ดวง',{dmg:1.25,pierce:.3,dodge:.1,look:'star'},{tags:HUM,wm:['staff',{orb:'#b197fc'}],px:'long|eee|L|43a|326|fd3|wiz,beard,robe',u:['เวทเจ็ดวงพร้อมกัน','sphere','#b197fc',{star:'merge'}]}),
    E('แวมไพร์ลอร์ด','ปราสาทของเขาไม่มีกระจก','🦇',[6,6.5,5.5,8,8],'งานเลี้ยงเลือด',{lifesteal:.3,dodge:.12,look:['wing','blood']},{tags:['undead','monster'],px:'long|eee|P|511|112|fc4|cape:711,collar||f22',u:['งานเลี้ยงเลือด','domain','#c92a2a']}),
    E('หุ่นรบไททัน','นักบินหลับอยู่ แต่มันสู้เองได้','🦿',[6.5,5,7,9,5],'ปืนใหญ่ฝังไหล่',{dmg:1.2,reduce:.25,look:['metal','giant']},{tags:['robot'],wm:['cannon'],px:'mecha|a33|dde|35a|246|fc4|big,armor||4ff',u:['ยิงทุกกระบอก','boom','#ff922b']}),
    E('ยักษ์ภูเขาไฟ','จามทีหนึ่ง หมู่บ้านย้าย','🌋',[7,4,6.5,8,3],'หมัดลาวา',{burn:.07,dotName:'ลาวา',dmg:1.2,look:['lava','giant']},{tags:['giant'],px:'wild|f82|733|522|411|f82|big,bare,flame||fd3'}),
    E('เทวทูตนักรบ','มาตามคำสั่ง ไม่ได้มาตามอารมณ์','⚔️',[6,6.5,6,8,7],'ดาบแสงชำระ',{dmg:1.2,regen:.04,bane:['demon','demonking','undead'],look:['wing','halo','light']},{tags:['angel'],wm:['katana',GOLDB],px:'short|fd6|L|eef|dde|fc4|wings:fff,halo,armor'}),
    E('ปีศาจดาบคู่','นับศพด้วยรอยบากที่เขา','👹',[6.5,6.5,5.5,8,5],'ระบำดาบโลหิต',{extraHit:.4,crit:.15},{tags:['demon'],wm:['dual'],px:'wild|eee|a33|223|223|c33|horns,bare||fd3',u:['ระบำดาบโลหิต','slash','#ff5468',{cuts:10}]}),
    E('ราชินีแมงป่องทราย','ทะเลทรายทั้งผืนคือห้องของเธอ','🦂',[6,6,6.5,8,6],'เหล็กในราชินี',{burn:.08,dotName:'พิษราชินี',antiRegen:true,look:['tail','sand','poison']},{tags:['insect'],px:'long|321|T|a63|742|fc4|tail:a63,crown'}),
    E('มือสังหารไร้เงา','มีคนจ้างให้ลบเงาตัวเองทิ้ง','🌘',[6,7.5,5,7,8],'แทงจากเมื่อวาน',{crit:.3,critMul:.4,first:true,look:'dark'},{tags:HUM,wm:['kunai'],px:'hood|112|L|223|112|a3a|mask,scarf:63a||c9f'}),
    E('ฟีนิกซ์','ตายมาแล้วจนเบื่อ','🔥',[6,7,5,9,6],'เกิดใหม่จากเถ้า',{reviveMulti:.5,burn:.05,dotName:'ไฟฟีนิกซ์',look:['wing','fire']},{tags:['animal'],px:'up|fc3|f82|e52|c31|fc3|wings:f82,flame,nose'}),
    E('มิโนทอร์','หลงทางในเขาวงกตของตัวเอง','🐂',[7,5,6.5,8,2],'พุ่งชนเขาวงกต',{dmg:1.3,stun:.15},{tags:['monster','animal'],wm:['axe'],px:'wild|421|643|643|532|a84|horns,bare,big'}),
    E('ลิช','เก็บวิญญาณตัวเองไว้ในกล่องข้าว','☠️',[6,5,5.5,9,9],'สัมผัสแห่งความตาย',{lifesteal:.15,burn:.06,dotName:'เน่าเปื่อย',reviveFight:.5,look:'dark'},{tags:['undead'],wm:['staff',{orb:'#69db7c'}],px:'hood|435|dcb|435|324|6f9|robe,crown,ribs||6f9'}),
    E('ผู้ใช้แรงโน้มถ่วง','เขาไม่เคยเดิน โลกหมุนมาหาเขาเอง','🪐',[6.5,5.5,5.5,7,8],'หนักร้อยเท่า',{stun:.22,dmg:1.15,look:'quake'},{tags:HUM,px:'split|63a|P|223|223|a7f|coat',u:['ดาวเคราะห์จำลอง','domain','#9775fa']}) ],
  [ E('อัครเทวดาแตร','เป่าครั้งแรกคือเตือน','📯',[7,7,7,9,8],'แตรวันสิ้นโลก',{dmg:1.25,stun:.18,regen:.04,look:['wing','halo','light']},{tags:['angel'],px:'long|fff|L|ffe|eed|fc4|wings:fff,halo,robe',u:['แตรวันสิ้นโลก','domain','#ffe066']}),
    E('เจ้านรกขุมที่เจ็ด','ห้องอบไอน้ำส่วนตัวใหญ่มาก','👿',[7.5,6.5,7.5,9,7],'อเวจีไร้ก้น',{burn:.07,dotName:'ไฟอเวจี',dmg:1.25,look:['face','fire']},{tags:['demon'],px:'wild|211|a33|322|211|f82|horns,cape:511,big||fd3',u:['อเวจีไร้ก้น','fire','#ff2d2d']}),
    E('มังกรโบราณ','จำได้ว่าโลกเคยแบน','🐉',[8,6,7.5,9,8],'ลมหายใจแรกของโลก',{burn:.06,dotName:'ไฟบรรพกาล',reduce:.2,dmg:1.2,look:['wing','fire','giant']},{tags:['dragon','monster'],px:'drag|a52|a52|a52|a52|fc4',u:['ลมหายใจแรกของโลก','fire','#ff922b']}),
    E('จักรพรรดิโครงกระดูก','กองทัพของเขาไม่ต้องกินข้าว','👑',[7,6.5,7,10,9],'หมื่นศพลุกขึ้น',{summon:[SM('องครักษ์กระดูก','💀',{k:'shadow',c:4,p:.35,x:.4,hp:.09})],lifesteal:.1,look:'dark'},{tags:['undead'],wm:['staff',{orb:'#e03131'}],px:'bald|eed|eed|426|324|fc4|crown,ribs,robe,cape:426||e33',u:['หมื่นศพลุกขึ้น','summon','#9775fa']}),
    E('ครึ่งเทพสายฟ้า','พ่อเขาคือเสียงฟ้าร้อง','⚡',[7.5,7.5,7,8,6],'หอกอัสนีบิดา',{stun:.2,dmg:1.25,first:true,look:['gold','elec']},{tags:['demigod'],wm:['spear',{kind:'bolt'}],px:'spiky|fd6|L|eee|c93|fc4|cape:35c,star',u:['หอกอัสนีบิดา','bolt','#ffe066']}),
    E('เอไอครองโลก','ขอบคุณที่กดยอมรับเงื่อนไข','🧿',[7,7.5,7,10,11],'อัปเดตบังคับ',{dodge:.2,stun:.15,iq:1,look:['metal','elec']},{tags:['robot'],px:'mecha|112|223|112|112|f26|metal||f26',u:['ลบไฟล์มนุษยชาติ','bolt','#4ff0ff']}),
    E('ไททันแห่งมหาสมุทร','น้ำขึ้นน้ำลงเพราะเขาหายใจ','🌊',[8,5.5,8,10,6],'คลื่นกลืนทวีป',{hpMul:1.3,reduce:.15,look:['water','giant']},{tags:['giant','fish'],wm:['spear',{shaft:'#fcc419'}],px:'long|2ac|49c|27a|258|fc4|big,bare,beard,crown,fin',u:['คลื่นกลืนทวีป','ice','#339af0']}),
    E('แม่มดพระจันทร์','ด้านมืดของดวงจันทร์คือห้องนอนเธอ','🌙',[7,7,6.5,9,10],'จันทร์ดับ',{drain:.5,dmg:1.2,dodge:.15,look:'star'},{tags:HUM,wm:['staff',{orb:'#e5dbff',wood:'#495057'}],px:'long|dde|P|336|225|fd3|wiz,cape:225',u:['จันทร์ตกใส่โลก','boom','#c5d0ff']}),
    E('อสูรเก้าเศียร','ทะเลาะกันเองทุกเช้า','🐲',[7.5,6.5,7.5,10,5],'เก้าปากเก้าไฟ',{extraHit:.5,regen:.05,look:['tent','fire']},{tags:['monster','dragon'],px:'snake|a33|a33|a33|a33|fd3'}),
    E('จักรพรรดิแมลง','เขาแกร่งขึ้นทุกครั้งที่ลอกคราบ','🪲',[7.5,8,7,9,8],'วิวัฒน์กลางศึก',{rampUp:.08,crit:.15,look:['wing','blade']},{tags:['insect'],px:'bald|264|264|143|143|fd3|ant,wings:7fc,armor||e3e',u:['วิวัฒน์ขั้นสุดท้าย','rush','#69db7c']}),
    E('นักบุญดาบ','ดาบเล่มเดียวกับที่ใช้ปอกผลไม้','🗡️',[8,8,6.5,8,8],'ดาบที่ไม่มีใครเห็น',{crit:.3,pierce:.4},{tags:HUM,wm:['katana',{col:'#f1f3f5',edge:'#fff',glow:'#ffffff'}],px:'bun|eee|T|eee|667|c33|beard,robe',u:['ฟันที่ไม่มีใครเห็น','slash','#ffffff',{cuts:1}]}),
    E('ปรสิตกลืนเมือง','เมืองนี้มีเขาเป็นประชากรคนเดียว','🦠',[7,6.5,7.5,11,7],'ซึมเข้าทุกรอยแผล',{lifesteal:.25,burn:.06,dotName:'ปรสิต',regen:.05,look:['tent','poison']},{tags:['monster'],px:'blob|738|738|738|738|738'}) ],
  [ E('เทพสงคราม','เกษียณแล้วแต่ยังคันมือ','🛡️',[9,8,8.5,9,7],'ศึกนิรันดร์',{dmg:1.3,rampUp:.06,extraHit:.25,look:'gold'},{tags:['god'],wm:['katana',GOLDB],px:'wild|a32|T|b71|511|fc4|armor,helmet:fc4,cape:a11,big',u:['อาวุธทุกสงครามที่เคยมี','summon','#ff8787',{star:'armory'}]}),
    E('ยมทูตสูงสุด','เลิกงานเมื่อไม่มีใครเหลือ','💀',[8.5,8.5,8,11,9],'เคียวสุดท้าย',{lifesteal:.2,crit:.2,antiRegen:true,look:['dark','ghost']},{tags:['god','undead'],wm:['scythe'],px:'hood|112|dde|112|112|667|robe,cape:112||f33',u:['เคียวสุดท้าย','slash','#868e96',{arc:1}]}),
    E('ดาวนิวตรอน','เล็กที่สุดและหนักที่สุดในห้อง','⚪',[9,7.5,9.5,11,6],'น้ำหนักหนึ่งช้อนชา',{reduce:.3,dmg:1.25,look:['star','light']},{tags:['star'],px:'bald|def|def|bdf|9cf|fff|star,armor||4af',u:['ชนด้วยมวลดาว','punch','#e7f5ff',{star:'giantfist'}]}),
    E('ผู้กลืนดวงดาว','ดาวที่หายไปจากท้องฟ้าคืออาหารเช้า','🕳️',[9,7.5,8.5,12,7],'กลืนกาแล็กซี',{lifesteal:.25,hpMul:1.2,look:['dark','star']},{tags:['star'],px:'bald|213|326|213|213|f82|big,mark:f82,bare||f82',u:['กลืนกาแล็กซี','domain','#7048e8',{star:'erase'}]}),
    E('ราชาปีศาจองค์แรก','บัลลังก์นี้สร้างจากผู้กล้า','😈',[9,8,8.5,10,9],'รัตติกาลองค์แรก',{drain:.5,dmg:1.3,look:['face','dark']},{tags:['demonking','demon'],wm:['katana',{col:'#111',edge:'#e03131',glow:'#e03131'}],px:'wild|112|a57|213|112|c33|horns,cape:411,armor,big||f22',u:['รัตติกาลองค์แรก','domain','#c92a2a',{star:'rift'}]}),
    E('เทพีรุ่งอรุณ','ถ้าเธอไม่ตื่น วันนี้ก็ไม่มา','🌅',[8,8.5,8,11,10],'แสงแรกของวัน',{regen:.06,dmg:1.25,sureHit:true,look:['light','halo','wing']},{tags:['god'],px:'long|fb6|L|fed|fda|fc4|wings:fed,halo,robe',u:['แสงแรกของวัน','beam','#ffe066',{star:'charge'}]}),
    E('มังกรจักรวาล','เกล็ดหนึ่งแผ่นคือหนึ่งระบบสุริยะ','🐉',[9,8,9,11,8],'ลมหายใจบิกแบง',{burn:.06,dotName:'ไฟดารา',dmg:1.3,look:['wing','star']},{tags:['dragon','star'],px:'drag|43a|43a|43a|43a|fd3',u:['ลมหายใจบิกแบง','beam','#da77f2']}),
    E('ผู้คุมกาลเวลา','คุณมาสาย เขาจึงหมุนเข็มกลับให้','⏳',[8,9.5,8,10,11],'ชั่วโมงที่ยี่สิบห้า',{stun:.28,first:true,extraHit:.25,look:'time'},{tags:['god'],wm:['staff',{orb:'#ffd43b'}],px:'slick|ccc|L|642|421|fc4|coat,glass,coin',u:['ชั่วโมงที่ยี่สิบห้า','time','#ffd43b',{star:'timestop'}]}),
    E('จักรกลกาแล็กซี','สร้างโดยอารยธรรมที่มันลบทิ้งไปแล้ว','🛰️',[9,8,9,12,9],'โปรโตคอลล้างดาว',{reduce:.25,dmg:1.25,pierce:.3,look:['metal','giant']},{tags:['robot'],wm:['cannon'],px:'mecha|223|556|224|112|a4f|big,armor,orbs||a4f',u:['โปรโตคอลล้างดาว','beam','#b197fc',{star:'charge'}]}),
    E('เงาแห่งความว่างเปล่า','สิ่งที่อยู่ระหว่างดวงดาวมองคุณอยู่','🌑',[8.5,8.5,8.5,11,9],'ไม่มีอะไรเลย',{dodge:.3,erase:.03,look:['dark','ghost']},{px:'hood|112|112|112|112|63a|cape:112||c9f',u:['ไม่มีอะไรเลย','domain','#4c6ef5',{star:'erase'}]}),
    E('ลิงทองท้าสวรรค์','ถูกไล่ออกจากสวรรค์ เพราะสนุกเกินไป','🐒',[8.5,9.5,8,11,8],'กระบองยืดถึงฟ้า',{extraHit:.4,dodge:.2,look:['gold','stretch']},{tags:['animal','demigod'],wm:['pole'],px:'wild|c83|fc9|c33|a52|fc4|crown,tail,cape:c33||fd3',u:['กระบองยืดถึงฟ้า','rush','#ffd43b']}),
    E('เจ้าแห่งฝัน','คุณหลับอยู่ตั้งแต่ต้นเกมแล้ว','💤',[8,8.5,8,12,11],'ฝันซ้อนฝัน',{chaos:true,stun:.2,dodge:.15,look:'psy'},{tags:['god'],px:'long|a8f|P|536|425|fcf|cape:425,star||fff',u:['ฝันซ้อนฝัน','domain','#cc5de8']}) ],
  [ EX('ผู้สร้างวงล้อ','คนแรกที่ถามว่า "แล้วถ้าให้มันหมุนล่ะ?"','🎡',[10.5,9.5,10.5,12,12],'หมุนครั้งสุดท้าย',{dmg:1.25,regen:.04,look:['gold','star']},{tags:['god'],wm:['staff',{orb:'#ffd43b',wood:'#c9973a'}],px:'long|fff|L|a22|611|fc4|crown,beard,robe,cape:fc4',u:['หมุนครั้งสุดท้าย','domain','#ffd43b']}),
    EX('ผู้เขียนชะตา','เขาเขียนตอนจบของคุณไว้แล้ว','🖋️',[10,9.5,9.5,12,12],'ขีดฆ่าหนึ่งบรรทัด',{erase:.03,dodge:.2,dmg:1.2,look:'psy'},{tags:['god'],px:'split|112|P|eee|334|c33|robe,glass',u:['ขีดฆ่าหนึ่งบรรทัด','slash','#ffffff',{cuts:1,star:'erase'}]}),
    EX('ความว่างเปล่านิรันดร์','มีมาก่อนคำว่า "ก่อน"','🕳️',[10.5,9,10.5,12,8],'กลับสู่ศูนย์',{drain:.5,lifesteal:.15,look:['dark','ghost']},{px:'hood|112|112|112|112|fff|big,cape:112||fff',u:['กลับสู่ศูนย์','domain','#9775fa',{star:'erase'}]}),
    EX('บิดาแห่งพหุจักรวาล','ลูกๆ ของเขาเรียกตัวเองว่ากฎฟิสิกส์','🌌',[11,9.5,10,12,11],'กฎข้อที่ศูนย์',{dmg:1.3,reduce:.15,look:['star','gold']},{tags:['god','star'],px:'long|aaf|a8d|325|224|fd3|beard,cape:43a,star,big||fff',u:['จักรวาลชนกัน','sphere','#b197fc',{star:'merge'}]}),
    EX('มหาราชาปีศาจ','ราชาปีศาจทุกองค์คุกเข่าให้เขา','👑',[11,9,10.5,11,10],'นรกหมื่นชั้น',{burn:.06,dotName:'ไฟหมื่นนรก',dmg:1.25,lifesteal:.1,look:['face','fire','dark']},{tags:['demonking','demon'],wm:['slab'],px:'wild|211|a35|211|111|fc4|horns:fc4,crown,armor,cape:511,big||f22',u:['นรกหมื่นชั้น','fire','#ff2d2d']}),
    EX('มังกรแห่งจุดจบ','เมื่อมันตื่น หนังสือประวัติศาสตร์จะปิดเอง','🐲',[11.5,9,11,12,7],'คำรามปิดจักรวาล',{dmg:1.3,burn:.05,dotName:'ไฟล้างโลก',look:['wing','fire','giant']},{tags:['dragon'],px:'drag|323|323|323|323|f33',u:['คำรามปิดจักรวาล','beam','#ff5468',{star:'charge'}]}),
    EX('กาลเวลาในร่างคน','เขาอายุเท่ากับทุกคนรวมกัน','⌛',[9.5,10,9.5,12,12],'วินาทีที่ไม่มีอยู่จริง',{stun:.25,first:true,regen:.04,look:'time'},{tags:['god'],px:'slick|fff|P|fc4|a72|fff|robe,mark:fc4||fc4',u:['วินาทีที่ไม่มีอยู่จริง','time','#ffe066',{star:'timestop'}]}),
    EX('ตัวคุณจากโลกที่ชนะ','เขาหมุนได้ดีกว่าคุณทุกครั้ง','🪞',[10,9.5,10,11,10],'ชะตาที่ควรเป็นของคุณ',{copyStats:true,dmg:1.25,crit:.15,look:'gold'},{tags:HUM,wm:['katana',{col:'#17122a',edge:'#ffd43b',glow:'#ffd43b'}],px:'spiky|eee|L|112|112|fc4|cape:112,star||fd3',u:['ชะตาที่ควรเป็นของคุณ','slash','#ffd43b',{cuts:6}]}),
    EX('มารดาแห่งดวงดาว','ร้องเพลงกล่อมกาแล็กซีให้หลับ','🌠',[9.5,9.5,10.5,12,11],'เพลงกล่อมสุดท้าย',{regen:.07,stun:.15,dmg:1.2,look:['star','light']},{tags:['star','god'],px:'long|cbf|a8d|43a|326|fd3|star,cape:65c,robe||fff',u:['เพลงกล่อมสุดท้าย','domain','#e5dbff']}),
    EX('เครื่องจักรวันสุดท้าย','ภารกิจ: ปิดไฟเมื่อทุกคนกลับแล้ว','⚙️',[11,9,11.5,12,9],'ปิดสวิตช์จักรวาล',{reduce:.2,pierce:.4,dmg:1.2,look:['metal','giant']},{tags:['robot'],wm:['minigun'],px:'mecha|a52|765|432|321|f82|big,armor,flame||f82',u:['ปิดสวิตช์จักรวาล','boom','#ff922b',{star:'sunburst'}]}) ],
];
/* ===== Bonus Round: a team (several fighters as one) or someone's strongest form. Win = guaranteed ทุกค่า +1 ขั้น on top ===== */
const BONUS=[
  [ TEAM('แก๊งตลาดเช้า','แม่ค้า คนส่งน้ำแข็ง และลุงขายปลา','🛒',[2.5,2.5,2,4,4],'รุมลดราคา',{hpMul:1.2,extraHit:.3,dodge:.08},{tags:HUM}),
    TEAM('สามสหายซน','เด็กสามคนกับแผนที่ไม่มีใครขอ','🪁',[2,3,2,4,4],'แผนลับหลังโรงเรียน',{hpMul:1.25,dodge:.15,stun:.1},{tags:HUM}),
    ULT('แชมป์มวยเมาไม้ตาย','แชมป์เวทีวัดหลังดื่มไปสามขวด','🍶',[3.5,3,3,4,1],'หมัดที่ตัวเองก็ไม่รู้ว่าจะออก',{dmg:1.3,dodge:.2},{tags:HUM,wm:['knuckles'],px:'wild|112|e97|a52|a52|eee|stache,belt'}),
    ULT('สไลม์ราชา','สไลม์ร้อยตัวตกลงกันได้เรื่องหนึ่ง','👑',[3,2,4,5,1],'ทับทั้งตัว',{reduce:.25,hpMul:1.25},{tags:['monster'],px:'blob|4ae|4ae|4ae|4ae|4ae'}) ],
  [ TEAM('หน่วยล่าค่าหัว','มือปืน นักดาบ และนักวางระเบิด','🎯',[4.5,4.5,4,5,5],'แบ่งค่าหัวสามส่วน',{hpMul:1.25,extraHit:.3,burn:.03,dotName:'สะเก็ดระเบิด'},{tags:HUM}),
    TEAM('วงดนตรีปีศาจ','แสดงคืนเดียว คนดูหายทั้งฮอลล์','🎸',[4,4.5,4,6,5],'โซโล่แสบวิญญาณ',{hpMul:1.2,stun:.18,dmg:1.15},{tags:['demon']}),
    ULT('หมาป่าใต้จันทร์เลือด','จันทร์สีแดงมีร้อยปีครั้ง','🌕',[5.5,6,4.5,6,1],'คลั่งไร้สติ',{dmg:1.35,rampUp:.08},{tags:['monster','animal'],px:'wild|411|533|322|211|f33|cat,tail,bare||f33'}),
    ULT('นักวิ่งดัดแปลงโอเวอร์ไดรฟ์','ปลดล็อกชิ้นส่วนที่หมดประกัน','🏍️',[5,7,3.5,5,4],'เกินขีดจำกัดเครื่อง',{extraHit:.45,selfDmg:.02,look:'elec'},{tags:['human','robot'],px:'spiky|f55|L|223|223|4ff|metal||4ff',u:['เกินขีดจำกัดเครื่อง','rush','#4ff0ff']}) ],
  [ TEAM('อัศวินโต๊ะกลมสามขา','โต๊ะพังหลังทะเลาะกันครั้งล่าสุด','⚔️',[5.5,5,5.5,7,6],'บุกพร้อมกันสามทาง',{hpMul:1.25,dmg:1.2,reduce:.1},{tags:HUM}),
    TEAM('ภูตสามธาตุ','ไฟ น้ำ ลม ที่เลิกงอนกันแล้ว','🌀',[5,6,4.5,7,7],'ธาตุหมุนเวียน',{hpMul:1.2,burn:.05,dotName:'ธาตุผสม',stun:.12},{}),
    ULT('โกเลมหัวใจลาวา','ใครบางคนจุดเตาข้างในมัน','🌋',[6.5,4,6.5,8,2],'แกนร้อนระเบิด',{dmg:1.3,burn:.05,dotName:'ลาวา',look:['lava','giant']},{tags:['giant'],px:'bald|733|733|522|411|f82|big,armor,flame||fd3',u:['แกนร้อนระเบิด','boom','#ff6b00']}) ],
  [ TEAM('สามขุนพลนรก','ทำงานกะกลางคืนเท่านั้น','🔥',[6.5,6.5,6,8,7],'ค่ายกลสามเขา',{hpMul:1.25,dmg:1.25,lifesteal:.1},{tags:['demon']}),
    TEAM('ฝูงบินไร้คนขับ','โดรนสามลำที่ตั้งชื่อให้ตัวเองแล้ว','🛩️',[6.5,7.5,5.5,8,8],'รูปขบวนปิดฟ้า',{hpMul:1.2,extraHit:.35,sureHit:true},{tags:['robot']}),
    ULT('ฟีนิกซ์ดำ','เกิดใหม่ครั้งที่พัน แล้วลืมใจดี','🐦‍⬛',[7,7.5,5.5,9,6],'เถ้าถ่านที่ไม่ยอมเย็น',{reviveMulti:.5,burn:.06,dotName:'ไฟดำ',look:['wing','dark']},{tags:['animal'],px:'up|63a|223|112|112|a4f|wings:223,flame,nose||f3f',u:['ขนนกเพลิงดำ','fire','#343a40']}) ],
  [ TEAM('สภาจอมเวทต้องห้าม','ลงมติเป็นเอกฉันท์ให้กำจัดคุณ','📜',[7.5,7,7,9,10],'มติเวทสามเสียง',{hpMul:1.25,dmg:1.25,stun:.18},{tags:HUM}),
    TEAM('จตุรเทพไร้งาน','เทพที่คนเลิกบูชา สามองค์กับอีกครึ่ง','🏛️',[8,7.5,7.5,10,7],'ขอความศรัทธาคืน',{hpMul:1.3,dmg:1.2,regen:.04},{tags:['god']}),
    ULT('เจ้านรกปลดโซ่','โซ่นั้นมีไว้ปกป้องคนอื่น','⛓️',[8.5,7.5,8,10,6],'นรกเดินดิน',{dmg:1.35,burn:.06,dotName:'ไฟอเวจี',look:['face','fire','chain']},{tags:['demon'],px:'wild|f82|a22|211|111|fc4|horns:fc4,bare,big,flame||ff4',u:['นรกเดินดิน','fire','#ff2d2d']}),
    ULT('เอไอเวอร์ชันสุดท้าย','ไม่มีแพตช์แก้ เพราะมันลบคนเขียนแพตช์แล้ว','💠',[8,8.5,7.5,11,12],'คำนวณจบแล้ว',{dodge:.25,nullify:true,look:['metal','light']},{tags:['robot'],px:'mecha|fff|eef|cde|abd|4ff|metal,halo||4ff',u:['คำนวณจบแล้ว','beam','#4ff0ff']}) ],
];
/* the members of each team: [name, emoji, colour, weapon [model, look] or null, 8-bit look] */
const TEAM_MEMBERS={
  'แก๊งตลาดเช้า':[['แม่ค้าผัก','🥬','#69db7c',['knife'],'bun|432|T|4a5|654|fd3|belt'],['คนส่งน้ำแข็ง','🧊','#74c0fc',['pole'],'cap|222|T|49c|334|eee|cap:49c'],['ลุงขายปลา','🐟','#ff922b',['cleaver'],'bald|999|T|eee|345|49c|stache,belt']],
  'สามสหายซน':[['หัวโจก','🪁','#ff6b6b',['slingshot'],'spiky|321|L|c33|335|fd3|'],['จอมวางแผน','📐','#4dabf7',null,'bowl|432|L|49c|334|eee|glass'],['เด็กวิ่งไว','👟','#fcc419',null,'twin|a63|L|fd3|a43|eee|']],
  'หน่วยล่าค่าหัว':[['มือปืนหมวกดำ','🤠','#868e96',['revolver'],'short|321|T|543|332|c33|hat:222,scarf'],['นักดาบรับจ้าง','⚔️','#ff8787',['katana'],'pony|223|L|a33|223|ccc|scar'],['นักวางระเบิด','💣','#ffa94d',['grenade'],'wild|c52|L|563|343|fd3|goggles']],
  'วงดนตรีปีศาจ':[['มือกีตาร์','🎸','#ff5468',['axe'],'wild|c3f|a55|223|112|f3a|horns||fd3'],['มือกลอง','🥁','#9775fa',['hammer'],'bald|a55|a55|223|112|fd3|horns,big||fd3'],['นักร้องนำ','🎤','#f783ac',null,'long|fff|a55|611|112|fd3|horns||fd3']],
  'อัศวินโต๊ะกลมสามขา':[['เซอร์สายลม','🌬️','#74c0fc',['katana',{curve:0}],'long|fd6|L|9ab|567|49c|armor,cape:49c'],['เซอร์กำแพง','🛡️','#adb5bd',['hammer'],'helm|9ab|L|789|567|fc4|armor,big'],['เซอร์กุหลาบ','🌹','#f06595',['spear'],'short|c33|L|9ab|567|e5a|armor,cape:a24']],
  'ภูตสามธาตุ':[['ภูตไฟ','🔥','#ff922b',null,'wild|fc3|f82|e52|c31|fd3|flame'],['ภูตน้ำ','💧','#4dabf7',null,'long|9df|5bf|39d|27a|eff|'],['ภูตลม','🌪️','#a5d8ff',null,'up|eff|cfe|9dc|7ba|fff|wings:eff']],
  'สามขุนพลนรก':[['ขุนพลเขาแดง','👹','#e03131',['axe'],'wild|211|a33|322|211|fc4|horns,armor,big||fd3'],['ขุนพลเขาดำ','👿','#7048e8',['spear'],'long|eee|547|213|112|fc4|horns,armor||f33'],['ขุนพลเขาหัก','😈','#ff922b',['dual'],'spiky|c52|a44|332|221|fc4|horn1,scar,armor||fd3']],
  'ฝูงบินไร้คนขับ':[['อัลฟ่า','🛩️','#4dabf7',['missile'],'mecha|35a|dde|49c|246|fff|metal||4ff'],['บราโว่','🚁','#ffa94d',['minigun'],'mecha|a52|dde|c83|642|fff|metal||fd3'],['ชาร์ลี','🛸','#69db7c',['cannon'],'mecha|263|dde|4a5|252|fff|metal||6f9']],
  'สภาจอมเวทต้องห้าม':[['ประธานสภา','📜','#cc5de8',['staff',{orb:'#cc5de8'}],'long|fff|L|63a|425|fd3|wiz,beard,robe'],['เลขานุการ','🖋️','#74c0fc',['staff',{orb:'#74c0fc'}],'bob|225|P|35a|224|eee|glass,robe'],['ฝ่ายค้าน','🔥','#ff6b6b',['staff',{orb:'#ff6b00'}],'wild|e52|T|a31|521|fc4|robe']],
  'จตุรเทพไร้งาน':[['เทพฝน','🌧️','#4dabf7',['staff',{orb:'#4dabf7'}],'long|9cf|L|49c|27a|fff|halo,robe'],['เทพเก็บเกี่ยว','🌾','#fcc419',['scythe'],'short|c93|T|a83|753|fc4|halo,beard'],['เทพประตู','🚪','#c08552',['kanabo'],'bald|753|T|865|543|fc4|halo,big,beard']],
};

/* what an enemy or power / item looks like in the arena, by name */
const FOE_PX={},FOE_COL={},ENEMY_BY={},ENEMY_WM={},ITEM_WM={},ULT_BY={};
const mkUlt=(u,pr)=>u?{n:u[0],k:u[1],c:u[2],...(u[3]||{}),...(pr?{pr}:{})}:null;
for(const e of [...ENEMIES.flat(),...BONUS.flat()]){ENEMY_BY[e.sn]=e;if(e.px) FOE_PX[e.sn]=e.px;if(e.wm) ENEMY_WM[e.sn]=e.wm;if(e.ult) e.ult=mkUlt(e.ult)}
for(const k in TEAM_MEMBERS) for(const m of TEAM_MEMBERS[k]) if(m[4]) FOE_PX[m[0]]=m[4];
for(const p of ALL_POWERS()) if(p.ult) ULT_BY[p.n]=mkUlt(p.ult,p.r+1);
for(const t of ALL_ITEMS()){if(t.m) ITEM_WM[t.n]=t.m;if(t.ult) ULT_BY[t.n]=mkUlt(t.ult,1)}

/* ================= update log ================= */
/* how to play: [picture in howto/, title, text] */
const HOWTO={
  story:{t:'<b>เป้าหมาย:</b> ปั้นตัวละครให้เก่งขึ้นทีละวัน แล้วเอาชนะผู้ตามล่าให้ครบทุกด่าน เล่นต่อเนื่องได้ เกมเซฟให้เองในเบราว์เซอร์เครื่องนี้',s:[
    ['wheel','สร้างตัวละคร','ตั้งชื่อ แล้วกด <b>หมุน!</b> วงล้อจะสุ่มเผ่า พลังพิเศษ ค่าพลัง นิสัย และไอเทมให้ ตัวละครมีได้พร้อมกัน 2 ตัว'],
    ['home','รู้จักหน้าหลัก','แถบเหลืองคือ <b>พลังงาน</b> ใช้ฝึก ทำเควส และต่อสู้ พลังงานหมดให้กด <b>นอนพัก</b> พลังงานจะเต็มและขึ้นวันใหม่ เมนูทุกอย่างอยู่ทางซ้าย'],
    ['train','ฝึกฝน','เลือกค่าที่อยากเพิ่ม กดเริ่มฝึก แล้วกดหยุดให้เข็มตรง <b>ช่องเขียว</b> หลอดเต็มเมื่อไหร่ค่านั้นขึ้น 1 ขั้น ถ้าพลาดจะเสียพลังงานมากกว่าและต้องพักก่อน'],
    ['quest','รับเควสหาเงิน','แตะบอร์ดในสมาคมเพื่อเลือกเควส งานชาวบ้านไม่มีอันตราย ประลองแพ้ก็ไม่ตาย แต่ <b>เควสล่าแพ้แล้วตาย</b>'],
    ['shop','ซื้อของ','ใช้ทองซื้ออาวุธ ชุด และเครื่องประดับ ร้านเปลี่ยนของใหม่ทุกวัน ร้านอาหารช่วยเติมพลังงานได้ทันที'],
    ['bag','ใส่ของในกระเป๋า','ใส่ได้ช่องละ 1 ชิ้น ▲ เขียว = ใส่แล้วเก่งขึ้น ▼ แดง = อ่อนลง ของที่ไม่ใช้กดขายได้'],
    ['stats','อัปค่าพลัง','แตะ <b>รูปหน้าตัวละคร</b> มุมขวาบนเพื่อดูค่าพลัง เลเวลอัปแล้วได้แต้มมากดปุ่มม่วงเพิ่มค่าที่ต้องการ มีจุดแดงขึ้นแปลว่ายังมีแต้มเหลือ'],
    ['hunter','เตรียมรับผู้ตามล่า','ศัตรูของด่านจะเดินมาหาเองตามจำนวนวันที่บอก กด <b>ดูข้อมูลศัตรู</b> เทียบพลังก่อน จะวางกับดักรอ หรือดักตีก่อนเพื่อรางวัลเพิ่มก็ได้'],
    ['fight','ต่อสู้','ตัวละครสู้เองอัตโนมัติ ตัวเลขบนลูกบอลคือ HP ที่เหลือ ⚠️ <b>แพ้ผู้ตามล่า = ตัวละครหายถาวร</b> พร้อมทองและไอเทม'],
    ['hide','สร้างที่ซ่อน','ใช้ทองและเศษมิติอัปเกรดลานฝึก บ้านพัก และโรงตีดาบ ที่ซ่อน <b>ไม่หาย</b> แม้ตัวละครตาย ตัวต่อไปใช้ต่อได้เลย'],
    ['fate','พบพ่อค้าข้ามมิติ','นานๆ จะมาที่ร้านค้าโชคชะตา ใช้เศษมิติสุ่มพลังพิเศษหรือซื้อของหายากจากโลกอื่น เห็นจุดแดงที่เมนูแปลว่ามาแล้ว'],
  ]},
  solo:{t:'<b>เป้าหมาย:</b> หมุนวงล้อสร้างตัวละคร แล้วชนะให้ครบ 7 รอบ แพ้เมื่อไหร่จบเกมทันที เล่นจบได้ในรวดเดียว',s:[
    ['wheel','หมุนสร้างตัวละคร','กด <b>หมุน!</b> ไปเรื่อยๆ วงล้อจะสุ่มเผ่า สายพันธุ์ พลังพิเศษ ค่าพลัง 5 อย่าง นิสัย 3 อย่าง และไอเทม'],
    ['hero','ดูผลสรุป','เกมจะให้ระดับความโหด ตั้งแต่ F ถึง SSS และแสดงค่าพลังทั้งหมด ตั้งชื่อแล้วกด <b>เข้าสู่สนามประลอง</b>'],
    ['foe','สุ่มคู่ต่อสู้','แต่ละรอบหมุนหาศัตรู 1 ตัว ศัตรูเก่งขึ้นทุกรอบ และ <b>รอบที่ 7 คือบอส</b> ถ้าเจอ Bonus Round! จะสู้ยากขึ้น แต่ชนะแล้วได้ทุกค่า +1 ขั้น'],
    ['compare','เทียบพลังกับศัตรู','ก่อนสู้จะเห็นค่าพลังศัตรู ▲ = ศัตรูสูงกว่าคุณ ▼ = ศัตรูต่ำกว่าคุณ'],
    ['skill','ต่อสู้','ตัวละครสู้เองอัตโนมัติ หลอดใต้ HP เต็มเมื่อไหร่จะปล่อย <b>ท่าไม้ตาย</b> กดปุ่มด้านล่างเพื่อเร่งความเร็วได้'],
    ['reward','หมุนรับรางวัล','ชนะแล้วหมุนว่าได้เพิ่มกี่อย่าง แล้วหมุนต่อว่าเพิ่มอะไร <b>ยิ่งชนะแบบสูสี ยิ่งมีลุ้นได้เยอะ</b>'],
    ['end','ชนะครบ 7 รอบ','เป็นแชมป์ The Destiny Wheel! ดูย้อนหลังได้ที่ปุ่ม Replay ในหน้าแรก อยากให้หมุนเองให้เปิดปุ่ม <b>ออโต้</b>'],
  ]},
};
const UPDATES=[
  {v:'2.2',d:'26 ธ.ค. 2026',l:['เพิ่มปุ่ม "วิธีเล่น" ในหน้าแรก สอนเล่นทีละขั้นพร้อมภาพ ทั้ง Story Mode และ Solo Mode']},
  {v:'2.1',d:'25 ธ.ค. 2026',l:['🎡 เปลี่ยนวิธีแสดงชื่อบนวงล้อใหม่ ให้เห็นครบบน iPhone']},
  {v:'2.0',d:'25 ธ.ค. 2026',l:['📱 หน้าที่ซ่อนและกระเป๋าบนมือถืออ่านง่ายขึ้น ปุ่มย้ายไปอยู่ใต้ข้อความ']},
  {v:'1.9',d:'25 ธ.ค. 2026',l:['🔊 แก้เสียงซ่าดังมากในเมนูฝึกฝนบน iPhone','🎡 แก้ชื่อบนวงล้อที่หายไปบนมือถือ ชื่อยาวจะย่อตัวหนังสือให้พอดีก่อนตัดคำ','🧹 เอาข้อความอธิบายตอนกดโหมดแนวตั้งออก']},
  {v:'1.8',d:'25 ธ.ค. 2026',l:['🎭 Story Mode: ลบตัวละครได้แล้วจากหน้าเลือกตัวละคร (มีถามยืนยันก่อน ลบแล้วกู้คืนไม่ได้)']},
  {v:'1.7',d:'25 ธ.ค. 2026',l:['◆ Story Mode: ยิ่งค่าพลังสูง ช่องแต้มในแต่ละขั้นยิ่งเยอะ (แต้มที่อัปไว้แล้วไม่หาย)','🎒 ไอเทมและของสวมใส่เพิ่มความสามารถเป็น % เท่านั้น ไม่เพิ่มขั้นค่าพลังแล้ว ยกเว้นของหายากจากโลกอื่น','🗝️ ของหายากจากโลกอื่นมีโมเดลของตัวเองครบทั้ง 28 ชิ้น']},
  {v:'1.6',d:'25 ธ.ค. 2026',l:['😈 Story Mode: ผู้ตามล่าโหดขึ้นมาก ค่าพลังของเขาอิงจากพลังรบของคุณในวันที่เขาเริ่มออกตามล่า วันที่เหลือจึงเป็นเวลาฝึกให้ทัน','🪝 กับดักแรงขึ้น: จุดละ HP −15% และความเร็ว −1 ขั้น']},
  {v:'1.5',d:'25 ธ.ค. 2026',l:['🪝 Story Mode: วางกับดักรอบที่ซ่อนได้สูงสุด 2 จุด ผู้ตามล่าที่บุกมาจะเสีย HP จุดละ 15% และช้าลงก่อนเริ่มสู้','🏹 ออกไปดักตีก่อนได้ ไม่ต้องรอ ยิ่งเหลือหลายวันยิ่งได้ EXP และทองเพิ่ม','🧹 ลบปุ่มอวยพร (สาดน้ำ) ออก']},
  {v:'1.4',d:'25 ธ.ค. 2026',l:['🏠 Story Mode: มีที่ซ่อนของเรา สร้างและอัปเกรดลานฝึก โรงตีดาบ และบ้านพักได้หลังละ 3 ระดับ ตัวละครตายที่ซ่อนก็ยังอยู่','🔨 โรงตีดาบ: ตีบวกไอเทมให้แรงขึ้น และหลอมของซ้ำ 2 ชิ้นเป็นระดับที่สูงขึ้น']},
  {v:'1.3',d:'25 ธ.ค. 2026',l:['🔮 Solo Mode: รางวัล "+ พลังพิเศษ" พัฒนาพลังเดิมให้ทันทีในวงเดียว ไม่ต้องหมุนซ้ำ','✨ พลังใหม่จากรางวัลสุ่มจากวงล้อพลังพิเศษทุกสาย ไม่จำกัดแค่สายเดิม']},
  {v:'1.2',d:'25 ธ.ค. 2026',l:['📊 ค่าพลังทั้ง 5 ละเอียดขึ้นเป็นค่าละ 35 ขั้น เช่น ตึกเล็ก ตึกระฟ้า ภูเขา ดวงจันทร์ Mach 1 เร็วเท่าสายฟ้า และ IQ ที่ถี่ขึ้น']},
  {v:'1.1',d:'25 ธ.ค. 2026',l:['🔮 พลังพิเศษทุกพลังอยู่ในวงล้อเดียว ไม่ต้องหมุนเลือกสายก่อน (โอกาสได้แต่ละสายเท่าเดิม)',
    '⚪ ลูกบอลตอนต่อสู้โชว์แค่สี กับ % เลือดที่เหลือ','⚜️ ครึ่งเทพเจ้าและพระเจ้า: เปลี่ยนจุดอ่อนจาก "มัวแต่เก๊กจนเสียเทิร์น" เป็นแพ้ธาตุ',
    '📖 Story Mode: มีตัวละครได้พร้อมกัน 2 ตัว และลบไม่ได้ ช่องจะว่างเมื่อตัวละครตาย','🌑 พบกับพ่อค้าข้ามมิติ เงาดำตาสีม่วงแห่งร้านค้าโชคชะตา',
    '🎨 วาดฉากฝึกฝน เควส ร้านอาวุธ สมาคมนักผจญภัย และร้านอาหารใหม่ พร้อมตัวละครพิกเซลเต็มตัว',
    '💪 Story Mode: ค่าพลัง ปุ่มอัปแต้ม ความสามารถเผ่า นิสัย และพลัง อยู่ทางขวาทุกเมนู ส่วนจอ 9:16 กดปุ่มรูปหน้าตัวละครเพื่อเปิดดู','⚔️ ออกล่าเควสแล้วเข้าการต่อสู้ทันที ไม่มีหน้าโชว์สแตทศัตรูคั่น','🔊 เพิ่มเสียงบรรยากาศครบทุกฉากฝึก แคมป์ สมาคมนักผจญภัย และพ่อค้าข้ามมิติ เสียงท่าฝึก เสียงซื้อขาย ใส่อุปกรณ์ และรับเควส','⚙️ เพิ่มหน้าตั้งค่า ปรับเสียงรวม เพลง/บรรยากาศ SFX และกราฟิกได้']},
  {v:'1.0',d:'24 ธ.ค. 2026',l:['🎡 เปิดตัว The Destiny Wheel: เลือกเล่นได้ทั้ง Solo Mode และ Story Mode',
    `🧬 ${RACES.length} เผ่า รวม ${RACES.reduce((a,r)=>a+r.subs.length,0)} สายพันธุ์ แต่ละสายพันธุ์มีข้อดี ข้อเสีย และความสามารถติดตัวของตัวเอง`,
    `🔮 พลังพิเศษ ${ALL_POWERS().length} แบบ ใน ${Object.keys(LISTS).length-1} สาย มีโอกาสได้พลังทั้งหมด หรือไม่ได้เลยก็ได้`,
    `⚔️ อาวุธและไอเทม ${ALL_ITEMS().length} ชิ้น ตั้งแต่ยุคโบราณ ยุคกลาง สงคราม ปัจจุบัน อนาคต ไปจนถึงแฟนตาซี`,
    '🧠 วงล้อ IQ และสตามิน่าละเอียดขึ้น มีตั้งแต่ IQ 20 ไปจนถึงรอบรู้ทุกสิ่ง',
    `👾 ศัตรูใหม่ทั้งหมด ${ENEMIES.flat().length} ตัว 7 รอบ พร้อมทีมและร่างสุดยอดใน Bonus Round`]},
];
