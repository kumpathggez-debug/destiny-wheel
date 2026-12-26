/* ================= 📖 STORY MODE =================
   The character you spin becomes an RPG hero: clear stages, level up, train, collect gear.
   Everything is saved in this browser only (localStorage 'dw_story'); fights reuse the game's own battle().
   Loaded after the main script, so it can use its globals ($, STATK, STATS, wheel, battle, …). */
(()=>{
const KEY='dw_story',SLOTS=2,LV_MAX=15,FULL_LV=12,GROW0=.6,BAG_MAX=40;
const EN_MAX=100,EN_TRAIN=4,EN_MISS=20,EN_WORK=15,EN_REGEN=120e3,Q_CD=60e3,SKIP_AFTER=20e3,SPEED_AFTER=20e3;   /* energy: +1 every 2 minutes • a done quest is replaced after 1 minute • ⏩ opens 20 s into a fight */

/* ---------- styles ---------- */
const css=document.createElement('style');css.textContent=`
#scrStory{width:100%}
/* the side sheet belongs to the normal game: never during a story fight (revive scenes switch it back on) */
body.stFight #sheet{display:none!important}@media (min-width:861px){body.stFight:not(.vmode) #app{grid-template-columns:1fr!important}}
#stBody{width:100%;max-width:640px;display:flex;flex-direction:column;gap:12px;text-align:left}
.stHd{display:flex;align-items:center;gap:10px;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:10px 12px}
.stHd .fe{font-size:36px;line-height:1}.stHd .in{flex:1;min-width:0}.stHd b{font-size:17px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stBar{height:8px;border-radius:9px;background:#0004;box-shadow:inset 0 0 0 1px var(--line);overflow:hidden;margin-top:4px}.stBar i{display:block;height:100%;background:linear-gradient(90deg,#4f8cff,#7fd4ff);transition:width .4s}
.stGold{font-weight:800;color:var(--gold);white-space:nowrap}
/* the menu and, at its very bottom, the money: a rail on the left edge that stays put while the page scrolls */
.stRail{--rw:176px;position:fixed;z-index:9;top:62px;bottom:14px;left:max(14px,calc(50vw - 760px));width:var(--rw);display:flex;flex-direction:column;justify-content:space-between;gap:10px}
.stTabs{display:flex;flex-direction:column;gap:6px;min-height:0;overflow-y:auto;scrollbar-width:none}
.stCard.stCur{flex:none;padding:6px 10px;display:flex;flex-direction:column;gap:4px;font-size:14px}.stCur h4{margin:0;font-size:12px;color:var(--muted)}.stCur div{display:flex;justify-content:space-between;align-items:center;gap:4px}
@media (max-width:1070px){#scrStory:has(.stRail){padding-left:188px}}
@media (max-width:760px){.stRail{--rw:64px;left:6px;top:58px;bottom:8px}#scrStory:has(.stRail){padding-left:62px}}
body.vmode #scrStory:has(.stRail){padding-left:0}body.vmode #stBody:has(.stRail){display:grid;grid-template-columns:64px minmax(0,1fr);gap:8px;align-items:start}
body.vmode .stRail{--rw:64px;position:sticky;inset:0 auto auto;height:100cqh;grid-column:1;grid-row:1/span 2}body.vmode .stRail~#stTab{grid-column:2;grid-row:2}body.vmode .stHd:has(~.stRail){grid-column:2;grid-row:1}body.vmode .stMe>b{min-height:44px;padding-right:60px}body.vmode .stMe .fe{display:none}
.stMe{flex-wrap:wrap}.stMe .in{flex:1 0 100%}.stMe>b{flex:1;min-width:0;white-space:normal!important;overflow-wrap:anywhere}.stMe .stRowB{margin-top:8px}
/* the hero's sheet (stats, race passive, traits, powers): a panel on the right edge; on small screens and in 9:16 the face button slides it in instead */
.stSheet{display:none}.stFaceB{position:fixed;z-index:10;top:56px;right:6px;width:56px;height:56px;padding:0;border:2px solid var(--accent);border-radius:0;background:#1d1830;color:var(--text);cursor:pointer;display:grid;place-items:center;box-shadow:inset 2px 2px 0 #ffffff26,inset -2px -2px 0 #00000066,0 3px 10px #000a}
.stFaceB .dot{position:absolute;top:-4px;right:-4px;width:12px;height:12px;background:var(--bad)}
body.vmode .stFaceB{position:sticky;top:6px;right:auto;margin:6px 6px 0 0;grid-column:2;grid-row:1/span 2;justify-self:end;align-self:start}
@media (min-width:980px){body:not(.vmode) .stFaceB{display:none}body:not(.vmode) .stSheet{display:flex;flex-direction:column;gap:10px;position:fixed;z-index:9;top:66px;left:calc(50vw + 336px);width:min(360px,calc(50vw - 358px));max-height:calc(100vh - 80px);overflow-y:auto;scrollbar-width:thin}.stSheet>*{flex:none}}
@media (min-width:980px) and (max-width:1279px){body:not(.vmode) #scrStory:has(.stRail){padding-left:188px;padding-right:256px}body:not(.vmode) .stSheet{left:auto;right:14px;width:242px}}
#stShow{position:fixed;inset:0;z-index:55;background:#07050ed9;overflow:hidden;animation:stIn .25s}body.vmode #stShow{inset:0 auto 0 50%;width:min(100vw,calc(100dvh*9/16));transform:translateX(-50%)}
#stShow .pn{position:absolute;inset:0 0 0 auto;width:min(100%,560px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;background:linear-gradient(#2a1a55,#14121f 340px);padding:12px;display:flex;flex-direction:column;gap:10px;text-align:left;animation:stSlide .4s cubic-bezier(.2,.9,.3,1)}#stShow .pn>*{flex:none}
#stShow .x{position:sticky;top:0;z-index:2;align-self:flex-end;margin-bottom:-54px;width:44px;height:44px;border:2px solid var(--line);background:#1d1830;color:var(--text);font-size:18px;cursor:pointer}
#stShow .hd{position:relative;overflow:hidden;display:flex;align-items:center;gap:8px;min-height:190px}#stShow .hd:before{content:'';position:absolute;inset:18px -20px;background:repeating-linear-gradient(0deg,#7b3ff255 0 6px,#5a2bc022 6px 14px);transform:skewY(-6deg);animation:stSlide .6s .1s both}
#stShow .hd>svg{position:relative;width:52%;height:200px;animation:stFrom .55s .25s cubic-bezier(.2,.9,.3,1) both}#stShow .hd>div{position:relative;flex:1;min-width:0;overflow-wrap:anywhere;animation:stSlide .5s .35s both}#stShow .hd b{font-size:20px}
#stShow .stStat{grid-template-columns:44px minmax(0,1fr) auto;gap:10px;padding:9px 0;animation:stSlide .45s calc(.5s + var(--i)*.13s) cubic-bezier(.2,.9,.3,1) both}#stShow .stStat>span:first-child{font-size:36px;line-height:1}#stShow .late{animation:stIn .4s 1.2s both}
#stShow.still *{animation:none!important}#stShow.out{opacity:0;transition:opacity .22s}#stShow.out .pn{translate:100% 0;transition:translate .22s}
@keyframes stIn{from{opacity:0}}@keyframes stSlide{from{translate:110% 0}}@keyframes stFrom{from{translate:-130% 0}}@media (prefers-reduced-motion:reduce){#stShow,#stShow *{animation:none!important}}
#stDark{position:fixed;inset:0;z-index:60;background:#000;opacity:0}body.stZoom{overflow-x:hidden}body.stZoom #stTab{position:relative;z-index:10}
.stBar.en i{background:linear-gradient(90deg,#f08c00,#ffd43b)}
.stArt{display:block;flex:none}.stArt.mid{margin:0 auto 4px}.stArt.ghost{filter:grayscale(1) brightness(.45);opacity:.6}
.stModel{flex:none;display:grid;place-items:center;border-radius:12px;background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--rc,#888) 26%,#1a1c2b),#0e0f18);border:1px solid color-mix(in srgb,var(--rc,#888) 55%,transparent)}
.stGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:9px;margin-top:9px}
.stWare{display:flex;flex-direction:column;gap:6px;background:var(--panel2);border:1.5px solid var(--rc,var(--line));border-radius:14px;padding:9px;font-size:12.5px;line-height:1.4;text-align:center}.stWare b{color:var(--rc);font-size:14px;display:block}.stWare .stModel{height:104px}.stWare .ds{flex:1}.stWare.sold{opacity:.4}
.stWare .btn{width:100%}
.stFront{display:block;width:100%;height:auto;border-radius:14px}
.stSay{background:var(--panel2);border-radius:4px 14px 14px 14px;padding:8px 12px;font-size:13.5px;margin-top:8px}
.stQ{background:var(--panel2);border:1px solid var(--line);border-left:5px solid var(--qc,#868e96);border-radius:12px;padding:10px 12px;margin-top:8px;font-size:13.5px;line-height:1.45}.stQ h4{margin:0;font-size:15.5px}.stQ .row{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:6px}
.stTag{display:inline-block;border-radius:999px;padding:1px 9px;font-size:12px;font-weight:700;background:#0004;border:1px solid var(--line);margin:3px 4px 0 0}.stShard{display:inline-flex;align-items:center;gap:3px;font-weight:800;color:#9be7ff;white-space:nowrap}.stShard svg{vertical-align:-3px}
.stBar.ht i{background:linear-gradient(90deg,#7048e8,#e03131)}
.stEv{border-color:var(--ec,#ffc83d);box-shadow:0 0 26px color-mix(in srgb,var(--ec,#ffc83d) 28%,transparent);animation:pop .35s ease}.stEv .e{font-size:58px}
.stOp{display:block;width:100%;text-align:left;font:inherit;font-size:15px;font-weight:700;color:var(--text);background:var(--panel2);border:1.5px solid var(--line);border-radius:13px;padding:11px 14px;margin-top:8px;cursor:pointer;line-height:1.35}.stOp:hover:not(:disabled){border-color:var(--gold)}.stOp:disabled{opacity:.45;cursor:default}
.stOp small{display:block;font-weight:500;color:var(--muted);font-size:12.5px}.stOp.tr{border-color:#cc5de8}.stOp.fi{border-color:#ff546899}
/* fights happen somewhere: a drawn place behind the balls */
body.stFight #arenaBox{background-image:var(--stBg)!important;background-size:cover!important;background-position:center!important}
.stPic{width:118px;height:118px;border-radius:20px;object-fit:cover;object-position:50% 20%;border:2px solid var(--line);background:#12141f;display:block;margin:4px auto 8px}
.stHall{display:block;width:100%;padding:0;border:0;background:none;cursor:pointer;border-radius:14px;overflow:hidden}.stHall svg{display:block;width:100%;height:auto}.stHall:focus-visible{outline:3px solid var(--gold,#ffd43b)}
.stBoard{background:repeating-linear-gradient(90deg,#8a5a33 0 26px,#7f5230 26px 52px);border:7px solid #4a2f1a;border-radius:12px;padding:14px 10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;box-shadow:inset 0 0 18px #0008}
.stNote{position:relative;background:#f3e5c0;color:#2b1d0e;border-radius:3px;padding:16px 12px 10px;box-shadow:0 4px 9px #0007;transform:rotate(var(--r));font-size:13px;line-height:1.45}
.stNote:before{content:'';position:absolute;top:5px;left:50%;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff8787,#c92a2a);box-shadow:0 1px 2px #0008}
.stNote h4{margin:0 0 5px;font-size:15px;color:#2b1d0e;padding-right:58px}.stNote .muted{color:#6b5638!important}.stNote b{color:#2b1d0e}.stNote .stTag{background:#0000000d;border-color:#a08a6a;color:#3b2a14}
.stNote .row{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:6px}.stNote.done{opacity:.6;transform:none;background:#d9c9a3}
.stDiff{position:absolute;top:8px;right:8px;border-radius:999px;padding:1px 8px;font-size:11.5px;font-weight:800;color:#10121c}
.stGain{display:block;margin-top:3px;color:#8ce99a;font-weight:600}
.stPlace{height:96px;border-radius:12px;background:#222 center/cover;display:flex;align-items:flex-end;padding:6px 10px;font-weight:800;color:#fff;text-shadow:0 1px 3px #000;margin:6px 0 10px}
.stWho{display:flex;gap:9px;align-items:flex-start}.stWho>svg,.stWho>img{flex:none;border-radius:12px;background:#12141f;border:1px solid var(--line)}
.stTag.bad{color:#ff9aa8;border-color:#ff546880}.stTag.ok{color:#8ce99a;border-color:#51cf6680}
.stTabs button{font:inherit;font-size:13px;font-weight:700;color:var(--muted);background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:4px 12px;cursor:pointer;min-height:44px;flex:0 1 auto;position:relative;display:flex;align-items:center;gap:10px;text-align:left}
.stTabs button span{font-size:20px;line-height:1.2}.stTabs button.on{color:var(--text);border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
@media (max-width:760px){.stTabs button{flex-direction:column;justify-content:center;gap:1px;padding:3px 0;font-size:10.5px;line-height:1.15;text-align:center;min-height:46px}.stTabs{gap:4px}.stCard.stCur{padding:3px 4px;font-size:12px}.stCur h4{font-size:9.5px;text-align:center}.stCur small{display:none}.stCur div{justify-content:center}}body.vmode .stTabs button{flex-direction:column;justify-content:center;gap:1px;padding:3px 0;font-size:10.5px;line-height:1.15;text-align:center;min-height:46px}body.vmode .stTabs{gap:4px}body.vmode .stCard.stCur{padding:3px 4px;font-size:12px}body.vmode .stCur h4{font-size:9.5px;text-align:center}body.vmode .stCur small{display:none}body.vmode .stCur div{justify-content:center}
.stTabs .dot{position:absolute;top:5px;right:8px;width:9px;height:9px;border-radius:50%;background:var(--bad)}
.stPulse{animation:stPulse 1.2s ease-in-out infinite}@keyframes stPulse{50%{box-shadow:0 0 0 7px #ffc83d55}}@media (prefers-reduced-motion:reduce){.stPulse{animation:none}}
.stCard{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:12px}
.stCard h3{margin:0 0 4px;font-size:17px}.stCard p{margin:4px 0;font-size:14px;line-height:1.5}
.stRowB{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
#stBody .btn{min-width:0;padding:11px 20px;font-size:16px}#stBody .btn.sm{padding:7px 12px;font-size:13px;border-radius:10px;box-shadow:none}
.stStage{display:flex;align-items:center;gap:10px;width:100%;font:inherit;color:inherit;text-align:left;background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:9px 12px;margin-top:7px;cursor:pointer}
.stStage:hover{border-color:var(--accent)}.stStage:disabled{opacity:.42;cursor:default;border-color:var(--line)}.stStage.next{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold)}
.stStage .no{font-weight:800;color:var(--muted);width:2.4em;flex:none}.stStage .nm{flex:1;min-width:0;font-weight:700}.stStage .nm small{display:block;font-weight:400;color:var(--muted)}
.stStar{color:#555;letter-spacing:1px;white-space:nowrap}.stStar i{font-style:normal;color:var(--gold)}
.stStat{display:grid;grid-template-columns:1.6em minmax(0,1fr) auto;gap:6px;align-items:center;font-size:14px;padding:5px 0;border-top:1px solid var(--line)}.stStat:first-of-type{border-top:0}
.stStat .tv{color:var(--gold);font-weight:700;line-height:1.2}.stStat small{color:var(--muted);display:block;font-weight:400}
.stPlus{width:38px;height:38px;border-radius:50%;border:0;background:var(--gold);color:#3a2600;font-size:20px;font-weight:900;cursor:pointer}.stPlus:disabled{opacity:.25;cursor:default}
.stGear{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.stSlot{background:var(--panel2);border:1.5px solid var(--rc,var(--line));border-radius:12px;padding:8px;text-align:center;font-size:12.5px;line-height:1.35;min-width:0;overflow-wrap:anywhere}.stSlot .ie{font-size:26px;display:block}
.stItem{display:flex;gap:10px;align-items:center;background:var(--panel2);border:1px solid var(--line);border-left:5px solid var(--rc);border-radius:12px;padding:8px 10px;margin-top:7px;font-size:13px}
.stItem .ie{font-size:28px}.stItem .in{flex:1;min-width:0;line-height:1.4}.stItem .in b{color:var(--rc)}.stItem .ac{display:flex;flex-direction:column;gap:5px;flex:none}
/* narrow screens: the buttons go under the text, side by side */
@media (max-width:480px){.stItem{flex-wrap:wrap}.stItem .ac{flex:1 1 100%;flex-direction:row;justify-content:center}.stItem .ac .btn{flex:1}}body.vmode .stItem{flex-wrap:wrap}body.vmode .stItem .ac{flex:1 1 100%;flex-direction:row;justify-content:center}body.vmode .stItem .ac .btn{flex:1}
.stTB{position:relative;height:34px;border-radius:12px;overflow:hidden;background:linear-gradient(90deg,#5a2230 0 30%,#6b5a1d 30% 42%,#1f7a45 42% 58%,#6b5a1d 58% 70%,#5a2230 70%);margin:10px 0}
.stTB i{position:absolute;top:0;bottom:0;width:6px;margin-left:-3px;background:#fff;box-shadow:0 0 10px #fff}
.stPick{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.stPick button{font:inherit;font-size:12px;color:var(--text);background:var(--panel2);border:1.5px solid var(--line);border-radius:12px;padding:8px 2px;cursor:pointer}.stPick button.on{border-color:var(--gold)}.stPick span{display:block;font-size:20px}
@media (max-width:760px){.stHd b{white-space:normal;overflow-wrap:anywhere}}body.vmode .stHd b{white-space:normal;overflow-wrap:anywhere}
#stGuide{width:min(640px,94vw);max-height:86vh;padding:0;background:var(--panel);color:inherit;border:2px solid var(--accent);overflow:hidden}#stGuide[open]{display:flex;flex-direction:column}#stGuide::backdrop{background:rgba(5,5,12,.78)}
#stGuide .gh{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid var(--line)}#stGuide h3{margin:0;font-size:18px}#stGuide .gb{overflow:auto;padding:8px 14px 14px;text-align:left}
#stGuide details{border:1px solid var(--line);margin-top:8px}#stGuide summary{cursor:pointer;padding:10px 12px;font-weight:800;font-size:15px}#stGuide details[open] summary{color:var(--gold)}#stGuide ul{margin:0;padding:0 14px 10px 30px;font-size:14px;line-height:1.6}#stGuide li{margin:4px 0}
#stTalk{position:fixed;inset:0;z-index:40;background:rgba(5,5,12,.78);display:flex;align-items:flex-end;justify-content:center;padding:16px;cursor:pointer}
#stTalk .bx{width:min(620px,100%);background:var(--panel);border:1.5px solid var(--accent);border-radius:18px;padding:14px 16px;margin-bottom:6vh;text-align:left;font-size:16px;line-height:1.55;min-height:120px}
#stTalk .who{font-weight:800;color:var(--gold);margin-bottom:4px}#stTalk .who span{font-size:28px;vertical-align:middle;margin-right:6px}#stTalk .ft{display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:13px;color:var(--muted)}
#stTalk .ft button{font:inherit;color:var(--muted);background:none;border:1px solid var(--line);border-radius:9px;padding:6px 12px;cursor:pointer}
.stIn{font:inherit;font-size:17px;width:100%;color:var(--text);background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:11px 14px;margin:8px 0}
.stVs{display:grid;grid-template-columns:minmax(0,1fr) 2.2em minmax(0,1fr);gap:5px 6px;align-items:center;font-size:13px;margin:10px 0;text-align:center}
.stVs>div{line-height:1.25;overflow-wrap:anywhere}.stVs .h{font-weight:800;font-size:15px;padding-bottom:4px}.stVs .m{color:var(--muted);font-size:18px}.stVs .hi{color:var(--gold);font-weight:800}
.stWarn{background:rgba(255,84,104,.13);border:1px solid rgba(255,84,104,.5);border-radius:12px;padding:8px 12px;font-size:13.5px;line-height:1.45}
#stScene{display:block;width:100%;height:auto;aspect-ratio:16/9;border-radius:14px;background:#0a0c18;margin-top:10px}.stEx{text-align:center;font-weight:800;margin:8px 0 0}.stEx small{display:block;font-weight:400;color:var(--muted)}
.stDoll{display:grid;grid-template-columns:minmax(0,46%) minmax(0,1fr);gap:10px;align-items:center}.stDoll>svg{width:100%;height:auto;max-height:280px}@media (max-width:480px){.stDoll{grid-template-columns:1fr}.stDoll>svg{height:210px}}
.stWear{font-size:13px;line-height:1.35;padding:7px 10px;border-left:4px solid var(--rc,var(--line));background:var(--panel2);border-radius:10px;margin-bottom:6px;overflow-wrap:anywhere}.stWear b{color:var(--rc)}
.btn.sell{background:var(--panel2);color:var(--gold);border:1.5px solid var(--gold);white-space:nowrap}
.stBig{text-align:center}.stBig .e{font-size:54px;line-height:1.1}
`;document.head.appendChild(css);
const sec=document.createElement('section');sec.id='scrStory';sec.className='scr';sec.innerHTML='<div class="pill"><span class="emo" id="stE">📖</span><span class="cat" id="stT">Story Mode</span></div><div id="stBody"></div>';
$('main').appendChild(sec);

/* ---------- gear ---------- */
const RR=[{n:'ธรรมดา',c:'#adb5bd',w:55,p:60},{n:'ดี',c:'#51cf66',w:28,p:140},{n:'หายาก',c:'#4dabf7',w:12,p:320},{n:'มหากาพย์',c:'#cc5de8',w:4,p:800},{n:'ตำนาน',c:'#ffc83d',w:1,p:2000}];
const SLOT={w:['⚔️','อาวุธ'],a:['🛡️','ชุด'],r:['💍','เครื่องประดับ']};
/* n = steps (ขั้น) of the main stat, q = 1…5 by rarity; every piece is our own design */
const GEAR={
  sword:{s:'w',n:'ดาบรุ่งอรุณ',e:'🗡️',k:'str',x:q=>({crit:.02*q})},hammer:{s:'w',n:'ค้อนผู้พิทักษ์',e:'🔨',k:'str',x:q=>({dmg:1+.04*q})},
  twin:{s:'w',n:'มีดคู่พายุ',e:'🔪',k:'spd',x:q=>({extraHit:.05*q})},spear:{s:'w',n:'หอกเส้นทางยาว',e:'🔱',k:'str',x:q=>({pierce:.06*q})},
  leather:{s:'a',n:'เกราะนักเดินทาง',e:'🥋',k:'dur',x:q=>({regen:.006*q})},plate:{s:'a',n:'เกราะเหล็กหนา',e:'🛡️',k:'dur',x:q=>({reduce:.03*q})},cloak:{s:'a',n:'ผ้าคลุมหมอก',e:'🧥',k:'spd',x:q=>({dodge:.025*q})},
  ring:{s:'r',n:'แหวนหัวใจ',e:'💍',k:'sta',x:q=>({hpMul:1+.04*q})},boots:{s:'r',n:'รองเท้าวายุ',e:'👟',k:'spd',x:q=>({dodge:.015*q})},book:{s:'r',n:'ตำราโบราณ',e:'📘',k:'iq',x:q=>({crit:.025*q})},charm:{s:'r',n:'เครื่องรางโชคชะตา',e:'🧿',k:'str',x:q=>({lifesteal:.02*q})}
};
/* how a gear weapon looks in the arena and by the campfire */
const GEARW={sword:['katana',{curve:0}],hammer:['hammer'],twin:['twin'],spear:['spear']};for(const k in GEARW) ITEM_WM[GEAR[k].n]=GEARW[k];
const FXN={crit:['คริติคอล',1],dmg:['ดาเมจ',2],extraHit:['ตีซ้ำ',1],pierce:['เจาะเกราะ',1],regen:['ฟื้น HP/เทิร์น',1],reduce:['ลดดาเมจ',1],dodge:['หลบ',1],hpMul:['HP',2],lifesteal:['ดูดเลือด',1]};
/* gear never moves a stat: its strength (gSteps) becomes a % of what that stat is for. Only relics from other worlds still give ขั้น */
const gSteps=it=>[1,1,2,3,4][it.r]+(it.c-1)+(it.u||0);   /* u = ตีบวก at the hideout's forge */
const GMAIN={str:['dmg',.08],spd:['dodge',.02],dur:['reduce',.035],sta:['hpMul',.08],iq:['crit',.03]};
const gFx=it=>{const G=GEAR[it.b],x=G.x(it.r+1),[k,p]=GMAIN[G.k];return {...x,[k]:+((x[k]||(FXN[k][1]===2?1:0))+p*gSteps(it)).toFixed(4)}};
const gDesc=it=>{const x=gFx(it);return `${it.u?`<b style="color:var(--gold)">🔨 ตีบวก +${it.u}</b> • `:''}`+Object.keys(x).map(k=>`${FXN[k][0]} +${+((FXN[k][1]===2?x[k]-1:x[k])*100).toFixed(1)}%`).join(' • ')};
const gPrice=it=>Math.round(RR[it.r].p*(1+.4*(it.c-1)));
const rollRar=min=>{const L=RR.map((r,i)=>i>=min?r.w:0);let x=Math.random()*L.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++){x-=L[i];if(x<0) return i}return min};
const newItem=(c,min=0)=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),b:pickOf(Object.keys(GEAR)),r:rollRar(min),c});

/* ---------- gear models: every piece is drawn (SVG, 64×64), richer with rarity ---------- */
let artId=0;
const SKIN=[{a:'#8b949e',b:'#dde3e8',g:'#7a5233',t:'#5c3a21'},{a:'#5f8f74',b:'#d3f3df',g:'#8a6a3a',t:'#5c3a21'},{a:'#3f7fc4',b:'#d6ecff',g:'#c0c8d4',t:'#2b3552'},{a:'#8a3fb8',b:'#f1d9ff',g:'#e0b64a',t:'#3a1a52'},{a:'#e08a00',b:'#fff6cf',g:'#ffd43b',t:'#7a1f1f'}];
/* the drawing itself; weapons point to the upper right, the grip at (16,48) */
function gearArt(b,r,one){
  const K=SKIN[r],c=RR[r].c,m='ga'+(++artId),o='#10121c',hi=r>=3,top=r>=4;
  const grad=`<defs><linearGradient id="${m}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${K.a}"/><stop offset=".48" stop-color="${K.b}"/><stop offset=".52" stop-color="${K.a}"/><stop offset="1" stop-color="${K.b}"/></linearGradient><linearGradient id="${m}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${K.b}"/><stop offset="1" stop-color="${K.a}"/></linearGradient></defs>`;
  const M=`url(#${m})`,V=`url(#${m}v)`,gem=(x,y,q=3)=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${c}" stroke="${o}" stroke-width=".8"/><circle cx="${x-q*.3}" cy="${y-q*.35}" r="${q*.3}" fill="#fff"/>`;
  const rot=(x,a=45)=>`<g transform="rotate(${a} 32 32)">${x}</g>`,S=`stroke="${o}" stroke-width="1.1" stroke-linejoin="round"`;
  const grip=(y,h)=>`<rect x="29.6" y="${y}" width="4.8" height="${h}" rx="1.6" fill="${K.t}" ${S}/>`+[...Array(Math.floor(h/3))].map((_,i)=>`<path d="M29.8 ${y+2+i*3}l4.4 1.4" stroke="#fff5" stroke-width=".9"/>`).join('');
  const dagger=`<path d="M28.6 34 Q26 16 33.5 5 Q37.6 18 35.4 34Z" fill="${M}" ${S}/>${hi?`<path d="M32 30V15" stroke="${c}" stroke-width="1.6"/>`:''}<path d="M24 34h16l-2.4 4.4h-11.2Z" fill="${K.g}" ${S}/>${grip(38.4,11)}${gem(32,51.6,2.8)}`;
  const vest=`M18 13 L26 8 Q32 15 38 8 L46 13 L54 25 L46 30 L46 55 Q32 60 18 55 L18 30 L10 25Z`;
  const A={
    sword:()=>rot(`${top?`<path d="M26 40 Q22 20 32 -3 Q42 20 38 40Z" fill="${c}" opacity=".35"/>`:''}<path d="M28.4 42 V7 L32 0 L35.6 7 V42Z" fill="${M}" ${S}/><path d="M32 6V40" stroke="${hi?c:'#0003'}" stroke-width="${hi?1.8:1}"/>${hi?[13,21,29].map(y=>`<path d="M30.4 ${y}l3.2 2.6-3.2 2.6" fill="none" stroke="#fff" stroke-width=".9"/>`).join(''):''}<path d="${r>=2?'M19 40 Q25 44 32 42 Q39 44 45 40 Q43 49 32 47 Q21 49 19 40Z':'M22 41.5h20v4.6h-20Z'}" fill="${K.g}" ${S}/>${gem(32,44.4,2.2)}${grip(47,10)}${gem(32,59.4,3)}`),
    hammer:()=>rot(`<rect x="29.8" y="18" width="4.4" height="43" rx="1.8" fill="${K.t}" ${S}/>${[34,42,50].map(y=>`<rect x="29" y="${y}" width="6" height="2" fill="${K.g}"/>`).join('')}<rect x="15" y="4" width="34" height="18" rx="3" fill="${V}" ${S}/><path d="M15 7l-5 2v8l5 2ZM49 7l5 2v8l-5 2Z" fill="${K.a}" ${S}/>${hi?`<path d="M27 4l5-8 5 8Z" fill="${K.g}" ${S}/>`:''}<rect x="20" y="4" width="3.4" height="18" fill="${K.g}"/><rect x="40.6" y="4" width="3.4" height="18" fill="${K.g}"/>${gem(32,13,4)}${gem(32,61,2.4)}`),
    twin:()=>one?rot(dagger):`<g transform="translate(3 3) scale(.92)">${rot(dagger,-40)}${rot(dagger,40)}</g>`,
    spear:()=>rot(`<rect x="30.4" y="12" width="3.2" height="52" rx="1.4" fill="${K.t}" ${S}/>${r>=2?`<path d="M32 18 Q20 14 19 4 Q27 10 32 9 Q37 10 45 4 Q44 14 32 18Z" fill="${K.g}" ${S}/>`:''}<path d="M32 -6 L38 7 L32 18 L26 7Z" fill="${M}" ${S}/><path d="M32 -2V15" stroke="${hi?c:'#0004'}" stroke-width="1.3"/><path d="M31 19q-6 5-4 13 M33 19q5 6 3 12" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="29.2" y="17" width="5.6" height="3.4" fill="${K.g}" ${S}/>`),
    leather:()=>`<path d="${vest}" fill="${['#8a5a33','#6f7a3c','#3f5f86','#5d3a78','#8c4a12'][r]}" ${S}/><path d="M18 30 L18 13 M46 30 V13" stroke="#0005" stroke-width="1.4"/><path d="M21 17 L43 48 M43 17 L21 48" stroke="#3a2412" stroke-width="4"/><path d="M21 17 L43 48 M43 17 L21 48" stroke="#ffffff55" stroke-width=".8" stroke-dasharray="2 2"/><rect x="18" y="45" width="28" height="5.4" fill="#3a2412" ${S}/><rect x="28" y="44" width="8" height="7.4" rx="1.4" fill="${K.g}" ${S}/>${gem(32,32,3.4)}`,
    plate:()=>`<path d="${vest}" fill="${V}" ${S}/><path d="M32 14V56 M20 34 Q32 41 44 34 M20 43 Q32 50 44 43" stroke="#0006" stroke-width="1.3" fill="none"/><path d="M8 25 Q8 11 21 11 L23 24 Q14 24 11 31Z M56 25 Q56 11 43 11 L41 24 Q50 24 53 31Z" fill="${M}" ${S}/>${r>=2?`<path d="M10 14 L5 7 L16 10Z M54 14 L59 7 L48 10Z" fill="${K.g}" ${S}/>`:''}<path d="M22 22 Q32 31 42 22" stroke="${K.g}" stroke-width="2.4" fill="none"/>${gem(32,28,4)}`,
    cloak:()=>`<path d="M32 4 Q18 6 18 20 Q11 40 7 60 Q14 55 20 60 Q26 54 32 60 Q38 54 44 60 Q50 55 57 60 Q53 40 46 20 Q46 6 32 4Z" fill="${['#5b6270','#3f7055','#2f5f9a','#5f2f86','#8a2418'][r]}" ${S}/><path d="M23 28 Q19 44 18 56 M41 28 Q45 44 46 56 M32 34V56" stroke="#0005" stroke-width="1.6" fill="none"/><path d="M32 8 Q22 10 22 21 Q27 29 32 29 Q37 29 42 21 Q42 10 32 8Z" fill="#0b0c14" stroke="${K.g}" stroke-width="1.8"/>${hi?`<path d="M7 60 Q14 55 20 60 Q26 54 32 60 Q38 54 44 60 Q50 55 57 60" stroke="${c}" stroke-width="2" fill="none"/>`:''}${gem(32,30,3.6)}`,
    ring:()=>`<ellipse cx="32" cy="41" rx="17" ry="18" fill="none" stroke="${o}" stroke-width="8.6"/><ellipse cx="32" cy="41" rx="17" ry="18" fill="none" stroke="${V}" stroke-width="6.4"/><path d="M19 33 Q24 24 32 24" stroke="#fffb" stroke-width="1.8" fill="none"/><path d="M22 25h20l-4 5h-12Z" fill="${K.g}" ${S}/><path d="M32 27 L20.5 15 Q18 6 26 6 Q30 6 32 10.5 Q34 6 38 6 Q46 6 43.5 15Z" fill="${r?c:'#e03131'}" ${S}/><path d="M25 9.5q-2 2-.6 5" stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round"/>`,
    boots:()=>{const one=`<path d="M22 8 H38 L37 36 Q50 38 53 49 V54 H21Z" fill="${['#7a5233','#4f7a4a','#3a6ea5','#6a3a94','#a8560c'][r]}" ${S}/><path d="M20 53h34v4.4h-34Z" fill="#2a1a10" ${S}/><path d="M22 8h16v6h-16Z" fill="${K.g}" ${S}/><path d="M37 37q-4 5-14 5" stroke="#0005" stroke-width="1.6" fill="none"/>`,wing=`<path d="M24 30 Q10 28 4 14 Q14 17 20 21 Q12 12 13 5 Q22 13 26 23Z" fill="#f8f9fa" ${S}/><path d="M23 28 Q14 24 9 18" stroke="${c}" stroke-width="1.2" fill="none"/>`;return `<g transform="translate(-5 -3) scale(.92)" opacity=".75">${one}</g><g transform="translate(6 3) scale(.92)">${one}${wing}</g>`},
    book:()=>`<g transform="rotate(-10 32 32)"><path d="M13 9h34q4 0 4 4v42H17q-4 0-4-4Z" fill="${['#5c4a3a','#2f6b4a','#2a5c94','#5b2a80','#8a2a12'][r]}" ${S}/><path d="M16 51q0-4 4-4h31v8H20q-4 0-4-4Z" fill="#f4ead2" ${S}/><path d="M20 50h30 M20 52.6h30" stroke="#0003" stroke-width=".8"/><path d="M19 9v37" stroke="#0005" stroke-width="2"/><path d="M13 9h8l-8 8Z M51 9h-8l8 8Z M51 46h-8l8-8Z" fill="${K.g}"/><circle cx="35" cy="28" r="10" fill="none" stroke="${K.g}" stroke-width="2"/><path d="M35 19.5l2.4 5.8 6.2.5-4.7 4 1.5 6.1-5.4-3.3-5.4 3.3 1.5-6.1-4.7-4 6.2-.5Z" fill="${c}" stroke="${o}" stroke-width=".7"/></g>`,
    charm:()=>`<path d="M12 4 Q14 24 32 28 Q50 24 52 4" fill="none" stroke="${o}" stroke-width="4"/><path d="M12 4 Q14 24 32 28 Q50 24 52 4" fill="none" stroke="${K.g}" stroke-width="2.2" stroke-dasharray="3 1.4"/>${r>=2?`<path d="M32 22l5 6 8 0 0 8 6 6-6 6 0 8-8 0-5 6-5-6-8 0 0-8-6-6 6-6 0-8 8 0Z" fill="${K.g}" ${S} transform="translate(0 -1)"/>`:''}<circle cx="32" cy="42" r="14" fill="${V}" ${S}/><path d="M20 42 Q32 30 44 42 Q32 54 20 42Z" fill="#f8f9fa" ${S}/><circle cx="32" cy="42" r="5.6" fill="${r?c:'#339af0'}" ${S}/><circle cx="32" cy="42" r="2.4" fill="#0b0c14"/><circle cx="30.4" cy="40" r="1.2" fill="#fff"/>`
  };
  return grad+A[b]();
}
const gearSvg=(it,px,cls='')=>`<svg class="stArt ${cls}" viewBox="-3 -3 70 70" width="${px}" height="${px}" role="img" aria-label="${GEAR[it.b].n}">${it.r>=2?`<circle cx="32" cy="32" r="${it.r>=4?31:27}" fill="${RR[it.r].c}" opacity=".16"/>`:''}${gearArt(it.b,it.r)}${it.r>=4?[[8,14],[54,20],[48,54]].map(([x,y],i)=>`<path d="M${x} ${y-4}l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="#fff"><animate attributeName="opacity" values="0;1;0" dur="1.8s" begin="${i*.6}s" repeatCount="indefinite"/></path>`).join(''):''}</svg>`;
/* ---------- relics from other worlds: every one has its own drawing too (64×64, weapons point to the upper right) ---------- */
const RELIC=(()=>{
  const o='stroke="#10121c" stroke-width="1.3" stroke-linejoin="round"',P=(d,f,e=o)=>`<path d="${d}" fill="${f}" ${e}/>`,L=(d,c,w=1.6)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,O=(x,y,r,f,e=o)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`,
    E=(x,y,a,b,f,e=o)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`,R=x=>`<g transform="rotate(45 32 32)">${x}</g>`,glow=(x,y,r,c)=>O(x,y,r,c,'opacity=".28"'),shine=(x,y)=>L(`M${x-2} ${y+2}q0-3 3-4`,'#fff',1.8),
    pole=(c,y=14,h=48)=>`<rect x="30" y="${y}" width="4" height="${h}" rx="1.6" fill="${c}" ${o}/>`,hilt=(g,t,j)=>P('M20 42Q32 38 44 42L42 46Q32 43 22 46Z',g)+`<rect x="29.6" y="45" width="4.8" height="13" rx="1.6" fill="${t}" ${o}/>`+O(32,60,3,j),
    bolt=(x,y,k,c)=>P(`M${x} ${y}l${6*k} 0l${-3*k} ${6*k}l${5*k} 0l${-10*k} ${12*k}l${3*k} ${-9*k}l${-5*k} 0Z`,c),star=(x,y,r,f)=>P(Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;return `${i?'L':'M'}${(x+q*Math.cos(a)).toFixed(1)} ${(y+q*Math.sin(a)).toFixed(1)}`}).join('')+'Z',f);
  return {
    'คทาไฟ':R(pole('#5c3a21',20)+glow(32,10,15,'#ff6b00')+P('M24 22Q20 12 28 8Q26 2 33-5Q35 3 40 7Q46 14 40 22Z','#ff6b00')+P('M28 21Q26 14 32 9Q38 14 36 21Z','#ffd43b')+P('M25 21h14l-2 5h-10Z','#c9a227')),
    'คทาน้ำแข็ง':R(pole('#74c0fc',20)+glow(32,8,15,'#a5d8ff')+P('M32-6L38 6L32 20L26 6Z','#d0ebff')+P('M22 2L27 10L26 20L20 12ZM42 2L37 10L38 20L44 12Z','#74c0fc')+L('M32-4V18','#fff',1.4)+P('M24 20h16l-3 5h-10Z','#e9ecef')),
    'ธนูเอลฟ์':L('M12 10L54 52','#e9ecef',1.2)+L('M12 10Q50 14 54 52','#10121c',6.4)+L('M12 10Q50 14 54 52','#69db7c',4)+P('M10 8q-5 6 3 8q3-4 1-8ZM56 54q-6 5-8-3q4-3 8-1Z','#2f9e44')+P('M34 16q8-4 10 3q-6 4-10-3ZM48 30q8-1 6 7q-7-1-6-7Z','#b2f2bb')+L('M20 46L46 20','#8a5a33',2.4)+P('M50 16l-3 9-6-6Z','#e9ecef')+L('M20 46l-6 1M20 46l-1 6','#69db7c',2.2),
    'ขวานคนแคระ':R(pole('#6b4024',4,56)+P('M34 6Q50 0 54 14Q50 30 34 24Z','#adb5bd')+P('M30 6Q14 0 10 14Q14 30 30 24Z','#adb5bd')+L('M52 7Q55 15 50 24M12 7Q9 15 14 24','#fff',1.8)+P('M27 4h10v22h-10Z','#c9a227')+L('M29 10l6 5-6 5','#7a4a12',1.6)+`<rect x="28.6" y="44" width="6.8" height="8" fill="#a8483a"/>`),
    'ดาบกลืนวิญญาณ':R(glow(32,20,17,'#9c36b5')+P('M27 41Q21 30 27 22Q22 12 32-4Q41 10 36 20Q42 30 37 41Z','#3b0a45')+L('M32 1Q28 12 33 20Q28 30 32 39','#da77f2',2)+O(32,24,3.4,'#ffd43b')+`<path d="M32 21.4v5.2" stroke="#10121c" stroke-width="1.6"/>`+hilt('#5f3dc4','#1a0b24','#e03131')),
    'หอกสายฟ้า':R(glow(32,6,15,'#ffe066')+pole('#495057',16)+P('M34-8L24 8h7l-5 13L41 4h-7l5-12Z','#ffe066')+L('M22 26q-6 4-2 9M42 26q6 4 2 9','#fff3bf',1.8)+`<rect x="28.6" y="18" width="6.8" height="4" fill="#ffd43b" ${o}/>`),
    'ดาบศักดิ์สิทธิ์':R(glow(32,18,20,'#ffe066')+P('M27.6 41V6L32-4L36.4 6V41Z','#fff9db')+L('M32 1V39','#ffd43b',2)+L('M18 6l5 4M46 6l-5 4M16 22h6M48 22h-6','#ffe066',2)+P('M16 38Q24 42 32 39Q40 42 48 38Q45 48 32 45Q19 48 16 38Z','#ffd43b')+`<rect x="29.6" y="46" width="4.8" height="12" rx="1.6" fill="#f8f9fa" ${o}/>`+O(32,60,3,'#4dabf7')+O(32,42.5,2.6,'#4dabf7')),
    'เคียวยมทูต':L('M16 60L42 12','#10121c',6.4)+L('M16 60L42 12','#5c4a3a',3.8)+P('M44 14Q24-2 4 20Q22 12 40 20Z','#ced4da')+L('M8 17Q24 4 42 15','#fff',1.6)+O(43,13,5.4,'#e9ecef')+`<circle cx="41.4" cy="12.6" r="1.4"/><circle cx="45" cy="12.6" r="1.4"/>`+L('M41 16.4h4','#10121c',1.2)+P('M22 44l8 5-3 8-4-4-5 3Z','#343a40'),
    'ค้อนเทพสายฟ้า':R(pole('#6b4024',20,38)+[30,37,44].map(y=>L(`M30 ${y}l4 2`,'#c9a227',1.4)).join('')+P('M14 2h36l4 5v10l-4 5H14l-4-5V7Z','#adb5bd')+P('M14 2h6v20h-6l-4-5V7ZM50 2h-6v20h6l4-5V7Z','#748ffc')+bolt(30,3,1,'#ffe066')+L('M4 2l4 5M60 2l-4 5M6 26l4-4','#74c0fc',1.8)+O(32,60,3,'#c9a227')),
    'ดาบฟันมังกร':R(P('M24 41Q18 18 40-4Q44 20 40 41Z','#f1e3c0')+P('M24 41Q20 26 26 14l3 6 2-9 3 8Q32 30 33 41Z','#c92a2a')+L('M39 0Q42 20 38 38','#fff',1.6)+P('M18 39q14 5 28 0l4 6q-18 5-36 0Z','#7a1f1f')+P('M18 39l-6-6 1 9ZM46 39l6-6-1 9Z','#f1e3c0')+`<rect x="29.6" y="46" width="4.8" height="12" fill="#3a2412" ${o}/>`+O(32,60,3,'#ffd43b')),
    'สว่านเทพเจ้าใต้พิภพ':R(P('M32-8L46 28H18Z','#fcc419')+L('M29 1l7 3M26 9l12 5M23 17l18 7M20.5 25l12 4','#a86a00',2.4)+P('M16 27h32l-3 8H19Z','#868e96')+O(32,31,3,'#cc5de8')+`<rect x="28" y="35" width="8" height="20" fill="#495057" ${o}/>`+P('M22 44h20v5H22Z','#adb5bd')+P('M26 55h12l-2 6h-8Z','#fcc419')),
    'ดาบสร้างโลก':R(glow(32,16,24,'#b197fc')+P('M26 41Q30 20 32-8Q34 20 38 41Z','#f3f0ff')+P('M29.6 40Q31 22 32 4Q33 22 34.4 40Z','#7048e8',''))+[[12,12],[24,6],[52,30],[58,42],[10,28],[38,56]].map(([x,y],i)=>star(x,y,3,i%2?'#fff':'#ffd43b')).join('')+R(L('M20 20Q32 12 44 20Q32 28 20 20','#ffe066',1.6)+O(32,20,4,'#4dabf7')+P('M30 18q3 0 4 3-3 2-4-3Z','#51cf66','')+hilt('#ffd43b','#5f3dc4','#fff')),
    'ยาฟื้นพลัง':P('M26 8h12v14Q54 28 54 42Q54 58 32 58Q10 58 10 42Q10 28 26 22Z','#e7f5ff','fill-opacity=".45" '+o)+P('M13 38Q22 33 32 38T51 38Q55 55 32 55Q9 55 13 38Z','#ff6b81')+O(24,47,2.4,'#ffc9d2','')+O(36,44,1.8,'#ffc9d2','')+O(41,49,2.6,'#ffc9d2','')+P('M25 3h14v8H25Z','#a0673a')+L('M18 34q2-6 8-8','#fff',2.4)+P('M30 41h4v4h4v4h-4v4h-4v-4h-4v-4h4Z','#fff'),
    'รองเท้าติดปีก':P('M24 12h15v20Q54 35 55 48H22Z','#f59f00')+P('M20 48h37v5H20Z','#fff3bf')+P('M24 12h15v6H24Z','#fff')+L('M37 32q-4 4-12 4','#a85d00',2)+P('M26 34Q10 34 2 16Q12 20 18 20Q10 12 12 4Q24 10 30 26Z','#f8f9fa')+L('M26 32Q14 28 8 21M27 28Q20 20 16 11','#a5d8ff',1.6),
    'เข็มขัดพลังช้าง':P('M4 26Q32 38 60 26V40Q32 54 4 40Z','#7a5233')+L('M6 29Q32 41 58 29M6 38Q32 51 58 38','#c9a227',1.8)+E(32,37,15,14,'#ffd43b')+E(22,34,5,7,'#adb5bd')+E(42,34,5,7,'#adb5bd')+P('M25 30Q32 24 39 30Q40 38 35 41Q35 48 39 48Q36 53 31 49Q29 46 29 41Q24 38 25 30Z','#ced4da')+`<circle cx="29" cy="34" r="1.3"/><circle cx="35.6" cy="34" r="1.3"/>`+L('M27 41l-2 5M37 41l2 5','#fff',2),
    'แว่นเห็นจุดอ่อน':L('M4 26L12 28M60 26L52 28M28 32q4-4 8 0','#10121c',4)+O(20,34,12,'#343a40')+O(44,34,12,'#343a40')+O(20,34,8.6,'#63e6be')+O(44,34,8.6,'#ff6b6b')+L('M44 23v22M33 34h22','#fff',1.4)+`<circle cx="44" cy="34" r="4.4" fill="none" stroke="#fff" stroke-width="1.4"/>`+L('M14 32q1-4 5-5','#fff',2)+L('M15 39l10-9','#fff8',1.6),
    'ผ้าคลุมล่องหน':`<g opacity=".8">`+P('M32 4Q16 6 17 21Q10 42 6 59Q14 54 20 59Q26 53 32 59Q38 53 44 59Q50 54 58 59Q54 42 47 21Q48 6 32 4Z','#a5d8ff','fill-opacity=".5" '+o)+P('M32 9Q22 10 23 21Q27 29 32 29Q37 29 41 21Q42 10 32 9Z','#0b0c14')+`</g>`+L('M22 32Q18 46 17 54M42 32Q46 46 47 54M32 35V54','#e7f5ff',1.8)+star(14,16,4,'#fff')+star(52,14,3,'#fff')+star(50,46,3.4,'#fff')+star(27,45,2.6,'#fff'),
    'แหวนดูดเลือด':E(32,42,17,17,'none','stroke="#10121c" stroke-width="9"')+E(32,42,17,17,'none','stroke="#495057" stroke-width="6"')+L('M18 36Q22 26 31 25','#adb5bd',1.8)+P('M20 24L14 12L26 17L32 6L38 17L50 12L44 24Q32 32 20 24Z','#343a40')+P('M32 11Q41 20 32 27Q23 20 32 11Z','#e03131')+shine(31,18)+P('M27 28l2 6 2-6ZM33 28l2 6 2-6Z','#fff'),
    'กระจกสะท้อนกรรม':`<rect x="28.6" y="42" width="6.8" height="20" rx="2" fill="#c9a227" ${o}/>`+E(32,25,19,22,'#c9a227')+E(32,25,14.6,17.6,'#d0ebff')+L('M23 30L34 12M29 36L42 17','#fff',3)+P('M22 38Q32 26 42 38Q38 42 32 42.6Q26 42 22 38Z','#4c3575','opacity=".55"')+[[32,3],[13,25],[51,25]].map(([x,y])=>O(x,y,3,'#cc5de8')).join(''),
    'เครื่องรางนำโชค':L('M22 14Q32-4 42 14','#e03131',2.6)+P('M14 14h36v40Q32 64 14 54Z','#e03131')+P('M14 14h36v8H14Z','#ffd43b')+`<g transform="translate(32 40)">`+[0,90,180,270].map(a=>`<g transform="rotate(${a})">${P('M0-1Q-10-6-6-12Q-2-15 0-10Q2-15 6-12Q10-6 0-1Z','#51cf66')}</g>`).join('')+`</g>`+L('M33 42q1 8 6 10','#2b8a3e',2.2)+O(32,14,3,'#fff3bf'),
    'หินเสริมพลัง':glow(32,34,26,'#ff922b')+P('M32 6L50 20L54 42L38 58L18 54L10 32L18 14Z','#f76707')+P('M32 6L36 28L18 14ZM36 28L54 42L38 58Z','#ffa94d')+P('M32 6L50 20L36 28Z','#ffe066')+P('M10 32L36 28L38 58L18 54Z','#d9480f')+L('M24 20L32 14M40 48L46 42','#fff',2),
    'ลูกแก้วพยากรณ์':P('M14 50h36l5 9H9Z','#7a4a21')+P('M18 46h28l4 6H14Z','#c9a227')+glow(32,27,25,'#cc5de8')+O(32,27,20,'#5f3dc4')+P('M16 30Q24 20 32 28T48 25Q50 42 32 43Q18 42 16 30Z','#9775fa','')+P('M20 27Q32 15 44 27Q32 39 20 27Z','#f3f0ff')+O(32,27,5,'#339af0')+O(32,27,2,'#10121c','')+L('M19 18q3-5 8-7','#fff',2.6),
    'ขนนกฟีนิกซ์':glow(34,28,24,'#ff6b00')+P('M10 60Q14 34 30 18Q42 6 56 4Q56 20 48 32Q36 48 18 50Z','#ff6b00')+P('M16 52Q22 34 34 22Q44 12 54 6Q50 24 40 34Q30 44 16 52Z','#ffd43b')+L('M10 60Q22 36 52 8','#c92a2a',2.2)+L('M24 40l-3-10M31 32l-1-10M30 40l12-1M37 32l12-3','#c92a2a',1.5)+P('M12 26q-4-5 1-10q0 4 3 5q1 4-4 5ZM50 50q-4-5 1-10q0 4 3 5q1 4-4 5Z','#ffa94d'),
    'หน้ากากปีศาจ':P('M16 22Q6 14 8 2Q18 6 24 16ZM48 22Q58 14 56 2Q46 6 40 16Z','#f1e3c0')+P('M12 22Q32 8 52 22Q56 44 42 56Q32 62 22 56Q8 44 12 22Z','#c92a2a')+P('M16 28L29 33Q26 40 18 36ZM48 28L35 33Q38 40 46 36Z','#ffe066')+`<circle cx="24" cy="34" r="1.8"/><circle cx="40" cy="34" r="1.8"/>`+L('M14 23L29 29M50 23L35 29','#5c0f0f',3)+P('M29 38h6l3 5H26Z','#a51d1d')+P('M18 46Q32 42 46 46Q42 55 32 55Q22 55 18 46Z','#2b0a0a')+P('M21 46l3 8 3-9ZM43 46l-3 8-3-9Z','#fff')+O(32,20,3,'#ffd43b'),
    'ไข่มังกร':P('M8 50Q32 40 56 50Q52 62 32 62Q12 62 8 50Z','#8a5a33')+L('M12 54l12-5M22 59l14-9M36 59l14-7','#d9a066',2)+P('M32 4Q52 18 50 38Q48 54 32 54Q16 54 14 38Q12 18 32 4Z','#2f9e44')+[[32,17],[23,27],[41,27],[32,37],[22,43],[42,43]].map(([x,y])=>P(`M${x-6} ${y-3}Q${x} ${y-7} ${x+6} ${y-3}Q${x+4} ${y+5} ${x} ${y+6}Q${x-4} ${y+5} ${x-6} ${y-3}Z`,'#69db7c')).join('')+L('M36 6l-4 8 6 4-3 7','#ffd43b',2)+shine(21,18),
    'มงกุฎราชันย์':glow(32,34,26,'#ffd43b')+P('M8 50L4 18L19 32L32 8L45 32L60 18L56 50Z','#ffd43b')+P('M8 44h48v10H8Z','#e8a200')+P('M12 46Q32 36 52 46','none')+[[4,17,'#4dabf7'],[32,8,'#e03131'],[60,17,'#4dabf7']].map(([x,y,c])=>O(x,y,3.4,c)).join('')+O(32,49,3.6,'#e03131')+O(18,49,2.6,'#51cf66')+O(46,49,2.6,'#51cf66')+L('M11 26l3 14M32 16l-6 16','#fff8c5',2),
    'นาฬิกาย้อนเวลา':L('M32 10V4','#c9a227',5)+L('M26 4h12','#10121c',3)+O(32,35,24,'#c9a227')+O(32,35,19,'#1b1640')+[0,30,60,90,120,150,180,210,240,270,300,330].map(a=>`<path d="M32 18.5v${a%90?2.6:5}" stroke="#d0bfff" stroke-width="1.8" transform="rotate(${a} 32 35)"/>`).join('')+L('M32 35L24 26M32 35L33 22','#ffe066',2.4)+O(32,35,2.4,'#ffe066')+L('M43 42A13 13 0 1 1 44 31','#63e6be',2.2)+P('M40 47l1-9 6 5Z','#63e6be'),
    'หัวใจแห่งดวงดาว':glow(32,32,29,'#4dabf7')+star(32,32,28,'#a5d8ff')+P('M32 50L16 33Q12 22 22 20Q29 20 32 27Q35 20 42 20Q52 22 48 33Z','#4263eb')+P('M32 44L22 33Q20 27 25 26Q30 27 32 32Q34 27 39 26Q44 27 42 33Z','#91a7ff')+shine(23,28)+[[10,12],[54,12],[12,54],[53,54]].map(([x,y])=>star(x,y,3.4,'#fff3bf')).join('')};
})();
/* its name → the picture on a violet plate ('' for anything that isn't a relic) */
const relSvg=(n,px)=>RELIC[n]?`<span class="stModel" style="--rc:#b197fc;width:${px+10}px;height:${px+10}px"><svg class="stArt" viewBox="-3 -8 70 74" width="${px}" height="${px}" role="img" aria-label="${n}">${RELIC[n]}</svg></span>`:'';
const model=(it,px)=>`<span class="stModel" style="--rc:${RR[it.r].c};width:${px+10}px;height:${px+10}px">${gearSvg(it,px)}</span>`;

/* ---------- food: energy for training and odd jobs ---------- */
const FOOD={
  rice:{n:'ข้าวปั้น',en:20,p:30,s:`<path d="M32 8 Q38 8 54 42 Q58 54 46 54 H18 Q6 54 10 42 Q26 8 32 8Z" fill="#fbfbf6" stroke="#10121c"/><path d="M22 36h20v18h-20Z" fill="#1f3d2b"/><g fill="#d9d9cf"><circle cx="30" cy="20" r="1.3"/><circle cx="37" cy="27" r="1.3"/><circle cx="25" cy="30" r="1.3"/><circle cx="17" cy="44" r="1.3"/><circle cx="48" cy="45" r="1.3"/></g>`},
  ramen:{n:'ราเมนร้อนๆ',en:45,p:60,s:`<path d="M22 14q-4-5 0-10 M32 14q-4-5 0-10 M42 14q-4-5 0-10" stroke="#ced4da" stroke-width="2" fill="none"/><ellipse cx="32" cy="27" rx="27" ry="9" fill="#c92a2a" stroke="#10121c"/><ellipse cx="32" cy="27" rx="23" ry="6.6" fill="#e8a33d"/><path d="M13 27q6-5 12 0t12 0 12 0" stroke="#ffe8a3" stroke-width="2.4" fill="none"/><ellipse cx="24" cy="25" rx="6" ry="3.6" fill="#fff"/><circle cx="24" cy="25" r="2" fill="#ff922b"/><path d="M36 20h12v7h-12Z" fill="#1f3d2b"/><path d="M5 28 Q8 56 32 58 Q56 56 59 28 Q48 37 32 37 Q16 37 5 28Z" fill="#c92a2a" stroke="#10121c"/><path d="M9 42 Q32 53 55 42" stroke="#ffd43b" stroke-width="2" fill="none"/>`},
  steak:{n:'สเต๊กชิ้นโต',en:100,p:120,s:`<ellipse cx="32" cy="42" rx="29" ry="15" fill="#343a40" stroke="#10121c"/><ellipse cx="32" cy="39" rx="25" ry="11.5" fill="#495057"/><path d="M12 32 Q14 18 32 18 Q54 18 52 34 Q50 45 36 42 Q28 40 22 43 Q12 44 12 32Z" fill="#8a3b1e" stroke="#10121c"/><path d="M16 31 Q18 22 32 22 Q48 22 48 33 Q46 40 36 38 Q28 36 22 39 Q16 39 16 31Z" fill="#b5532b"/><path d="M22 27l8 9 M30 24l9 11 M39 25l5 7" stroke="#5c2410" stroke-width="2.4"/><rect x="29" y="22" width="8" height="6" rx="1.4" fill="#ffe066" transform="rotate(12 33 25)"/><circle cx="50" cy="44" r="3.4" fill="#51cf66"/><circle cx="45" cy="47" r="3" fill="#ff922b"/>`}
};
const foodSvg=(k,px)=>`<svg class="stArt" viewBox="0 0 64 64" width="${px}" height="${px}" role="img" aria-label="${FOOD[k].n}">${FOOD[k].s}</svg>`;
const EN_FIGHT=20,energy=c=>{if(c.en==null) c.en=enMax(c);return c.en};
/* 🕐 the day's clock: it starts at 06:00 and every point of energy spent moves it on 10 minutes; sleeping starts the next morning */
const spend=(c,n)=>{c.en=Math.max(0,c.en-n);c.used=(c.used||0)+n};
const clockM=c=>360+(c.used||0)*10,hhmm=m=>`${String(Math.floor(m/60)%24).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
const dayPart=m=>m<720?'🌅 ช่วงเช้า':m<1020?'☀️ ช่วงบ่าย':m<1200?'🌇 ช่วงเย็น':m<1440?'🌙 กลางคืน':'🌌 ดึกมากแล้ว ควรนอน';
const enMax=c=>Math.max(EN_MAX,Math.round(60+10*lvOf(c).lv.sta))+10*D.base.rm;   /* more stamina, a bigger day: 100 up to สตามิน่า 'เฉลี่ย', then +10 for each step */   /* energy is the day's budget: it only comes back by sleeping or eating */
/* missing the bar costs a rest: longer the stronger you are, shorter with good stamina */
const trainCd=c=>{const l=lvOf(c).lv;return Math.round(clamp(60*(1+.12*(l.str+l.spd+l.dur)/3)*(1-.07*l.sta),10,300)*(1-.15*D.base.tr))*1000};
const sweep=n=>Math.max(170,1150*Math.pow(.88,n));   /* ms for one pass of the marker after n good reps in a row: it keeps speeding up for ~15 reps */
const eat=(c,k)=>{const f=FOOD[k];if(energy(c)>=enMax(c)) return toast('อิ่มแล้ว! พลังงานเต็ม',2000);if(c.gold<f.p) return toast('🪙 ทองไม่พอ',2000);c.gold-=f.p;c.en=Math.min(enMax(c),c.en+f.en);c.ate=(c.ate||0)+1;save();SFX.sparkle();toast(`อร่อย! พลังงาน +${f.en}`,1800);act(c,tab)||hub()};

/* ---------- chapters: enemies come from the game's own rounds, with fixed stats ---------- */
const G='🎡|ฟอร์ทูน่า';   /* the wheel's spirit, the guide */
const CH=[
  {n:'สิ่งที่ไม่ควรมีอยู่',d:'เธอคือความผิดพลาดของวงล้อ ทุกจักรวาลส่งคนมาลบเธอ เอาตัวรอดจากคลื่นผู้ตามล่าชุดแรกให้ได้',st:[
    {en:'โจรมีดพับ',n:'เสียงจากตรอกหลังตลาด',t:[[G,'ตื่นสิ! ไม่มีเวลาแล้ว... ฉันคือฟอร์ทูน่า วิญญาณของวงล้อแห่งโชคชะตา'],[G,'ฟังนะ เธอไม่ควรมีตัวตนอยู่ วงล้อหมุนผิดพลาดไปครั้งเดียว แล้วเธอก็เกิดขึ้นมาจากเศษของหลายจักรวาลปนกัน'],[G,'ทุกจักรวาลเชื่อว่าต้องลบเธอทิ้ง ไม่งั้นโลกของพวกเขาจะพัง พวกเขาส่งคนมาตามล่าเธอแล้ว'],[G,'ปกปิดตัวตนไว้ แข็งแกร่งขึ้นให้เร็วที่สุด และถ้าใครเจอเธอ... อย่าปล่อยให้เขากลับไปบอกใคร'],['🔪|โจรมีดพับ','ใบประกาศบอกว่าใครลบแกได้จะรวยไปทั้งชาติ... ฉันไม่เคยรวยเลยสักวัน ขอโทษที!']]},
    {en:'หมอผีเก๊',n:'รับปราบทุกอย่าง',t:[['📿|หมอผีเก๊','มีคนจ้างข้ามาไล่ "สิ่งผิดปกติ" ก็เธอนั่นแหละ ยันต์นี่ของแท้นะ ถ่ายเอกสารมาจากของแท้เลย']]},
    {en:'นักปั่นไม่ยอมล้ม',n:'พัสดุที่ชื่อว่าความยุติธรรม',t:[['🚲|นักปั่นไม่ยอมล้ม','ถ้าโลกพัง พัสดุของทุกคนก็ส่งไม่ถึง... ฉันยอมไม่ได้ ต่อให้ล้มกี่ครั้งก็ตาม!'],[G,'ระวังนะ คนนี้ล้มแล้วลุกได้เรื่อยๆ']]},
    {en:'แชมป์มวยเวทีวัด',n:'แชมป์ขวัญใจมหาชน',t:[['🥊|แชมป์มวยเวทีวัด','ฮ่าๆๆ! พอฉันน็อกแกได้ ป้ายหน้างานวัดปีหน้าจะเขียนว่า "ผู้กอบกู้จักรวาล"! ...อย่าต่อยหน้านะ']]},
    {en:'นักธนูฝึกหัด',n:'ลูกศรที่สั่นนิดๆ',t:[['🏹|นักธนูฝึกหัด','อาจารย์บอกว่าถ้ายิงโดนเธอ หนูจะได้จบหลักสูตร ช่วยยืนนิ่งๆ แป๊บเดียวได้ไหมคะ?'],[G,'ก่อนเจอบอส อย่าลืมไปฝึก และใส่ของที่เก็บมาได้ด้วยนะ']]},
    {en:'นักล่าสมบัติ',n:'แผนที่ที่ชี้มาหาเธอ',boss:1,t:[['🗺️|นักล่าสมบัติ','ฉันตามกากบาทบนแผนที่ใบนี้มาสิบปี... ที่แท้มันไม่ใช่หีบทอง แต่เป็นเธอ อย่าถือโทษกันเลยนะ นี่คือสมบัติชิ้นสุดท้ายของฉัน']],w:[[G,'รอดมาได้... แต่แผนที่ใบนั้นยังเรืองแสงอยู่ ใครที่ถือใบคู่ของมันก็รู้แล้วว่าเธออยู่ที่ไหน'],[G,'หนีไปเมืองใต้เงากันเถอะ ที่นั่นทุกคนมีความลับ คงไม่มีใครถามว่าเธอเป็นใคร']]}]},
  {n:'เมืองใต้เงา',d:'ที่ซ่อนของคนไร้ชื่อ แต่ค่าหัวของเธอสูงจนแม้แต่คนในเงามืดก็อยากได้',st:[
    {en:'ทหารรับจ้าง',n:'จ่ายสดเท่านั้น',t:[['🪖|ทหารรับจ้าง','คำสั่งบอกให้กำจัด "ข้อผิดพลาด" ฉันนึกว่าจะหน้าตาน่าเกลียดกว่านี้ซะอีก เสียดายนะ แต่เขาจ่ายสด'],[G,'ศัตรูแถวนี้แรงกว่าเดิมมาก เธอมีชีวิตเดียวนะ ดูค่าพลังเขาให้ดี ถ้ายังไม่พร้อมก็กลับไปฝึกก่อน']]},
    {en:'แม่มดกาแฟเที่ยงคืน',n:'ร้านกาแฟยามเที่ยงคืน',t:[['☕|แม่มดกาแฟเที่ยงคืน','ฉันรู้ว่าการต้องซ่อนตัวมันเป็นยังไง... แต่ถ้าเธออยู่ที่นี่ พวกเขาจะตามมาเจอลูกค้าของฉันด้วย ดื่มแก้วนี้ แล้วหลับไปเถอะ']]},
    {en:'เด็กเลี้ยงมอนส์เตอร์',n:'เพื่อนตัวใหญ่ของเด็กตัวเล็ก',t:[['🐉|เด็กเลี้ยงมอนส์เตอร์','ตั้งแต่เธอโผล่มา เพื่อนๆ ของหนูก็ฝันร้ายกันทุกคืนเลย... หนูต้องทำให้มันหยุด! ออกไปเลยลูก!']]},
    {en:'นักวิ่งดัดแปลง',n:'ขาที่ยังผ่อนไม่หมด',t:[['💾|นักวิ่งดัดแปลง','ค่าหัวเธอพอปิดหนี้ค่าขาคู่นี้ได้เลยรู้ไหม โทษทีนะ ไม่ใช่เรื่องส่วนตัว']]},
    {en:'ลูกสาวช่างทุบตึก',n:'หมัดเดียวเปลี่ยนชีวิต',t:[['👷|ลูกสาวช่างทุบตึก','เธอดูไม่เหมือนคนเลวเลย... แต่พ่อบอกว่าบ้านทุกหลังจะพังถ้าเธอยังอยู่ งั้นขอทุบเบาๆ นะ เริ่มจากกำแพงข้างหลังเธอก่อน!'],[G,'ข้างหน้าคือนักล่าที่ไม่เคยแพ้ใคร เตรียมตัวให้พร้อมที่สุดเลยนะ']]},
    {en:'นักล่าไร้พ่าย',n:'ชื่อสุดท้ายในรายการ',boss:1,t:[['🎯|นักล่าไร้พ่าย','...ฉันไม่เคยปล่อยเป้าหมายให้รอด เธอก็เป็นแค่ชื่ออีกชื่อหนึ่งในรายการ']],w:[[G,'เหลือเชื่อ! ไม่เคยมีใครรอดจากเขามาก่อนเลยนะ!'],[G,'แต่ข่าวจะไปถึงจักรวาลที่น่ากลัวกว่านี้... คราวหน้าคนที่มาอาจไม่ใช่มนุษย์แล้ว'],[G,'(จบเนื้อเรื่องตอนนี้ — บทที่ 3 ถึง 7 กำลังจะมา)']]}]}
];
const stageKey=(c,s)=>c+'-'+s,stIdx=(c,s)=>c*6+s;
/* heroes with more potential meet tougher foes (+ขั้น to their strength / speed / durability), so a lucky spin is still a game. It depends on the grade only.
   The hunter on the way is also raised to your level by hunt() */
const TOUGH={F:0,D:1,C:2,B:3,A:4,S:6,'S+':8,SSS:11},CH_UP=[0,1],TOUGH2={F:-1,D:0,C:1,B:2,A:3,S:4,'S+':5,SSS:6},toughOf=(h,c)=>(h.full?TOUGH2:TOUGH)[h.grade]+CH_UP[c];
const foeOf=(c,s,h,plus)=>{const S=CH[c].st[s],e=ENEMIES[c].filter(e=>e.sn===S.en).pop(),up=(toughOf(h||C(),c)-(c+s?0:1))*.5+(plus||0);return harder({...e,fx:S.boss?{...e.fx,hpMul:(e.fx.hpMul||1)*1.25}:e.fx},up)};
/* ⚠️ the next stage doesn't wait for you: its fighter is on the way and arrives after a countdown.
   A day ends when you sleep (🌙), which fills the energy up again */
const dayOf=c=>c.day,TH={solo:['มาคนเดียว',3],pack:['มาพร้อมพรรคพวก',5],strong:['เหนือกว่าคุณมาก',9]};
const daysLeft=t=>Math.max(0,t.at-C().day);
function threat(c){
  let n=null;CH.forEach((x,i)=>x.st.forEach((_,s)=>{if(!n&&!c.st[stageKey(i,s)]) n=[i,s]}));if(!n) return c.th=null;
  const k=stageKey(...n),S=CH[n[0]].st[n[1]];if(c.th&&c.th.k===k){if(!c.th.g){c.th.g=1;c.th.cp=Math.min(c.th.cp||1e9,Math.round(heroCp(c)*.9))}return c.th}   /* announced before v1.7 (gear was worth more then): a bit easier, the days to get ready are partly gone */
  const v=S.boss||!(n[0]+n[1])?'solo':pickOf(['solo','solo','pack','strong']),al=v==='pack'?ENEMIES[n[0]].filter(e=>e.sn!==S.en).sort(()=>Math.random()-.5).slice(0,2).map(e=>e.sn):[];
  c.th={k,v,al,at:c.day+TH[v][1],cp:heroCp(c),g:1};save();toast(`⚠️ มีผู้ตามล่ากำลังมา (${TH[v][0]}) — อีก ${TH[v][1]} วัน`,4000);return c.th;
}
/* the fighter of a stage; the one on the way may bring friends (one team, HP shared) or be far above you */
/* 🪝 up to TRAP_MAX traps around the hideout, for the one who is coming: each takes TRAP_HP of their HP and one ขั้น of their speed before the fight. They don't help when you go out and ambush them (amb) */
const TRAP_MAX=2,TRAP_HP=.15,TRAP_EN=20,TRAP_G=50,AMB_UP=.1,traps=c=>c.th&&c.th.tr||0;
/* the hunter on the way was sent for you: at least this many times the พลังรบ you had on the day they were announced (th.cp). Whatever you gain after that is your edge.
   Tuned by simulated fights: a hero who trains every day usually wins, one who doesn't is in real danger */
const HUNT={first:.95,solo:1.03,pack:1.04,strong:1.24,boss:1.04};
function hunt(c,i,s,e){
  const t=c.th;if(!t||t.k!==stageKey(i,s)||!t.cp) return e;
  const d=(t.cp*HUNT[i+s===0?'first':CH[i].st[s].boss?'boss':t.v]-foeCp(e))/66;   /* one level of the three fighting stats + half a level of the other two = 66 พลังรบ */
  return d>0?{...rollEnemy({...e,s:e.s.map((v,j)=>clamp(v+(j<3?d:d/2),0,13))}),hard:e.hard}:e;
}
function thFoe(c,i,s,amb){
  const e=hunt(c,i,s,thFoe0(c,i,s)),n=!amb&&c.th&&c.th.k===stageKey(i,s)?traps(c):0;
  return n?{...e,base:{...e.base,spd:Math.max(0,e.base.spd-stepOf('spd')*n)},fx:{...e.fx,hpMul:(e.fx.hpMul||1)*(1-TRAP_HP*n)},ad:`${e.ad} • 🪝 โดนกับดัก ${n} จุด: ${trapFx(n)}`}:e;
}
const trapFx=n=>`HP −${Math.round(TRAP_HP*n*100)}% • ความเร็ว −${n} ขั้น`;
const trapBtn=c=>{const n=traps(c);return `<button class="btn sm" data-trap ${n>=TRAP_MAX||c.en<TRAP_EN||c.gold<TRAP_G?'disabled':''}>🪝 วางกับดัก ${n}/${TRAP_MAX}${n<TRAP_MAX?`<br>⚡ ${TRAP_EN} • 🪙 ${TRAP_G}`:'<br>ครบแล้ว'}</button>`};
const wireTrap=c=>on('[data-trap]',()=>{if(!c.th||traps(c)>=TRAP_MAX||energy(c)<TRAP_EN||c.gold<TRAP_G) return;spend(c,TRAP_EN);c.gold-=TRAP_G;c.th.tr=traps(c)+1;save();clip('equip');toast(`🪝 วางกับดักแล้ว ผู้ตามล่าจะโดน: ${trapFx(traps(c))}`,2500);hub()});
function thFoe0(c,i,s){
  const t=c.th&&c.th.k===stageKey(i,s)?c.th:null;if(!t||t.v==='solo') return foeOf(i,s);if(t.v==='strong') return foeOf(i,s,null,2);
  const e=foeOf(i,s),sn=e.sn+'และพรรคพวก';TEAM_MEMBERS[sn]=[e,...t.al.map(n=>ENEMIES[i].find(x=>x.sn===n))].map(x=>[x.sn,x.e]);
  return {...e,sn,fx:{...e.fx,hpMul:(e.fx.hpMul||1)*1.3,extraHit:(e.fx.extraHit||0)+.25},ad:e.ad+' • พรรคพวกรุม: HP x1.3 • ตีซ้ำ +25%'};
}
function arrive(c,amb){   /* amb = you went out to meet them instead: a choice, so there is a way back */
  const [i,s]=c.th.k.split('-').map(Number),en=thFoe(c,i,s,amb),n=traps(c),R=amb&&reward(c,i,s,true,daysLeft(c.th));hub('map');clearInterval(clock);
  put(`<div class="stCard stBig">${foePic(en,i+1)}<h3>${amb?`🏹 ดักตี ${esc(en.sn)}`:`⚔️ ${esc(en.sn)} มาถึงแล้ว!`}</h3>${amb?`<p class="muted">รางวัล: EXP ${R.exp} • 🪙 ${R.gold} <span class="syn">(+${Math.round(daysLeft(c.th)*AMB_UP*100)}% เพราะมาก่อน ${daysLeft(c.th)} วัน)</span></p>${n?'<p class="muted">🪝 กับดักอยู่ที่ที่ซ่อน ไม่มีผลกับไฟต์นี้</p>':''}`:n?`<p class="syn">🪝 โดนกับดัก ${n} จุด: ${trapFx(n)}</p>`:''}${vsTable(c,en)}<p>พลังรบ: คุณ <b>${heroCp(c)}</b> • ศัตรู <b>${foeCp(en)}</b></p>
    <div class="stWarn" style="margin-bottom:10px">💀 ถ้าตาย ตัวละครนี้จะหายถาวร พร้อมทองและไอเทมทั้งหมด</div><div class="stRowB"><button class="btn red" id="stFight" ${amb&&c.en<EN_FIGHT?'disabled':''}>${amb?`🏹 ดักตี (⚡ ${EN_FIGHT})`:'⚔️ สู้!'}</button>${amb?'<button class="btn ghost" id="stNo">↩ กลับ</button>':''}</div></div>`);
  if(amb) $('#stNo').onclick=()=>hub('map');
  $('#stFight').onclick=()=>{if(amb){if(energy(c)<EN_FIGHT) return;spend(c,EN_FIGHT);save()}fight(c,i,s,en,amb)};$('#stTab').scrollIntoView({block:'start'});SFX.whoosh();
}
/* 🌙 a new day: energy full, the training rest is over, and whoever was due may arrive */
function sleep(c){if(busy) return;c.day++;c.en=enMax(c);c.used=0;c.cdT=0;save();SFX.sparkle();toast(`🌙 นอนหลับ... เช้าวันที่ ${c.day} พลังงานเต็ม`,2500);if(dgVisit(c).at===c.day) setTimeout(()=>toast(`🎡 พ่อค้าข้ามมิติมาเปิดร้านค้าโชคชะตาแล้ว อยู่ ${DG_STAY} วัน`,3500),2600);if(c.th&&c.day>=c.th.at) return arrive(c);hub()}
/* hunters keep the strength they really have: at most one ขั้น up or down. What is left over becomes HP and damage (hard = in steps) */
const HARD_HP=1.5,HARD_DMG=1.4;
function harder(e,up){const u=clamp(up,-.5,.5),h=Math.min(5,(up-u)*2);
  return {...rollEnemy({...e,s:e.s.map((v,i)=>i<3?clamp(v+u,0,13):v),fix:true,fx:h?{...e.fx,hpMul:(e.fx.hpMul||1)*HARD_HP**h,dmg:(e.fx.dmg||1)*HARD_DMG**h}:e.fx}),hard:h}}

/* ---------- save ---------- */

let D={v:2,chars:[],cur:0,dead:[],shard:0,base:{tr:0,fg:0,rm:0}};   /* gold, bag and shop belong to each hero: they are lost with them */
try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Array.isArray(x.chars)){D={v:2,chars:x.chars,cur:x.cur||0,dead:x.dead||[],base:{...D.base,...x.base},shard:x.shard!=null?x.shard:2*x.chars.reduce((n,c)=>n+Object.values(c.st||{}).reduce((a,b)=>a+b,0),0)};   /* first time: 2 for every star already won */
  /* the races' "posing" weakness is gone: heroes made before v1.1 get their race's new one */
  D.chars.forEach(c=>(c.src||[]).forEach(s=>{if(s.kind==='race'&&s.fx&&s.fx.pose){const f=SUB_BY[s.name];if(f) s.fx=f.fx;else delete s.fx.pose}}));
  D.chars.forEach((c,i)=>{if(!c.bag){const own=x.v===1&&i===D.cur;c.gold=own?x.gold:100;c.bag=own?x.bag||[]:[];c.shop=null}})}}catch(e){}   /* v1 shared one bag: it goes to the hero last played */
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){toast('⚠️ บันทึกไม่ได้ — เบราว์เซอร์ปิดการเก็บข้อมูลไว้',4000)}};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const C=()=>D.chars[D.cur];
const need=l=>50+30*(l-1);

/* ---------- the hero's numbers ----------
   A new hero starts at 60% of the stats they spun and reaches 100% at Lv.12; points, training and gear go on top */
/* c.full = made with the gentler story wheels: what you spin is what you have, from Lv.1. Older heroes keep the 60% → 100% rule */
const PT_UP=2,ptUp=()=>PT_UP;   /* points per level; a ขั้น takes ptsIn() points. c.pq counts what they gave, in ¼ ขั้น */
const grow=l=>Math.min(1,GROW0+(1-GROW0)*(l-1)/(FULL_LV-1));
const rawBase=c=>{const b={};STATK.forEach(k=>{const st=stepOf(k);b[k]=(c.full?c.base[k]:Math.round(c.base[k]*grow(c.lv)/st)*st)+st*((c.pt[k]||0)+(c.tr[k]||0)+(c.loop||0)+((c.pq||{})[k]||0)/4)});return b};
/* once-per-game revives (phoenix feather …) are used up for good */
const srcOf=c=>[...c.src.map(s=>s.fx&&s.fx.reviveGame&&(c.usedRev||[]).includes(s.name)?{...s,fx:{...s.fx,reviveGame:0}}:s),...Object.values(c.eq).filter(Boolean).map(it=>({kind:'item',name:GEAR[it.b].n,fx:gFx(it)}))];
const lvOf=c=>{const a=agg(srcOf(c),rawBase(c));STATK.forEach(k=>a.lv[k]=clamp(a.lv[k],0,16));return a};
const cpOf=lv=>Math.round((lv.str+lv.spd+lv.dur)*20+(lv.sta+lv.iq)*6);
/* the hero's พลังรบ: the five stats + what the worn gear is worth */
const heroCp=c=>cpOf(lvOf(c).lv)+GEAR_CP*Object.values(c.eq).filter(Boolean).reduce((n,it)=>n+gSteps(it),0),GEAR_CP=4;
const foeCp=e=>{const lv=agg([{fx:e.fx}],e.base).lv;return cpOf(lv)+Math.round((e.hard||0)*30)};
const heroDef=c=>({name:short(c.name),e:c.e,base:rawBase(c),sources:srcOf(c),side:'a'});
const addExp=(c,n)=>{let up=0;c.exp+=n;while(c.lv<LV_MAX&&c.exp>=need(c.lv)){c.exp-=need(c.lv);c.lv++;c.fq=(c.fq||0)+ptUp(c);up++}if(c.lv>=LV_MAX) c.exp=0;return up};
const stars=c=>(a=>a.reduce((x,y)=>x+y,0))(Object.values(c.st));
const chStars=(c,i)=>CH[i].st.reduce((n,_,s)=>n+(c.st[stageKey(i,s)]||0),0);
const open=(c,i,s)=>s>0?!!c.st[stageKey(i,s-1)]:i===0||!!c.st[stageKey(i-1,5)];
const curCh=c=>CH.reduce((r,_,i)=>open(c,i,0)?i+1:r,1);

/* ---------- small ui helpers ---------- */
const body=h=>{$('#stBody').innerHTML=h};
const on=(sel,f)=>document.querySelectorAll('#stBody '+sel).forEach(b=>b.onclick=()=>f(b));
const view=(t,e,stay)=>{if(!stay){sec.dataset.tab='';show('scrStory');bgm()}$('#app').classList.add('nosheet');$('#stE').textContent=e||'📖';$('#stT').textContent=t};
const star3=n=>`<span class="stStar" aria-label="${n} ดาว">${[1,2,3].map(i=>i<=n?'<i>★</i>':'★').join('')}</span>`;
const sellP=it=>Math.round(gPrice(it)*.3);
const itemRow=(it,ac,note)=>{const g=GEAR[it.b],r=RR[it.r];return `<div class="stItem" style="--rc:${r.c}">${model(it,54)}<div class="in"><b>${g.n}</b> <span class="muted">${r.n} • ${SLOT[g.s][1]} • บท ${it.c}</span><br>${gDesc(it)}${note||''}</div><div class="ac">${ac||''}</div></div>`};
function talk(lines){return new Promise(res=>{if(!lines||!lines.length) return res();let i=0;const o=document.createElement('div');o.id='stTalk';document.body.appendChild(o);
  const end=()=>{o.remove();removeEventListener('keydown',key);res()},next=()=>{if(++i>=lines.length) end();else paint()};
  const key=e=>{if(e.key==='Escape') end();else if(e.key==='Enter'||e.key===' '){e.preventDefault();next()}};
  const paint=()=>{const [e,n]=lines[i][0].split('|');o.innerHTML=`<div class="bx" role="dialog" aria-label="บทสนทนา"><div class="who"><span>${n===DG.split('|')[1]?npc(n,64):e}</span>${esc(n)}</div>${esc(lines[i][1])}<div class="ft"><button>ข้าม ⏭</button><span>แตะเพื่อไปต่อ (${i+1}/${lines.length}) ▶</span></div></div>`;o.querySelector('button').onclick=ev=>{ev.stopPropagation();end()};tick()};
  o.onclick=next;addEventListener('keydown',key);paint()})}

/* ---------- the hero, drawn with what they wear (SVG) ---------- */
/* 👕 skins: looks only, never stats. Bought with เศษมิติ (D.shard); shards and skins belong to the account, so they survive a hero's death */
const shardI=(px=16)=>`<svg viewBox="0 0 24 24" width="${px}" height="${px}" aria-label="เศษมิติ"><path d="M12 1l7 8-7 14L5 9Z" fill="#22b8e6" stroke="#083b52" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 1l-2.4 8L12 23l2.4-14Z" fill="#b8f3ff"/><path d="M5 9h14" stroke="#fff9" stroke-width="1"/><path d="M20 2l.7 2.3L23 5l-2.3.7L20 8l-.7-2.3L17 5l2.3-.7Z" fill="#fff"/></svg>`;
const shards=n=>`<span class="stShard">${shardI(18)}${n}</span>`;
const SKN='#f5cda5',eye=(x,y=-2,r=3.4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#1a1c2b"/><circle cx="${x+1}" cy="${y-1.2}" r="1.1" fill="#fff"/>`,skin=(f=SKN)=>`<circle r="29.6" fill="${f}"/>`,ln=(d,w=2.4,c='#1a1c2b',x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
const OL='stroke="#10121c" stroke-width="1.6" stroke-linejoin="round"';
const SKINS=[
  /* c = category • p = price in shards • v = colour • d = drawing (head pieces are centred on the head, r = 32; the rest use the figure's own coordinates) */
  {id:'c_red',c:'color',n:'แดงเพลิง',p:5,v:'#ff4d4d'},{id:'c_sea',c:'color',n:'ฟ้าสมุทร',p:5,v:'#3aa9ff'},{id:'c_jade',c:'color',n:'เขียวหยก',p:5,v:'#2fd08a'},{id:'c_pink',c:'color',n:'ชมพูซากุระ',p:5,v:'#ff8fc4'},
  {id:'c_vio',c:'color',n:'ม่วงราตรี',p:8,v:'#9a6bff'},{id:'c_white',c:'color',n:'ขาวหิมะ',p:8,v:'#f3f7ff'},{id:'c_gold',c:'color',n:'ทองคำ',p:15,v:'#ffc72e'},{id:'c_void',c:'color',n:'ดำมิติ',p:15,v:'#5b5f7a'},
  {id:'f_smile',c:'face',n:'หน้ายิ้ม',p:8,d:()=>skin()+eye(-10)+eye(10)+ln('M-9 9 Q0 18 9 9')+'<circle cx="-17" cy="7" r="4" fill="#ff8a8a66"/><circle cx="17" cy="7" r="4" fill="#ff8a8a66"/>'},
  {id:'f_cool',c:'face',n:'แว่นดำ',p:12,d:()=>skin()+`<path d="M-25 -9H25L22 4Q12 9 3 1H-3Q-12 9 -22 4Z" fill="#14151f" ${OL}/>`+ln('M-19 -5l7 5 M7 -5l7 5',1.6,'#fff8')+ln('M-5 14 Q5 17 11 11')},
  {id:'f_angry',c:'face',n:'ตาเดือด',p:12,d:()=>skin('#ef9a78')+eye(-10,1)+eye(10,1)+ln('M-18 -11L-5 -4 M18 -11L5 -4',3.6)+`<path d="M-10 11h20v7h-20Z" fill="#fff" ${OL}/>`+ln('M-5 11v7 M0 11v7 M5 11v7',1.2)},
  {id:'f_cat',c:'face',n:'หน้าแมว',p:15,d:()=>skin('#fff1de')+'<ellipse cx="-11" cy="-3" rx="4" ry="6" fill="#51cf66"/><ellipse cx="11" cy="-3" rx="4" ry="6" fill="#51cf66"/><ellipse cx="-11" cy="-3" rx="1.3" ry="5" fill="#111"/><ellipse cx="11" cy="-3" rx="1.3" ry="5" fill="#111"/><path d="M-3 6h6l-3 4Z" fill="#ff8a9a"/>'+ln('M0 10Q-4 16-8 12 M0 10Q4 16 8 12',2)+ln('M-27 4l11 3 M-27 12l11-1 M27 4l-11 3 M27 12l-11-1',1.4)},
  {id:'f_ninja',c:'face',n:'หน้ากากนินจา',p:15,d:()=>skin()+eye(-10,-3)+eye(10,-3)+'<path d="M-29.6 3Q0 -2 29.6 3A29.6 29.6 0 0 1 -29.6 3Z" fill="#232741"/><path d="M-29 -7A29.6 29.6 0 0 1 29 -7Q0 -13 -29 -7Z" fill="#232741"/>'+ln('M-15 -9l9 3 M15 -9l-9 3',2.4)},
  {id:'f_robot',c:'face',n:'หน้าหุ่นยนต์',p:20,d:()=>skin('#aeb8c6')+`<rect x="-23" y="-11" width="46" height="16" rx="7" fill="#0b1622" ${OL}/><rect x="-16" y="-6" width="10" height="6" rx="2" fill="#4ff0ff"><animate attributeName="opacity" values="1;.35;1" dur="2s" repeatCount="indefinite"/></rect><rect x="6" y="-6" width="10" height="6" rx="2" fill="#4ff0ff"><animate attributeName="opacity" values="1;.35;1" dur="2s" repeatCount="indefinite"/></rect>`+ln('M-10 13h20 M-10 18h20',2,'#4a5668')},
  {id:'f_skull',c:'face',n:'หัวกะโหลก',p:25,d:()=>skin('#eef1f5')+'<ellipse cx="-11" cy="-3" rx="8" ry="9" fill="#14151f"/><ellipse cx="11" cy="-3" rx="8" ry="9" fill="#14151f"/><circle cx="-11" cy="-2" r="2.4" fill="#ff5468"/><circle cx="11" cy="-2" r="2.4" fill="#ff5468"/><path d="M0 6l-3 6h6Z" fill="#14151f"/>'+ln('M-12 18h24 M-6 15v7 M0 15v7 M6 15v7',1.8)},
  {id:'f_err',c:'face',n:'ใบหน้าข้อผิดพลาด',p:40,d:()=>skin('#07080f')+`<g><rect x="-26" y="-14" width="30" height="5" fill="#ff2e63"/><rect x="2" y="-4" width="26" height="4" fill="#08d9d6"/><rect x="-22" y="13" width="26" height="4" fill="#08d9d6"/><rect x="0" y="18" width="18" height="3" fill="#ff2e63"/><animateTransform attributeName="transform" type="translate" values="0 0;3 0;-3 1;0 0;0 0" dur=".9s" repeatCount="indefinite"/></g>`+ln('M-16 -5l9 9 M-7 -5l-9 9 M7 -5l9 9 M16 -5l-9 9',3.4,'#fff')},
  {id:'h_band',c:'hat',n:'ผ้าคาดหัวนักสู้',p:8,d:()=>`<path d="M-31 -12Q0 -25 31 -12L30 -4Q0 -16 -30 -4Z" fill="#e03131" ${OL}/><path d="M29 -9l17 -8 -5 9 9 5-21 1Z" fill="#c92a2a" ${OL}/>`},
  {id:'h_cat',c:'hat',n:'หูแมว',p:10,d:()=>`<path d="M-29 -15L-27 -44L-8 -31Z M29 -15L27 -44L8 -31Z" fill="#3a3f5c" ${OL}/><path d="M-25 -21L-24 -36L-13 -29Z M25 -21L24 -36L13 -29Z" fill="#ff9db8"/>`},
  {id:'h_flower',c:'hat',n:'มงกุฎดอกไม้',p:12,d:()=>ln('M-29 -14Q0 -36 29 -14',4,'#2f9e44')+[[-26,-18,'#ff8fc4'],[-13,-28,'#ffd43b'],[1,-31,'#ff8787'],[15,-27,'#74c0fc'],[27,-17,'#e599f7']].map(([x,y,c])=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<circle r="4" cy="-4.4" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="2.8" fill="#fff3bf"/></g>`).join('')},
  {id:'h_wiz',c:'hat',n:'หมวกพ่อมด',p:18,d:()=>`<path d="M-22 -20Q-8 -46 9 -60Q13 -52 23 -50Q12 -42 23 -20Z" fill="#4c2f91" ${OL}/><ellipse cy="-20" rx="38" ry="7.5" fill="#5f3dc4" ${OL}/><path d="M-20 -25Q0 -18 21 -25L23 -20Q0 -13 -22 -20Z" fill="#ffd43b"/><path d="M0 -44l1.6 3.6 3.8.4-2.9 2.6.9 3.8-3.4-2-3.4 2 .9-3.8-2.9-2.6 3.8-.4Z" fill="#ffe066"/>`},
  {id:'h_horn',c:'hat',n:'เขาปีศาจ',p:20,d:()=>`<path d="M-26 -17Q-46 -30 -36 -54Q-31 -38 -13 -29Z M26 -17Q46 -30 36 -54Q31 -38 13 -29Z" fill="#7a1f2b" ${OL}/>`+ln('M-33 -30l9 -1 M33 -30l-9 -1 M-37 -40l6 0 M37 -40l-6 0',1.6,'#ff8a8a')},
  {id:'h_halo',c:'hat',n:'วงแหวนเทวทูต',p:25,d:()=>`<g><ellipse cy="-45" rx="22" ry="6.5" fill="none" stroke="#fff3bf" stroke-width="7" opacity=".4"/><ellipse cy="-45" rx="22" ry="6.5" fill="none" stroke="#ffd43b" stroke-width="3.6"/><animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="2.4s" repeatCount="indefinite"/></g>`},
  {id:'h_crown',c:'hat',n:'มงกุฎราชา',p:35,d:()=>`<path d="M-25 -20L-30 -48L-13 -34L0 -54L13 -34L30 -48L25 -20Q0 -28 -25 -20Z" fill="#ffc72e" ${OL}/><path d="M-25 -20Q0 -28 25 -20L24 -14Q0 -22 -24 -14Z" fill="#e08a00" ${OL}/><circle cy="-34" r="4" fill="#ff4d6d" ${OL}/><circle cx="-17" cy="-29" r="2.6" fill="#4dabf7"/><circle cx="17" cy="-29" r="2.6" fill="#4dabf7"/>`},
  {id:'b_scarf',c:'back',n:'ผ้าพันคอสายลม',p:12,d:()=>`<path d="M66 84Q34 92 6 78Q14 92 2 102Q34 112 72 94Z" fill="#e03131" ${OL}><animate attributeName="d" dur="2s" repeatCount="indefinite" values="M66 84Q34 92 6 78Q14 92 2 102Q34 112 72 94Z;M66 84Q34 82 6 90Q14 102 2 114Q34 106 72 94Z;M66 84Q34 92 6 78Q14 92 2 102Q34 112 72 94Z"/></path>`,f:()=>`<path d="M56 80Q80 92 104 80L105 90Q80 103 55 90Z" fill="#fa5252" ${OL}/>`},
  {id:'b_cape',c:'back',n:'ผ้าคลุมฮีโร่',p:18,d:()=>`<path d="M58 84Q80 78 102 84L132 186Q106 176 80 190Q54 176 28 186Z" fill="#c92a2a" ${OL}/>`+ln('M62 100L46 178 M98 100L114 178 M80 96V184',2,'#7a1212')},
  {id:'b_wing',c:'back',n:'ปีกเทวทูต',p:40,d:()=>[1,-1].map(s=>`<g transform="translate(80 104) scale(${s} 1)"><path d="M14 0Q50 -62 98 -56Q92 -40 98 -30Q88 -24 90 -10Q78 -8 76 6Q62 4 56 18Q36 20 14 14Z" fill="#f4f8ff" ${OL}/>${ln('M26 2Q54 -32 88 -42 M30 8Q58 -12 82 -20 M32 12Q52 2 70 -2',1.8,'#a9bfe0')}</g>`).join('')},
  {id:'b_bat',c:'back',n:'ปีกปีศาจ',p:40,d:()=>[1,-1].map(s=>`<g transform="translate(80 104) scale(${s} 1)"><path d="M14 0Q40 -54 96 -60Q86 -34 98 -8Q80 -14 72 10Q56 -4 46 22Q34 8 14 14Z" fill="#4a1030" ${OL}/>${ln('M20 2Q54 -30 92 -56 M44 -24Q62 -10 72 8 M34 -10Q42 6 46 20',2.2,'#a8325e')}</g>`).join('')},
  {id:'b_sword',c:'back',n:'ดาบวิญญาณลอย',p:55,d:()=>[-62,-32,0,32,62].map((a,i)=>`<g transform="translate(80 112) rotate(${a})"><g><path d="M-3.4 -62V-94L0 -104L3.4 -94V-62Z" fill="#bff1ff" stroke="#1a6b8a" stroke-width="1.2"/><path d="M-8 -62h16v4h-16Z" fill="#ffd43b"/><path d="M-1.6 -58h3.2v10h-3.2Z" fill="#345"/><animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="${2+i*.25}s" repeatCount="indefinite"/></g></g>`).join('')},
  {id:'t_gi',c:'fit',n:'ชุดนักสู้',p:12,d:()=>`<path d="M54 86Q80 76 106 86L100 150H60Z" fill="#f08c00" ${OL}/><path d="M64 82L80 112L96 82" fill="${SKN}" ${OL}/>`+ln('M80 112L74 148',2.4,'#a85a00')+`<rect x="58" y="132" width="44" height="8" fill="#1c3d8f" ${OL}/><path d="M74 138l-6 20 7-3 3-15Z" fill="#1c3d8f" ${OL}/>`},
  {id:'t_suit',c:'fit',n:'สูทสุภาพบุรุษ',p:15,d:()=>`<path d="M54 86Q80 76 106 86L100 150H60Z" fill="#1f2233" ${OL}/><path d="M68 81L80 122L92 81Z" fill="#fff" ${OL}/><path d="M77 88h6l2.4 24-5.4 8-5.4-8Z" fill="#c92a2a" ${OL}/><path d="M68 81L62 104L78 122Z M92 81L98 104L82 122Z" fill="#2d3350" ${OL}/><circle cx="80" cy="132" r="2" fill="#ffd43b"/><circle cx="80" cy="141" r="2" fill="#ffd43b"/>`},
  {id:'t_king',c:'fit',n:'ชุดราชา',p:30,d:()=>`<path d="M54 86Q80 76 106 86L112 172Q80 184 48 172Z" fill="#7b1fa2" ${OL}/><path d="M74 82h12l5 96q-11 3-22 0Z" fill="#ffd43b" ${OL}/><path d="M50 86Q80 66 110 86Q108 104 80 102Q52 104 50 86Z" fill="#fff" ${OL}/>`+[[58,92],[68,98],[92,98],[102,92],[80,96]].map(([x,y])=>`<path d="M${x} ${y-3}v6" stroke="#222" stroke-width="2.4" stroke-linecap="round"/>`).join('')},
  {id:'t_err',c:'fit',n:'ชุดข้อผิดพลาด',p:45,d:()=>`<path d="M54 86Q80 76 106 86L100 150H60Z" fill="#07080f" ${OL}/><g><path d="M57 96h30v5h-30Z M72 118h29v5h-29Z M61 138h22v5h-22Z" fill="#08d9d6"/><path d="M78 106h26v4h-26Z M58 128h26v4h-26Z" fill="#ff2e63"/><animateTransform attributeName="transform" type="translate" values="0 0;-3 0;3 1;0 0;0 0" dur="1.1s" repeatCount="indefinite"/></g>`},
  {id:'a_fire',c:'aura',n:'ออร่าเพลิง',p:30,v:'#ff6b00',d:()=>[0,1,2].map(i=>`<path d="M80 ${6+i*16}Q${128-i*8} 56 ${128-i*8} 128Q${126-i*8} 196 80 200Q${34+i*8} 196 ${32+i*8} 128Q${32+i*8} 56 80 ${6+i*16}Z" fill="${['#e8590c','#ff922b','#ffd43b'][i]}" opacity=".3"><animateTransform attributeName="transform" type="translate" values="0 0;0 -${5+i*2};0 0" dur="${.7+i*.2}s" repeatCount="indefinite"/></path>`).join('')},
  {id:'a_bolt',c:'aura',n:'ออร่าสายฟ้า',p:35,v:'#74c0fc',d:()=>`<ellipse cx="80" cy="112" rx="62" ry="92" fill="#4dabf7" opacity=".16"/>`+['M22 40l12 22-9 2 13 26','M138 50l-13 20 9 3-12 24','M28 130l14 12-7 6 13 20','M134 138l-13 12 8 5-12 18'].map((d,i)=>ln(d,3,'#d0ebff',`opacity="0"`).replace('/>',`><animate attributeName="opacity" values="0;1;0;0" dur="1.2s" begin="${i*.3}s" repeatCount="indefinite"/></path>`)).join('')},
  {id:'a_star',c:'aura',n:'ออร่าดวงดาว',p:35,v:'#ffe066',d:()=>`<ellipse cx="80" cy="112" rx="62" ry="92" fill="#ffe066" opacity=".13"/>`+[[22,60],[136,40],[14,120],[146,110],[34,176],[126,170],[60,18],[108,14]].map(([x,y],i)=>`<path d="M${x} ${y-7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#fff3bf"><animate attributeName="opacity" values="0;1;0" dur="1.8s" begin="${i*.22}s" repeatCount="indefinite"/></path>`).join('')},
  {id:'a_void',c:'aura',n:'ออร่ารอยแยกมิติ',p:60,v:'#b197fc',d:()=>[0,1,2].map(i=>`<ellipse cx="80" cy="108" rx="${54+i*11}" ry="${82+i*9}" fill="none" stroke="${['#e599f7','#9775fa','#4dabf7'][i]}" stroke-width="${5-i}" stroke-dasharray="${40-i*8} ${16+i*6}" opacity=".75"><animateTransform attributeName="transform" type="rotate" values="0 80 108;${i%2?-360:360} 80 108" dur="${7+i*2}s" repeatCount="indefinite"/></ellipse>`).join('')+'<ellipse cx="80" cy="108" rx="52" ry="80" fill="#1a0b3a" opacity=".55"/>'}
];
const skOf=id=>SKINS.find(s=>s.id===id);
const colOf=(c,L=c.look||{})=>{if(!c.col) c.col=pickOf(PLAYER_COLS);const s=L.color&&skOf(L.color);return s?s.v:c.col};
/* the head around (0,0), radius 32 */
const raceS=c=>c.src.filter(s=>s.kind==='race').map(s=>SUB_BY[s.name]).filter(Boolean),rKeys=c=>raceS(c).map(r=>r.lk);   /* the hero's subrace(s), and their look keys */
const headG=(c,L=c.look||{})=>{const f=L.face&&skOf(L.face),h=L.hat&&skOf(L.hat),k=rKeys(c);if(!f&&window.pixHead&&k.length) return `<image href="${pixHead(k)}" x="-60" y="-68" width="120" height="96" style="image-rendering:pixelated"/>${h?h.d():''}`;return `<circle r="32" fill="#14162a"/>${f?f.d():`<text y="2" font-size="36" text-anchor="middle" dominant-baseline="central">${c.e}</text>`}<circle r="32" fill="none" stroke="${colOf(c,L)}" stroke-width="5"/>${h?h.d():''}`};
const face=(c,px=44)=>window.pixHead||c.look&&(c.look.face||c.look.hat)?`<svg viewBox="-48 -62 96 100" width="${px}" height="${px}" aria-hidden="true">${headG(c)}</svg>`:c.e;
/* the same head as a picture, for the arena ball and the training scenes */
let headKey='',headPic=null;
function headImg(c){const L=c.look||{};if(!L.face&&!L.hat&&!window.pixHead) return null;const k=[L.face,L.hat,colOf(c),c.e,rKeys(c)].join();if(k!==headKey){headKey=k;headPic=new Image();headPic.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="-50 -62 100 100">${headG(c)}</svg>`)}return headPic}
/* ✨ the hero's look grows with them: a form by พลังรบ (aura, flames, lightning), coloured by their rarest power, and one orb for each power they hold */
const FORM_AT=[200,300,400,500],FORM_N=['ร่างปกติ','ร่างตื่นรู้','ร่างปลดปล่อย','ร่างเหนือขีดจำกัด','ร่างความผิดพลาดสมบูรณ์'];
const formOf=c=>{const cp=heroCp(c);return FORM_AT.filter(v=>cp>=v).length};
const topR=c=>Math.max(0,...c.src.filter(s=>s.kind==='power').map(s=>{const p=PWALL().find(p=>p.n===s.name&&p.r!=null);return p?p.r:0}));
const natCol=c=>['#dee2e6','#4dabf7','#cc5de8','#ffd43b'][topR(c)];
function natAura(c){
  const f=formOf(c),col=natCol(c),n=Math.min(6,c.src.filter(s=>s.kind==='power').length);if(!f&&!n) return '';
  const glow=f?`<ellipse cx="80" cy="110" rx="${44+f*9}" ry="${76+f*8}" fill="${col}" opacity=".12"><animate attributeName="opacity" values="${.05+f*.04};${.12+f*.07};${.05+f*.04}" dur="${2.6-f*.4}s" repeatCount="indefinite"/></ellipse>`:'';
  const fire=f>=3?[-1,1].map(s=>`<path d="M${80+s*38} 194Q${80+s*62} 130 ${80+s*30} 52Q${80+s*44} 120 ${80+s*20} 194Z" fill="${col}" opacity=".3"><animate attributeName="opacity" values=".15;.45;.15" dur="1s" repeatCount="indefinite"/></path>`).join(''):'';
  const bolt=f>=4?[[28,30],[124,44]].map(([x,y],i)=>`<path d="M${x} ${y}l10 14-7 2 12 20" stroke="#fff" stroke-width="2.4" fill="none" stroke-linejoin="round" opacity="0"><animate attributeName="opacity" values="0;1;0;0" dur="1.4s" begin="${i*.6}s" repeatCount="indefinite"/></path>`).join(''):'';
  const orbs=n?`<g><animateTransform attributeName="transform" type="rotate" from="0 80 110" to="360 80 110" dur="9s" repeatCount="indefinite"/>${Array.from({length:n},(_,i)=>{const a=i/n*6.283;return `<circle cx="${(80+Math.cos(a)*72).toFixed(1)}" cy="${(110+Math.sin(a)*44).toFixed(1)}" r="4.5" fill="${col}" stroke="#10121c" stroke-width="1"/>`}).join('')}</g>`:'';
  return glow+fire+bolt+orbs;
}
/* the "when you win…" traits, for real in the story: 🎒 นักสะสม one more piece of gear (25%) • 🫳 ขี้ขโมย the foe's move as an item (50%, at most 3)
   • 🍀 ดวงเฮง 2 free points (50%) • 🤝 นักผูกมิตร the foe joins as an ally (20%, at most 3, like the main game) */
const hasT=(c,n)=>c.src.some(s=>s.kind==='trait'&&s.name===n),STEAL_NO=['reviveMulti','erase','deathNote','summon','chaos','steal','copyStats','conq'];
function winTraits(c,en){
  const msg=[];
  if(hasT(c,'นักสะสม')&&Math.random()<.25&&C().bag.length<BAG_MAX){const it=newItem(curCh(c));C().bag.push(it);msg.push(`🎒 นักสะสม: เจอ <b style="color:${RR[it.r].c}">${GEAR[it.b].n} (${RR[it.r].n})</b> เพิ่มอีกชิ้น!`)}
  if(hasT(c,'ขี้ขโมย')&&en&&en.ab&&Math.random()<.5){const n='ท่าที่ขโมยมา: '+en.ab,fx=Object.fromEntries(Object.entries(en.fx||{}).filter(([q])=>!STEAL_NO.includes(q)));if(Object.keys(fx).length&&!c.src.some(s=>s.name===n)&&c.src.filter(s=>s.stolen).length<3){
    c.src.push({kind:'item',name:n,stolen:1,d:en.ad,fx});(c.disp.it=c.disp.it||[]).push('🫳 '+n);msg.push(`🫳 ขี้ขโมย: ขโมย "${esc(en.ab)}" ของ ${esc(en.sn)} มาได้!`)}}
  if(hasT(c,'ดวงเฮง')&&Math.random()<.5){c.fq=(c.fq||0)+2;msg.push('🍀 ดวงเฮง: โชคดี! ได้แต้มอัปฟรี +2')}
  const am=lvOf(c).m;
  if(am.devour&&Math.random()<am.devour){c.fq=(c.fq||0)+1;msg.push(`🍖 กลืนพลังของ ${esc(en.sn)}: ได้แต้มอัปฟรี +1`)}
  const p=1-(1-(hasT(c,'นักผูกมิตร')?.2:0))*(1-(am.recruit||0));
  if(p&&en){const n='พวกพ้อง: '+en.sn,b=en.base||{};if(!c.src.some(s=>s.name===n)&&c.src.filter(s=>s.ally).length<ALLY_MAX&&Math.random()<p){
    c.src.push({kind:'item',name:n,ally:1,d:`${en.e} ${en.sn} มาเป็นพวก: โอกาส ${ALLY_P*100}% เข้ามาช่วยตีทุกเทิร์นด้วย ${en.ab||'หมัด'}`,fx:{ally:{e:en.e,n:en.sn,ab:en.ab||'',str:b.str||1,spd:b.spd||1}}});(c.disp.it=c.disp.it||[]).push('🤝 '+n);msg.push(`🤝 ${en.e} <b>${esc(en.sn)}</b> ยอมรับในตัวคุณ มาเป็นพวกพ้องแล้ว!`)}}
  if(msg.length){save();msg.forEach((m,i)=>setTimeout(()=>toast(m,3400),600+i*3500))}
}
/* the figure with everything worn. The body is pixMan's, the same as in training; one of its pixels = 3.2 units here (70 across), the hip at (80.8, 130) */
function doll(c,L=c.look||{},cls=''){
  const col=colOf(c,L),au=L.aura&&skOf(L.aura),bk=L.back&&skOf(L.back),ft=L.fit&&skOf(L.fit),hat=L.hat&&skOf(L.hat);
  const w=c.eq.w,a=c.eq.a,r=c.eq.r,rc=it=>RR[it.r].c,
    /* a model placed on the figure: (ax, ay) = the point of the 64×64 drawing that sits at (x, y) */
    at=(it,x,y,s,ax=32,ay=32,one,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s}) translate(${-ax} ${-ay})">${it.r>=2?`<circle cx="32" cy="32" r="28" fill="${rc(it)}" opacity=".18"><animate attributeName="r" values="24;32;24" dur="2.2s" repeatCount="indefinite"/></circle>`:''}${gearArt(it.b,it.r,one)}</g>`;
  const J={n:[0,-28],h:[0,-43],l1:[-5,14],l2:[-7,28],r1:[5,14],r2:[6,28],a1:[-13,-18],a2:[-20,-5],b1:[13,-19],b2:[21,-9]},X=v=>+(80.8+v*3.2/1.5).toFixed(1),Y=v=>+(130+v*3.2/1.5).toFixed(1),[lx,ly,rx,ry]=[X(J.a2[0]),Y(J.a2[1]),X(J.b2[0]),Y(J.b2[1])];
  const body=pixMan(rKeys(c),J,{col:L.color?col:null,vest:a?rc(a):null,boot:r&&r.b==='boots'?rc(r):null,nohead:!!L.face,sh:6}).toDataURL();
  const chest=x=>x?`<g transform="translate(80.8 71) scale(.7 .88) translate(-80 -84)">${x}</g>`:'';   /* chest pieces are drawn 52 wide, from y 84 to 150 */
  return `<svg class="${cls}" data-px="70" viewBox="-28 -14 224 224" role="img" aria-label="ภาพตัวละครพร้อมอุปกรณ์">${au?au.d():natAura(c)}<ellipse cx="80" cy="190" rx="42" ry="7" fill="#000" opacity=".4"/>
    ${bk?bk.d():''}${a&&a.b==='cloak'&&!ft?`<path d="M62 72Q80 64 100 72L118 172 Q80 186 42 172Z" fill="${rc(a)}" stroke="#12081c" stroke-width="3"/><path d="M62 90L54 172M99 90L107 172" stroke="#0005" stroke-width="3.2"/>`:''}
    <image href="${body}" x="-72.8" y="-62" width="307.2" height="307.2" style="image-rendering:pixelated"/>${r&&r.b==='boots'?`<path d="M58 178l-14-6M58 186h-16M108 178l14-6M108 186h16" stroke="${rc(r)}" stroke-width="3.2"/>`:''}
    ${chest(ft?ft.d():a&&a.b==='plate'?'<path d="M62 100Q80 110 98 100M64 116H96M66 132H94" stroke="#fff9" stroke-width="4.6" fill="none"/><circle cx="55" cy="92" r="10" fill="#cfd6e4" stroke="#12081c" stroke-width="4"/><circle cx="105" cy="92" r="10" fill="#cfd6e4" stroke="#12081c" stroke-width="4"/>':a&&a.b==='leather'?'<path d="M64 92L94 138M96 92L66 138" stroke="#0007" stroke-width="5"/><path d="M62 134H98V143H62Z" fill="#5b3a1e"/>':a?'<circle cx="80" cy="94" r="6" fill="#ffd43b"/>':'')}
    ${bk&&bk.f?chest(bk.f()):''}${L.face?`<g transform="translate(80.8 41) scale(.75)">${headG(c,L)}</g>`:hat?`<g transform="translate(79.2 41.5) scale(.8)">${hat.d()}</g>`:''}
    ${w?at(w,rx,ry,w.b==='spear'?1.35:1.2,w.b==='spear'?24:17,w.b==='spear'?40:47,true)+(w.b==='twin'?at(w,lx,ly,1.2,17,47,true,true):''):''}${r&&r.b!=='boots'?r.b==='charm'?at(r,80.8,96,.55):r.b==='book'?at(r,lx-8,ly-4,.72):at(r,lx,ly,.42,32,46):''}</svg>`;
}
const wearing=c=>Object.keys(SLOT).map(s=>{const it=c.eq[s];return it?`<div class="stWear" style="--rc:${RR[it.r].c}"><div style="display:flex;gap:8px;align-items:center">${model(it,40)}<div><b>${GEAR[it.b].n}</b> <span class="muted">${RR[it.r].n}</span><br>${gDesc(it)}<br><button class="btn ghost sm" data-off="${s}" style="margin-top:5px">ถอด</button></div></div></div>`:`<div class="stWear muted" style="display:flex;gap:8px;align-items:center">${gearSvg({b:{w:'sword',a:'plate',r:'ring'}[s],r:0},34,'ghost')} ${SLOT[s][1]}: ยังไม่ได้ใส่</div>`}).join('');
const dollCard=c=>`<div class="stCard"><h3>กำลังสวมใส่ <span class="syn" style="font-size:13px">✨ ${FORM_N[formOf(c)]}</span></h3><div class="stDoll">${doll(c)}<div>${wearing(c)}</div></div>${c.disp.it&&c.disp.it.length?(own=>`<p class="muted" style="font-size:13px;margin-bottom:4px">ของคู่ตัว${own.length?'และของหายากจากโลกอื่น':''}</p>${own.length?`<div style="display:flex;gap:8px;flex-wrap:wrap">${own.map(s=>`<span style="width:78px;text-align:center;font-size:11.5px;line-height:1.25">${relSvg(s.name,54)}<br>${esc(s.name)}</span>`).join('')}</div>`:''}<p class="muted" style="font-size:13px">${c.disp.it.filter(d=>!own.some(s=>d.endsWith(' '+s.name))).map(esc).join(' • ')}</p>`)(c.src.filter(s=>s.kind==='item'&&RELIC[s.name])):''}</div>`;
const wireOff=()=>on('[data-off]',b=>{const c=C();if(c.bag.length>=BAG_MAX) return toast('🎒 กระเป๋าเต็ม',2000);c.bag.push(c.eq[b.dataset.off]);c.eq[b.dataset.off]=null;save();clip('equip');hub()});

/* ---------- (?) the guide: every rule of Story Mode in one place, so the screens stay short. Numbers come from the game's own constants ---------- */
function guide(c){
  const li=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`,S=[
  ['🎯 เริ่มต้น: เป้าหมายของเกม',['คุณคือความผิดพลาดของวงล้อ ทุกจักรวาลส่งคนมาลบคุณ ต้องแข็งแกร่งขึ้นและเอาชนะผู้ตามล่าให้ครบทุกด่าน',
    '<b>หนึ่งวันทำอะไรดี:</b> ฝึกฝน → รับเควส → ซื้อหรือเปลี่ยนไอเทม → นอน → เช้าวันใหม่',
    'ก่อนสู้ทุกครั้ง เทียบ <b>พลังรบ</b> และตารางค่าพลังของทั้งสองฝ่าย ถ้ายังไม่พร้อมให้กลับไปฝึกก่อน']],
  ['💀 ความตายและการเซฟ',['แพ้ในด่าน เควสล่า หรืออีเวนต์สู้ = ตัวละครหายถาวร พร้อมทองและไอเทมทั้งหมด',`มีตัวละครได้พร้อมกัน ${SLOTS} ตัว ช่องจะว่างเมื่อตัวละครตาย หรือกดลบเองในหน้าเลือกตัวละคร ลบแล้วกู้คืนไม่ได้`,'แพ้แล้วไม่ตายมีอย่างเดียวคือเควส <b>ประลอง</b> 🤺',
    'สู้จนหมดเวลาแล้วยังไม่ชนะ = หนีรอดมาได้','เศษมิติและที่ซ่อนไม่หายแม้ตัวละครตาย และใช้ร่วมกันทุกตัวละคร',
    'ปิดหน้ากลางไฟต์ ผลของไฟต์นั้นยังนับอยู่ ถ้าไฟต์นั้นแพ้ตัวละครก็ตาย ถ้าไม่ตายก็ไม่ได้รางวัล','เซฟอยู่ในเบราว์เซอร์เครื่องนี้เท่านั้น ล้างข้อมูลเบราว์เซอร์แล้วเซฟจะหาย']],
  ['⚡ พลังงาน เวลา และการนอน',[`ฝึก ⚡ ${EN_TRAIN} (พลาด ⚡ ${EN_MISS}) • งานชาวบ้าน ⚡ ${EN_WORK} • เควสต่อสู้หรือเล่นด่านซ้ำ ⚡ ${EN_FIGHT}`,
    'ใช้พลังงาน 1 หน่วย เวลาเดินไป 10 นาที วันเริ่มตอน 06:00','🌙 นอน = พลังงานเต็ม ขึ้นวันใหม่ และหายพักจากการฝึกพลาด',
    'กินอาหารเพิ่มพลังงานได้ทันที กินที่ร้านอาหารหรือที่ลานฝึกก็ได้','🔋 สตามิน่ายิ่งสูง พลังงานต่อวันยิ่งเยอะ']],
  ['🗺️ ผจญภัย: ด่าน ดาว และหีบ',[`ศัตรูของด่านถัดไปเดินมาหาคุณเอง มาคนเดียวใช้เวลา ${TH.solo[1]} วัน • มาพร้อมพรรคพวก ${TH.pack[1]} วัน • เหนือกว่าคุณมาก ${TH.strong[1]} วัน วันผ่านไปเมื่อคุณนอน`,
    `🪝 วางกับดัก: ใช้ ⚡ ${TRAP_EN} และ 🪙 ${TRAP_G} ต่อจุด สูงสุด ${TRAP_MAX} จุดต่อการบุก 1 ครั้ง ผู้ตามล่าโดนจุดละ ${trapFx(1)} ใช้แล้วหมดไป`,`🏹 ดักตีก่อน: ใช้ ⚡ ${EN_FIGHT} ไปสู้เลยไม่ต้องรอ รางวัล EXP และทอง +${AMB_UP*100}% ต่อวันที่เหลือ แต่กับดักไม่ช่วย และแพ้ก็ตายเหมือนกัน`,
    'ถ้าหนีรอดเพราะหมดเวลา เขาจะกลับมาในอีก 2 วัน','ดาว: ★ ชนะ • ★ เหลือ HP 50% ขึ้นไป • ★ จบใน 6 เทิร์น',
    'สะสมดาวในบทครบ 6 / 12 / 18 รับหีบได้ไอเทม ทอง และเศษมิติ','ผ่านด่านครั้งแรกได้ไอเทมแน่นอน 1 ชิ้น เล่นซ้ำได้ EXP และทองครึ่งหนึ่ง และมีโอกาสได้ไอเทม',
    'บอส 👑 มี HP มากกว่าปกติ 25%','😈 ผู้ตามล่าเก่งใกล้เคียงหรือเหนือกว่าพลังรบของคุณ <b>ในวันที่เขาเริ่มออกตามล่า</b> สิ่งที่คุณฝึก อัปเลเวล หรือหาไอเทมได้หลังจากวันนั้นคือความได้เปรียบของคุณ อย่าปล่อยวันให้เสียเปล่า','ด่านที่ผ่านแล้วกลับไปเล่นซ้ำ ศัตรูจะอ่อนลงเป็นค่าปกติของด่าน']],
  ['📜 เควส',['🧺 งานชาวบ้าน: ไม่มีอันตราย ได้เงินน้อย • 🐾 ล่ามอนสเตอร์: แพ้ = ตาย • 🤺 ประลอง: แพ้ไม่ตาย แค่ไม่ได้รางวัล',
    'บอร์ดเรียงจากง่ายไปยาก ป้ายสีบอกความยากเทียบกับพลังรบของคุณ','ระดับเควสสูงจ่ายดีกว่า แต่ต้องมีระดับนักรบถึงก่อน ระดับนักรบขึ้นตามพลังรบ','ทำเสร็จแล้วมีใบใหม่มาแทนในวันถัดไป']],
  ['🧍 ค่าพลัง เลเวล และร่าง',['💪 พลังกาย: ตีแรง • ⚡ ความเร็ว: ออกตัวก่อน ตีโดนและหลบง่ายขึ้น • 🛡️ ความทนทาน: เจ็บน้อยลง',
    '🔋 สตามิน่า: HP มากขึ้น เหนื่อยช้าลง พักจากฝึกพลาดสั้นลง • 🧠 IQ: แม่นขึ้นและคริติคอลบ่อยขึ้น',
    `เลเวลอัปได้ ${PT_UP} แต้ม 1 แต้ม = ◆ 1 ช่อง ช่องเต็มแล้วขึ้นขั้นใหม่ ยิ่งค่าสูง ช่องในขั้นถัดไปยิ่งเยอะ เลเวลสูงสุดตอนนี้ ${LV_MAX}`,
    'ค่าที่หมุนได้ตอนสร้างตัวละครคือค่าที่ใช้จริงทันที แล้วบวกแต้มและการฝึกเพิ่ม',
    `ร่างเปลี่ยนเมื่อพลังรบถึง ${FORM_AT.join(' / ')} สีออร่าตามพลังที่หายากที่สุด ลูกแสงรอบตัว = พลังที่มี`]],
  ['💪 ฝึกฝน',['เลือกค่าที่อยากเพิ่ม กดเริ่ม แล้วกดหยุดให้ตรงช่องเขียว ยิ่งตรงกลางยิ่งได้เยอะ หลอดเต็ม = ค่านั้น +1 ขั้น','โดนติดกันแถบยิ่งเร็ว หยุดฝึกเกิน 5 นาทีความเร็วจะกลับเป็นปกติ',
    `พลาดต้องพักก่อน ตัวคุณตอนนี้พัก ${mmss(trainCd(c))} นาที ยิ่งแข็งแกร่งยิ่งพักนาน`,'ค่าไหนยิ่งฝึกไปแล้วหลายขั้น หลอดยิ่งยาว ค่าสูงขึ้นแล้วท่าฝึกจะเปลี่ยนเป็นท่าที่โหดกว่าเดิม']],
  ['🔥 วิชาประจำเผ่า',['หาคัมภีร์เผ่าได้จากพ่อค้าข้ามมิติ หรือบางครั้งได้จากเควสต่อสู้ แล้วเปิดอ่านในหน้าฝึกฝน','อ่านแล้วจะรู้ว่าเผ่าคุณพัฒนาพลังอะไรได้ ทำเงื่อนไขให้ครบทุกข้อแล้วกดตื่นพลัง',
    'เงื่อนไข: ⚪🔵 1 ข้อ • 🟣 2 ข้อ • 🟡 3 ข้อ และต้องกำจัดผู้ตามล่า','บางเผ่ามีอาหารประจำเผ่าในร้านอาหาร และมีอีเวนต์ประจำเผ่าที่สุ่มเจอได้ ทั้งสองอย่างนับเป็นเงื่อนไข']],
  ['🎒 ไอเทมและร้านอาวุธ',['ใส่ได้ 3 ช่อง: อาวุธ ชุด และเครื่องประดับ ช่องละ 1 ชิ้น','ไอเทมเพิ่มความสามารถเป็น % เท่านั้น ไม่เพิ่มขั้นค่าพลัง มีแต่ของหายากจากโลกอื่นที่เพิ่มขั้นได้','ความหายากจากต่ำไปสูง: '+RR.map(r=>`<b style="color:${r.c}">${r.n}</b>`).join(' → '),
    '▲ เขียว = ใส่แล้วพลังรบเพิ่ม • ▼ แดง = พลังรบลด',`กระเป๋าเก็บได้ ${BAG_MAX} ชิ้น ของที่ไม่ใช้กดขายเป็นทองได้ในหน้ากระเป๋า`,'ร้านอาวุธเปลี่ยนของใหม่ทุกวัน']],
  ['🏠 ที่ซ่อนของเรา',['ใช้ทองและเศษมิติสร้างได้ 3 หลัง หลังละ 3 ระดับ ตัวละครตายที่ซ่อนก็ยังอยู่ ตัวถัดไปย้ายเข้ามาใช้ต่อได้เลย','🏋️ ลานฝึก: ฝึกได้เยอะขึ้นและพักสั้นลง • 😴 บ้านพัก: พลังงานต่อวันมากขึ้น',
    '🔨 โรงตีดาบ: ตีบวก = % หลักของไอเทมเพิ่มขึ้น • หลอม = ของชนิดและระดับเดียวกัน 2 ชิ้นในกระเป๋า รวมเป็น 1 ชิ้นที่ระดับสูงขึ้น ไม่มีพลาด','ไอเทมที่ตีบวกแล้วยังหายไปพร้อมตัวละครที่ตาย']],
  ['🎡 ร้านค้าโชคชะตาและเศษมิติ',[`พ่อค้าข้ามมิติเป็นเงาดำตาสีม่วง นานๆ จะมาที มาแล้วอยู่ ${DG_STAY} วันก็ไป แต่ละครั้งขายของชุดใหม่ มีจุดแดงที่เมนูเมื่อเขามา`,`เศษมิติได้จาก: ดาวใหม่ดวงละ 2 • ชนะบอสครั้งแรก 10 • หีบดาว 5 • เควสสำเร็จ 1 • กำจัดผู้ตามล่า 3 • ชนะเหตุการณ์ร้ายแรง 8 • แลก 🪙 ${EXG} เป็น ${EXS} กับพ่อค้าข้ามมิติ`,
    `สุ่มพลังพิเศษกับพ่อค้าข้ามมิติ ได้พลังระดับ ⚪ ทั่วไป และ 🔵 หายาก ไม่ซ้ำกับที่มี สุ่มแต่ละครั้งราคาครั้งต่อไปแพงขึ้น ${WISH_UP}`,
    'ไอเทมของพ่อค้าข้ามมิติยิ่งหายากยิ่งแพง']],
  ['🕵️ ร่องรอยและเหตุการณ์สุ่ม',['ร่องรอยคือจักรวาลอื่นรู้เรื่องคุณแค่ไหน ยิ่งสูงผู้ตามล่ายิ่งมาบ่อย เต็ม 100 = ผู้พิพากษาแห่งมิติมาลงโทษ หนีไม่ได้',
    'เพิ่มเมื่อชนะด่าน ทำเควสสำเร็จ หรือเลือกทางที่เป็นจุดสนใจ • ลดเมื่อกำจัดผู้ตามล่า หรือเลือกทางที่ไม่เป็นจุดสนใจ',
    'ทำอะไรเสร็จแล้วบางครั้งจะเจอเหตุการณ์ ตัวเลือกที่ใช้ค่าพลังต้องมีค่าถึงก่อน ยิ่งค่าสูงยิ่งสำเร็จง่าย แต่ก็พลาดได้','ตัวเลือกสีพิเศษมาจากนิสัยของตัวละคร']],
  ['⚔️ ระหว่างต่อสู้',['ตัวละครสู้เองอัตโนมัติ สิ่งที่คุณเลือกคือเตรียมตัวมาดีแค่ไหนก่อนกดสู้','หลอดท่าไม้ตายเต็ม = ปล่อยท่าไม้ตาย','สู้นานเกินสตามิน่าจะเหนื่อยและตีเบาลง',
    `เร่ง x2 ได้ทันที ส่วน x4 และปุ่มข้ามเปิดหลังสู้ไป ${SKIP_AFTER/1e3} วินาที`]],
  ['🤝 นิสัยที่มีผลหลังชนะ',['🎒 นักสะสม: มีโอกาสได้ไอเทมเพิ่ม • 🫳 ขี้ขโมย: มีโอกาสขโมยท่าของศัตรู (เก็บได้ 3 ท่า) • 🍀 ดวงเฮง: มีโอกาสได้แต้มอัปฟรี',
    `🤝 นักผูกมิตร และสายพันธุ์ผู้ถูกเลือก: มีโอกาสชวนศัตรูมาเป็นพวก (สูงสุด ${ALLY_MAX} คน) คอยเข้ามาช่วยตี • 🍖 เผ่าที่กลืนศัตรูได้ (เช่น ปีศาจ): มีโอกาสได้แต้มอัปฟรี`,'มีพลังหรือนิสัยสาย "ชนะแล้วได้..." ได้ EXP เพิ่ม 25% ด้วย']]];
  const d=document.createElement('dialog');d.id='stGuide';d.setAttribute('aria-label','คู่มือการเล่น');
  d.innerHTML=`<div class="gh"><h3>❓ คู่มือการเล่น</h3><button class="btn ghost sm" id="gX">✕ ปิด</button></div><div class="gb">${S.map(([t,a],i)=>`<details name="stG" ${i?'':'open'}><summary>${t}</summary>${li(a)}</details>`).join('')}</div>`;
  document.body.appendChild(d);d.onclose=()=>d.remove();d.onclick=e=>{if(e.target===d) d.close()};d.querySelector('#gX').onclick=()=>d.close();d.showModal();
}

/* ---------- hero select ---------- */
function home(){
  pq.cur=null;saveQ();renderQueue();view('Story Mode','📖');
  const cards=D.chars.map((c,i)=>`<div class="stCard"><div class="stHd" style="border:0;padding:0;background:none"><span class="fe">${face(c)}</span><div class="in"><b>${esc(c.name)}</b><div class="muted">${esc(c.race)} • Lv.${c.lv} • ⭐ ${stars(c)}</div></div><span style="font-weight:900;color:${GRADE_COL[c.grade]||'inherit'}">${esc(c.grade)}</span></div>
    <div class="stRowB" style="margin-top:10px"><button class="btn gold" data-play="${i}">▶ เล่นต่อ</button><button class="btn ghost sm" data-del="${i}" aria-label="ลบ ${esc(c.name)}">✕ ลบ</button></div></div>`).join('');
  body(`<div class="stCard"><h3>เธอคือความผิดพลาดของวงล้อ</h3><p>ทุกจักรวาลส่งคนมาตามลบเธอ ปกปิดตัวตน แข็งแกร่งขึ้น และกำจัดผู้ตามล่าให้หมดก่อนที่พวกเขาจะเจอเธอ</p><div class="stWarn">💀 <b>ตายแล้วตายเลย:</b> แพ้ตายในด่าน เควส หรืออีเวนต์ไหนก็ตาม ตัวละครนั้นหายถาวรพร้อมทองและไอเทมทั้งหมด</div></div>${cards}
    ${D.chars.length<SLOTS?`<div class="stCard"><h3>➕ ตัวละครใหม่</h3><input class="stIn" id="stName" maxlength="24" placeholder="ตั้งชื่อตัวละคร" aria-label="ชื่อตัวละคร"><div class="stRowB"><button class="btn" id="stNew">🎡 หมุนสร้างตัวละคร</button></div><p class="muted" style="margin:8px 0 0">มีได้พร้อมกัน ${SLOTS} ตัว</p></div>`:`<div class="stCard" style="text-align:center"><h3>🔒 ช่องตัวละครเต็มแล้ว</h3><p class="muted" style="margin:0">มีได้พร้อมกัน ${SLOTS} ตัว ถ้าอยากสร้างตัวใหม่ ให้ลบตัวเดิมก่อน</p></div>`}
    ${D.dead.length?`<div class="stCard"><h3>🪦 สุสานผู้กล้า</h3>${D.dead.map(x=>`<p>${x.e} <b>${esc(x.n)}</b> <span class="muted">Lv.${x.lv} • ⭐${x.st} • ถูก ${esc(x.by)} โค่นที่ ${esc(x.at)}</span></p>`).join('')}</div>`:''}
    <p class="muted" style="font-size:12.5px;text-align:center">💾 เซฟอยู่ในเบราว์เซอร์เครื่องนี้เท่านั้น ล้างข้อมูลเบราว์เซอร์แล้วเซฟจะหาย</p>
    <div class="stRowB"><button class="btn ghost" id="stOut">🏠 กลับหน้าแรก</button></div>`);
  on('[data-play]',b=>{D.cur=+b.dataset.play;save();hub('map')});
  on('[data-del]',b=>{const c=D.chars[+b.dataset.del];if(!confirm(`ลบ "${c.name}" (Lv.${c.lv}) ถาวร?\n\nทอง ไอเทม และความคืบหน้าของตัวนี้จะหายหมด กู้คืนไม่ได้\nเศษมิติ สกิน และที่ซ่อนยังอยู่`)) return;D.chars=D.chars.filter(x=>x!==c);D.cur=0;save();toast(`ลบ ${esc(c.name)} แล้ว`,2000);home()});

  if($('#stNew')) $('#stNew').onclick=()=>create(($('#stName').value||'').trim()||'นักเดินทาง');
  $('#stOut').onclick=()=>{show('scrTitle');renderBoard()};
}
/* story wheels: stats stop at these tiers (ระดับตึก / ความเร็วเสียง / สูง / IQ 150), powers are ⚪ and 🔵 (🟣 only where a wheel has nothing lower), no "all powers" slot, no overpowered items */
const CAP0={str:4,spd:4,dur:4,sta:5,iq:6};
/* the item wheel only holds starter gear (our own pieces, ธรรมดา), and may still give nothing */
function starters(){
  const L=Object.keys(GEAR).map((b,i)=>{const it={b,r:0,c:1};return {label:GEAR[b].n,w:1,data:{starter:b,n:GEAR[b].n,e:'',d:gDesc(it),fx:gFx(it),w:5,cat:'start'},color:hsl({w:12,a:215,r:280}[GEAR[b].s],45,30+(i%2)*9),desc:`${gearSvg(it,72,'mid')}<b>${GEAR[b].n}</b> <span class="muted">ไอเทมเริ่มต้น • ${SLOT[GEAR[b].s][1]}</span><br>${gDesc(it)}`}});
  L.splice(5,0,{label:'ไม่ได้ไอเทม',w:4.5,data:{none:true},color:'#2b2b36',desc:'<b>ไม่ได้ไอเทม</b><br>เริ่มต้นมือเปล่า ค่อยไปหาเอาข้างหน้า'});
  return L;
}
const isItemW=cfg=>cfg.cat==='อาวุธ / ไอเทม';
function gentle(cfg){
  if(isItemW(cfg)) return starters();
  const k=STATK.find(k=>STATS[k].n===cfg.cat),L=cfg.items;if(k){const o=L.filter(x=>x.data<=CAP0[k]);return o.length?o:L}
  if(!L.some(x=>x.data&&LISTS[x.data.u])) return L;
  /* the power wheel: each kind keeps its share, with only its ordinary powers on it */
  return L.filter(x=>x.data.none).concat(Object.keys(LISTS).filter(u=>u!=='all').flatMap(u=>{const a=L.filter(x=>x.data.u===u),lo=a.some(x=>x.data.r<=1)?1:2,b=a.filter(x=>x.data.r<=lo),sum=q=>q.reduce((n,x)=>n+x.w,0),m=sum(a)/sum(b);return b.map(x=>({...x,w:x.w*m}))}));
}
async function create(name){
  runRng=null;rec=null;newState();state.name=name;pq.cur='📖 '+name;saveQ();renderQueue();renderSheet();
  /* the usual wheels without the over-the-top slots, so there is room to grow */
  const spin=wheel;wheel=cfg=>spin({...cfg,items:gentle(cfg),hint:isItemW(cfg)?'ไอเทมเริ่มต้น 1 ชิ้น... ถ้าโชคดี':cfg.hint});
  try{await buildCharacter()}finally{wheel=spin}
  /* starter gear goes on the hero as real equipment (a second piece for the same slot waits in the bag) */
  const eq={},bag=[];state.items=state.items.filter(t=>{if(!t.starter) return true;const p={...newItem(1),b:t.starter,r:0},s=GEAR[p.b].s;if(eq[s]) bag.push(p);else eq[s]=p;return false});
  const f=fighterFromState(),winny=state.traits.some(t=>t.win)||state.powers.some(p=>p.fx&&Object.keys(p.fx).some(k=>/^win/.test(k)));
  D.chars.push({full:true,name,e:f.e,race:f.race,grade:f.grade,base:f.base,src:f.src,disp:f.disp,winny,gold:100,bag,shop:null,usedRev:[],rbd:0,loop:0,lv:1,exp:0,free:0,pt:{},tr:{},tp:{},eq,st:{},ch:{}});
  D.cur=D.chars.length-1;save();
  const c=C();view('ตัวละครของคุณ','✨');rankSFX(c.grade);
  body(`<div class="stCard stBig"><div class="e">${face(c,96)}</div><h3>${esc(c.name)}</h3><p>${esc(c.race)} • ศักยภาพระดับ <b style="color:${GRADE_COL[c.grade]||'inherit'};font-size:22px">${esc(c.grade)}</b></p>
    <p>วงล้อหมุนพลาดหนึ่งครั้ง และเธอก็ลืมตาขึ้น ตอนนี้ทุกจักรวาลรู้แล้วว่ามีเธออยู่</p><div class="stWarn">💀 มีชีวิตเดียว! แพ้ = ตายถาวร</div><br><div class="stRowB"><button class="btn gold" id="stGo">📖 เริ่มเรื่องราว</button></div></div>`);
  $('#stGo').onclick=()=>hub('map');
}

/* ---------- hub ---------- */
let tab='map',selK='str',tAnim=0,clock=0,busy=false;
/* countdown labels: <span data-until="ms"> • the tab redraws itself when one runs out */
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function runClock(){clearInterval(clock);const L=[...document.querySelectorAll('#stTab [data-until]')];if(!L.length) return;
  clock=setInterval(()=>{if(!L[0].isConnected) return clearInterval(clock);let end=false;L.forEach(x=>{const d=+x.dataset.until-Date.now();x.textContent=mmss(d);if(d<=0) end=true});if(end&&!busy){clearInterval(clock);hub()}},500)}
function hub(t){
  tab=t||tab;cancelAnimationFrame(tAnim);const c=C();if(!c) return home();campHero(rKeys(c),[{r:topR(c)}],c.eq.w?[{m:GEARW[c.eq.w.b]}]:[],{hat:c.look&&c.look.hat,col:c.look&&c.look.color&&colOf(c)});   /* the hero sitting by the campfire */
  if(c.pend){const p=c.pend;c.pend=null;save();   /* the page was closed or reloaded during a fight: its result stands */
    if(p.dead) return die(c,p.by,`${p.at} (ปิดหน้ากลางไฟต์)`,{ev:Array.from({length:p.n},()=>({c:'turn'}))});setTimeout(()=>toast('⚠️ ปิดหน้ากลางไฟต์ — ไม่ได้รับรางวัลจากไฟต์นั้น',3500),300)}
  if(c.ev&&EV[c.ev.id]) return evView(c);   /* an event was left open: it's still waiting */
  /* the same tab drawn again (after a rep, a sale, a purchase …) keeps the page exactly where it was */
  const same=$('#scrStory').classList.contains('on')&&sec.dataset.tab===tab,M=$('main'),pos=[scrollX,scrollY,M.scrollTop],shY=($('.stSheet')||{}).scrollTop||0;
  busy=false;energy(c);
  if(c.day==null){c.day=Math.floor((c.act||0)/4)+1;if(c.th&&c.th.at==null) c.th.at=c.day+Math.max(1,Math.ceil((c.th.due-(c.act||0))/4))}   /* saves from before the sleep button counted actions */
  if(c.free){c.fq=(c.fq||0)+c.free*4;c.free=0}   /* old full points become ¼ points worth the same */
  {const f=formOf(c);if(c.form==null) c.form=f;else if(f>c.form){c.form=f;save();setTimeout(()=>toast(`✨ ร่างกายเปลี่ยนไป... <b>${FORM_N[f]}</b>!`,4000),300)}}
  pq.cur=`📖 ${c.name} Lv.${c.lv}`;saveQ();renderQueue();view('Story Mode','📖',same);
  const T=[['map','🗺️','ผจญภัย'],['quest','📜','เควส'],['train','💪','ฝึกฝน'],['bag','🎒','กระเป๋า'],['shop','⚔️','ร้านอาวุธ'],['food','🍜','ร้านอาหาร'],['base','🏠','ที่ซ่อน'],['luck','🎡','ร้านค้าโชค\u2060ชะตา']],cp=heroCp(c);
  body(`<div class="stHd stMe"><span class="fe">${face(c)}</span><b>${esc(c.name)}</b><div class="in"><div class="muted" style="font-size:13px">Lv.${c.lv}${c.lv>=LV_MAX?' (สูงสุดของต้นแบบ)':` • EXP ${c.exp}/${need(c.lv)}`} • พลังรบ ${cp} • 📅 วันที่ ${dayOf(c)}</div><div class="stBar"><i style="width:${c.lv>=LV_MAX?100:c.exp/need(c.lv)*100}%"></i></div><div class="muted" style="font-size:12px;margin-top:4px">⚡ พลังงานวันนี้ ${c.en}/${enMax(c)}</div><div class="stBar en" style="margin-top:2px"><i style="width:${c.en/enMax(c)*100}%"></i></div><div class="muted" style="font-size:12px;margin-top:4px">🕐 ${hhmm(clockM(c))} น. • ${dayPart(clockM(c))}</div><div class="stBar" style="margin-top:2px"><i style="width:${Math.max(2,clamp((clockM(c)-360)/1080,0,1)*100)}%;background:linear-gradient(90deg,#ffd8a8,#74c0fc 35%,#ffa94d 70%,#364fc7);background-size:${10000/Math.max(2,clamp((clockM(c)-360)/1080,0,1)*100)}% 100%"></i></div>${c.th?`<div class="muted" style="font-size:11px;margin-top:3px">⚠️ ศัตรูมาในอีก ${daysLeft(c.th)} วัน</div>`:''}<button class="btn ${c.en<EN_TRAIN?'gold stPulse':''}" id="stSleep" style="width:100%;margin-top:8px">🌙 นอนพัก — พลังงานเต็ม ${enMax(c)} • ไปวันที่ ${c.day+1}${c.en<EN_TRAIN?' (แรงหมดแล้ว!)':''}</button><div class="muted" style="font-size:12px;margin-top:4px" title="ยิ่งมีคนรู้ว่าเธออยู่ที่ไหน ผู้ตามล่ายิ่งมาบ่อย">🕵️ ร่องรอย ${Math.round(c.heat||0)}/100 • กำจัดผู้ตามล่าแล้ว ${c.kills||0}</div><div class="stBar ht" style="margin-top:2px"><i style="width:${c.heat||0}%"></i></div><div class="stRowB"><button class="btn ghost sm" id="stBack">↩ เปลี่ยนตัว</button><button class="btn ghost sm" id="stHelp" aria-label="คู่มือการเล่น" title="คู่มือการเล่น">?</button></div></div></div>
    <div class="stRail"><div class="stTabs" role="tablist">${T.map(([k,e,n])=>`<button data-t="${k}" role="tab" aria-selected="${k===tab}" class="${k===tab?'on':''}"><span>${e}</span>${n}${k==='train'&&c.en>=EN_TRAIN&&(c.cdT||0)<=Date.now()||k==='luck'&&dgHere(c)?'<i class="dot"></i>':''}</button>`).join('')}</div><div class="stCard stCur"><h4>Currency</h4><div><small>ทอง</small><span class="stGold">🪙 ${c.gold}</span></div><div><small>เศษมิติ</small>${shards(D.shard)}</div></div></div>
    <div id="stTab" style="display:flex;flex-direction:column;gap:12px"></div><button class="stFaceB" id="stFaceB" aria-label="ดูค่าพลังและความสามารถของตัวละคร">${face(c,44)}${c.fq?'<i class="dot"></i>':''}</button><aside class="stSheet" aria-label="ข้อมูลตัวละคร">${statCard(c)}${heroInfo(c)}</aside>`);
  $('.stSheet').scrollTop=shY;$('#stFaceB').onclick=sheetShow;
  on('[data-t]',b=>{tick();qOpen=false;hub(b.dataset.t)});on('[data-up]',b=>statUp(b.dataset.up));
  $('#stSleep').onclick=()=>sleep(c);$('#stHelp').onclick=()=>guide(c);$('#stBack').onclick=()=>{cancelAnimationFrame(tAnim);home()};
  ({map:tabMap,quest:tabQuest,train:tabTrain,bag:tabBag,shop:tabShop,food:tabFood,base:tabBase,luck:tabLuck})[tab](c);runClock();bgm(tab==='train'?AMB[selK+exTier(lvOf(c).lv[selK])]:{map:'bg-camp',bag:'bg-camp',base:'bg-camp',quest:'bg-guild',luck:dgHere(c)?'bg-luck':'bg-camp'}[tab]);   /* the weapon shop and the eatery stay quiet */
  sec.dataset.tab=tab;if(same){scrollTo({left:pos[0],top:pos[1],behavior:'instant'});M.scrollTop=pos[2]}
}
const put=h=>{$('#stTab').innerHTML=h};

function tabMap(c){
  const t=threat(c),nx=t&&t.k,tf=t&&thFoe(c,...t.k.split('-').map(Number));
  put((t?`<div class="stCard" style="border-color:#ff5468"><h3>⚠️ ผู้ตามล่ากำลังมา — อีก ${daysLeft(t)} วัน</h3><p>${tf.e} <b>${esc(tf.sn)}</b> • ${TH[t.v][0]}</p><div class="stRowB"><button class="btn ghost sm" data-s="${t.k}">📊 ดูข้อมูลศัตรู</button>${trapBtn(c)}<button class="btn sm" id="stAmb" ${c.en<EN_FIGHT?'disabled':''}>🏹 ดักตีก่อน<br>⚡ ${EN_FIGHT} • รางวัล +${Math.round(daysLeft(t)*AMB_UP*100)}%</button></div></div>`:'<div class="stCard"><h3>🌙 ไม่มีใครตามมาแล้ว</h3><p class="muted">ผ่านครบทุกด่านของต้นแบบแล้ว</p></div>')+CH.map(
(x,i)=>{const n=chStars(c,i),got=c.ch[i]||0,un=open(c,i,0);
    return `<div class="stCard"><h3>${un?'':'🔒 '}บทที่ ${i+1} — ${x.n}</h3><p class="muted">${x.d}</p>${x.st.map((S,s)=>{const k=stageKey(i,s),o=open(c,i,s);
      return `<button class="stStage${k===nx?' next':''}" data-s="${k}" ${o?'':'disabled'}><span class="no">${S.boss?'👑':`${i+1}-${s+1}`}</span><span class="nm">${o?S.n:'???'}<small>${o?`${foeOf(i,s).e} ${S.en}`:'ผ่านด่านก่อนหน้าก่อน'}</small></span>${star3(c.st[k]||0)}</button>`}).join('')}
      <div class="stRowB" style="margin-top:10px">${[6,12,18].map((q,j)=>`<button class="btn ghost sm" data-chest="${i}-${j}" ${n>=q&&got===j?'':'disabled'}>${got>j?'✅':n>=q?'🎁 รับ':'🔒'} ⭐${q}</button>`).join('')}<span class="muted" style="align-self:center;font-size:13px">สะสมแล้ว ⭐${n}/18</span></div></div>`}).join(''));
  wireTrap(c);if($('#stAmb')) $('#stAmb').onclick=()=>arrive(c,true);
  on('[data-s]',b=>{const [i,s]=b.dataset.s.split('-').map(Number);stage(c,i,s)});
  on('[data-chest]',b=>{const [i,j]=b.dataset.chest.split('-').map(Number);if((c.ch[i]||0)!==j||chStars(c,i)<[6,12,18][j]) return;
    if(C().bag.length>=BAG_MAX) return toast('🎒 กระเป๋าเต็ม ขายของก่อนนะ',2500);
    const it=newItem(i+1,[1,2,3][j]),g=[80,160,300][j];c.ch[i]=j+1;C().bag.push(it);C().gold+=g;D.shard+=5;save();rankSFX('S');toast(`${gearSvg(it,56)} ได้ <b style="color:${RR[it.r].c}">${GEAR[it.b].n} (${RR[it.r].n})</b> และ 🪙 ${g} ${shards(5)}`,4000);hub()});
}
/* both sides exactly as they'll stand when the fight starts (after copy / nullify / steal) */
function vsTable(c,en){
  const P=prepare(heroDef(c),foeDef(en),NO_ARENA),A=P.A,B=P.B,cell=(v,o,t)=>`<div class="${v>o?'hi':''}">${v>o?'▲ ':''}${t}</div>`;
  return `<div class="stVs"><div class="h" style="color:var(--a)">${c.e} คุณ</div><div></div><div class="h" style="color:var(--b)">${en.e} ${esc(en.sn)}</div>${cell(A.max,B.max,'HP '+A.max)}<div class="m">❤️</div>${cell(B.max,A.max,'HP '+B.max)}${STATK.map(q=>`${cell(A.lv[q],B.lv[q],esc(tierName(q,A.lv[q])))}<div class="m" title="${STATS[q].n}">${STATS[q].e}</div>${cell(B.lv[q],A.lv[q],esc(tierName(q,B.lv[q])))}`).join('')}</div>`;
}
const foeDef=en=>enemyDef(en);
function stage(c,i,s){
  const S=CH[i].st[s],en=thFoe(c,i,s),k=stageKey(i,s),pend=!c.st[k],mine=heroCp(c),fc=foeCp(en),R=reward(c,i,s,true);
  const vs=vsTable(c,en);
  put(`<div class="stCard stBig">${foePic(en,i+1)}<h3>${S.boss?'👑 บอส: ':''}${esc(S.n)}</h3><p>${esc(en.full)}</p><p class="muted">ท่าไม้ตาย: ${esc(en.ab)}<br>${esc(en.ad)}${S.boss?' • บอส HP +25%':''}</p>
    <h3 style="margin-top:12px">📊 เทียบค่าพลัง</h3>${vs}
    ${en.hard>0?`<p class="muted" style="font-size:13px">⚠️ คนนี้เอาจริงกว่าปกติ: HP x${+(HARD_HP**en.hard).toFixed(1)} • ดาเมจ x${+(HARD_DMG**en.hard).toFixed(1)}</p>`:''}<p>พลังรบ: คุณ <b>${mine}</b> • ศัตรู <b>${fc}</b></p><p>${star3(c.st[k]||0)}</p>
    <p class="muted">รางวัล: EXP ${R.exp} • 🪙 ${R.gold} • ${c.st[k]?'มีโอกาสได้ไอเทม':'ไอเทมแน่นอน 1 ชิ้น'}</p>
    <div class="stWarn" style="margin-bottom:10px">💀 ถ้าตาย ตัวละครนี้จะหายถาวร พร้อมทองและไอเทมทั้งหมด</div>
    <div class="stRowB">${pend?`<p class="syn" style="margin:0 0 6px">⏳ ศัตรูจะมาหาคุณเองในอีก ${c.th?daysLeft(c.th):0} วัน</p>`:`<button class="btn red" id="stFight" ${c.en<EN_FIGHT?'disabled':''}>⚔️ สู้อีกครั้ง (⚡ ${EN_FIGHT})</button>`}<button class="btn ghost" id="stNo">↩ กลับ</button></div></div>`);
  $('#stNo').onclick=()=>hub('map');if(!pend) $('#stFight').onclick=()=>{if(energy(c)<EN_FIGHT) return;spend(c,EN_FIGHT);save();fight(c,i,s,en)};$('#stTab').scrollIntoView({block:'start'});
}
function reward(c,i,s,win,early=0){const x=stIdx(i,s),again=!!c.st[stageKey(i,s)],m=(again?.5:1)*(win?1+AMB_UP*early:.2)   /* early = days they still had to walk when you ambushed them */,b=CH[i].st[s].boss?1.8:1;return {exp:Math.round((30+12*x)*b*m*(c.winny?1.25:1)),gold:win?Math.round((25+9*x)*b*m):0}}
/* 🐢 speeding up opens after a while too (each fight starts at x1) */
function lockSpeed(){
  const b=$('#speedBtn'),go=b.onclick,t0=Date.now(),left=()=>SPEED_AFTER-(Date.now()-t0);
  /* x1 ⇄ x2 any time; x4 and faster open after a while */
  const paint=()=>{const l=left();setSpeedLabel();if(l>0) b.textContent+=` • 🔒 x4 ใน ${Math.ceil(l/1000)} วิ`};
  b.onclick=()=>{if(left()>0){battleSpeed=battleSpeed===1?2:1;return paint()}go&&go()};
  paint();const iv=setInterval(()=>{paint();if(left()<=0) clearInterval(iv)},250);return ()=>{clearInterval(iv);b.onclick=go;b.style.opacity='';setSpeedLabel()};
}
/* ⏩ skip only opens after the fight has been on for a while (counts real time from its first moment) */
function lockSkip(){
  const b=$('#skipBtn'),go=b.onclick,t0=Date.now(),txt='⏩ ข้าม',left=()=>SKIP_AFTER-(Date.now()-t0);
  const paint=()=>{const l=left();b.textContent=l>0?`🔒 ข้ามได้ใน ${Math.ceil(l/1000)} วิ`:txt;b.style.opacity=l>0?.55:''};
  b.onclick=()=>{if(left()>0) return toast('ดูการต่อสู้ก่อนนะ เดี๋ยวก็ข้ามได้แล้ว',1500);go&&go()};
  paint();const iv=setInterval(()=>{paint();if(left()<=0) clearInterval(iv)},250);return ()=>{clearInterval(iv);b.textContent=txt;b.style.opacity=''};
}
/* a quest's way into the fight: the page zooms at you and goes dark, then the arena fades in (it opens underneath, right after this resolves) */
async function zoomIn(){
  const o=document.createElement('div'),t=$('#stTab'),q=t.getBoundingClientRect(),calm=reducedMotion();o.id='stDark';document.body.append(o);document.body.classList.add('stZoom');SFX.whoosh();
  const z=calm?null:t.animate([{transform:'none'},{transform:'scale(2.6)'}],{duration:750,easing:'cubic-bezier(.6,0,.9,.5)',fill:'forwards'});t.style.transformOrigin=`${innerWidth/2-q.left}px ${innerHeight/2-q.top}px`;
  o.animate([{opacity:0},{opacity:.25,offset:.4},{opacity:1}],{duration:700,fill:'forwards'});await new Promise(r=>setTimeout(r,780));
  if(z) z.cancel();document.body.classList.remove('stZoom');scrollTo({top:0,behavior:'instant'});
  setTimeout(()=>{o.animate([{opacity:1},{opacity:0}],{duration:600,easing:'ease-out',fill:'forwards'});setTimeout(()=>o.remove(),600)},120);
}
/* one fight in the ball arena. spar = nobody dies, so a rewind power isn't spent on it • zoom = no enemy splash, straight in */
async function duel(c,en,title,r,spar,place,zoom){
  /* a stand-in game state: the battle screen, the enemy splash and the ball colours read it */
  const prev=state,B=rawBase(c);
  state={name:c.name,races:raceS(c).map(r=>({...r,fx:{}})),base:B,traits:[],powers:[],items:[],boosts:srcOf(c).map(x=>({n:x.name,e:'',fx:x.fx})),round:0,results:[],usedRev:new Set(),rbdUses:0,lvl:1,exp:0,ballCol:colOf(c)};
  window.storySkin={k:rKeys(c),hat:c.look&&c.look.hat,col:c.look&&c.look.color&&colOf(c),img:window.pixSprite&&!(c.look&&c.look.face)?null:headImg(c),aura:c.look&&c.look.aura?skOf(c.look.aura).v:formOf(c)?natCol(c):null,foe:foeImg(en.sn)};
  document.body.style.setProperty('--stBg',bgUrl(place||'town'));
  document.body.classList.add('stFight');let res;const back=c.src.find(x=>x.fx&&x.fx.rbd);
  try{
    await (zoom?zoomIn():revealEnemy(r,en,false));
    do{
      /* the outcome is decided before the fight is shown: save it first, so reloading the page mid-fight can't undo a death */
      let cap=null;const sim0=simulate;simulate=(...a)=>cap=sim0(...a);let p;try{p=battle(heroDef(c),foeDef(en),NO_ARENA,title,back&&!spar?async()=>{   /* Return by Death: roll to rewind; each loop remembers more */
        const ch=reviveChance(c.rbd||0);c.rbd=(c.rbd||0)+1;const ok=await rbdScene(back.name,ch,en);if(ok) c.loop=(c.loop||0)+1;save();return ok}:null)}finally{simulate=sim0}
      if(cap&&!spar){c.pend={dead:died(cap)&&!back,by:{e:en.e,sn:en.sn},at:title,n:cap.ev.filter(e=>e.c==='turn').length};save()}
      $('#app').classList.add('nosheet');if(folkOf(en.sn)) $('#fB_e').innerHTML=svgBox(folkOf(en.sn)(),40);if(window.pixHead||c.look&&(c.look.face||c.look.hat)) $('#fA_e').innerHTML=face(c,40);
      const free=lockSkip(),fast=lockSpeed();try{res=await p}finally{free();fast()}c.pend=null;save();if(!spar) (res.used||[]).forEach(u=>{c.usedRev=c.usedRev||[];if(!c.usedRev.includes(u)) c.usedRev.push(u)});
    }while(res.rewound);
  }finally{state=prev;window.storySkin=null;document.body.classList.remove('stFight')}
  return res;
}
const died=res=>res.winner!=='A'&&!res.ev.some(e=>(e.t||'').startsWith('⏱️'));   /* out of time = you gave up and got away; anything else is death */
async function fight(c,i,s,en,amb){
  const S=CH[i].st[s],k=stageKey(i,s),first=!c.st[k];
  if(first) await talk(S.t);
  const res=await duel(c,en,`📖 ${S.boss?'บอส':`ด่าน ${i+1}-${s+1}`}: ${S.n}`,i+1,false,i?'night':'town');
  if(died(res)) return die(c,en,S.boss?`บอสบทที่ ${i+1}`:`ด่าน ${i+1}-${s+1}`,res);
  const win=res.winner==='A',R=reward(c,i,s,win,amb&&c.th?daysLeft(c.th):0),turns=res.ev.filter(e=>e.c==='turn').length,hp=clamp(res.A.hp/res.A.max,0,1);
  let st=0,it=null,full=false;const old=c.st[k]||0;
  if(win){winTraits(c,en);st=1+(hp>=.5?1:0)+(turns<=6?1:0);c.st[k]=Math.max(old,st);if(first||Math.random()<.45) it=newItem(i+1,first&&S.boss?2:0);if(it){if(C().bag.length<BAG_MAX) C().bag.push(it);else{full=true;C().gold+=Math.round(gPrice(it)*.3)}}}
  if(c.th&&c.th.k===k){if(win) c.th=null;else{c.th.at=c.day+2;if(!amb) c.th.tr=0}}C().gold+=R.gold;const lv0=c.lv,up=addExp(c,R.exp);if(win) heat(c,5);const sh=win?2*Math.max(0,st-old)+(first&&S.boss?10:0):0;D.shard+=sh;save();
  if(win&&first&&S.w) await talk(S.w);
  view(win?'ผ่านด่าน!':'ยังไม่สำเร็จ',win?'🏆':'💀');win?rankSFX(st===3?'S':'A'):rankSFX('D');
  body(`<div class="stCard stBig"><div class="e">${win?'🏆':'💪'}</div><h3>${win?S.n:'หมดแรง... แต่ยังหนีรอดมาได้'}</h3>${win?`<p style="font-size:30px;margin:0">${star3(st)}</p><p class="muted">เหลือ HP ${Math.round(hp*100)}% • ${turns} เทิร์น</p>`:''}
    <p>EXP <b>+${R.exp}</b>${R.gold?` • 🪙 <b>+${R.gold}</b>`:''}${sh?` • ${shards('+'+sh)}`:''}</p>${up?`<p class="syn" style="font-size:18px;font-weight:800">⬆️ LEVEL UP! Lv.${lv0} → Lv.${c.lv} <br><span style="font-size:14px">ได้แต้มอัป +${up*ptUp(c)}</span></p>`:''}</div>
    ${it?`<div class="stCard"><h3>🎁 ได้ไอเทม${full?' (กระเป๋าเต็ม ขายให้อัตโนมัติ)':''}</h3>${itemRow(it,full?'':`<button class="btn sm" id="stEq">ใส่เลย</button><button class="btn sm sell" id="stSl">ขาย 🪙 ${sellP(it)}</button>`)}</div>`:''}
    <div class="stRowB"><button class="btn" id="stRe">🔁 ${win?'เล่นซ้ำ':'สู้อีกครั้ง'}</button><button class="btn ghost" id="stHub">🗺️ กลับแผนที่</button></div>`);
  if($('#stSl')) $('#stSl').onclick=()=>{C().bag=C().bag.filter(x=>x.id!==it.id);C().gold+=sellP(it);save();$('#stSl').textContent='✅ ขายแล้ว';$('#stSl').disabled=$('#stEq').disabled=true};
  if($('#stEq')) $('#stEq').onclick=()=>{$('#stSl').disabled=true;equip(c,it.id);clip('equip');$('#stEq').textContent='✅ ใส่แล้ว';$('#stEq').disabled=true};
  $('#stRe').onclick=()=>{if(act(c,'map')) return;hub('map');stage(c,i,s)};$('#stHub').onclick=()=>act(c,'map')||hub('map');
  if(up) setTimeout(()=>SFX.sparkle(),300);
}

/* 💀 permadeath: the hero, their gold and everything they carried are gone */
function die(c,en,at,res){
  const turns=res.ev.filter(e=>e.c==='turn').length,n=stars(c),pic=doll(c);
  D.dead=[{e:c.e,n:c.name,lv:c.lv,st:n,by:en.sn,at,t:Date.now()},...D.dead].slice(0,10);D.chars=D.chars.filter(x=>x!==c);D.cur=0;save();
  pq.cur=null;saveQ();renderQueue();view('จบการเดินทาง','🪦');rankSFX('F');
  body(`<div class="stCard stBig"><div style="width:150px;margin:0 auto;filter:grayscale(1) brightness(.6)">${pic}</div><h3>💀 ${esc(c.name)} จากไปแล้ว</h3><p>ถูก ${en.e} <b>${esc(en.sn)}</b> โค่นที่ ${at} ในเทิร์นที่ ${turns}</p>
    <p class="muted">${esc(c.race)} • Lv.${c.lv} • ⭐ ${n} • ฝึกสำเร็จ ${Object.values(c.tr).reduce((a,b)=>a+b,0)} ขั้น<br>ชื่อถูกจารึกไว้ในสุสานผู้กล้า${Object.values(D.base).some(Boolean)?'<br>🏠 ที่ซ่อนยังอยู่ รอตัวละครคนต่อไป':''}</p><div class="stRowB"><button class="btn gold" id="stAg">🎡 สร้างตัวละครใหม่</button></div></div>`);
  $('#stAg').onclick=()=>{home();const x=$('#stName');if(x){x.scrollIntoView({block:'center'});x.focus()}};
}

/* ---------- 📜 quests: villagers, warriors and monster hunts, offered by how strong you are ----------
   rank = your พลังรบ. A quest keeps the stats it was posted with, so getting stronger always helps */
const RK=[['F',0],['E',130],['D',180],['C',240],['B',310],['A',390],['S',480],['SS',580]],rankOf=cp=>{let i=0;while(i<RK.length-1&&cp>=RK[i+1][1]) i++;return i};
const RKC=['#adb5bd','#ff922b','#c08552','#51cf66','#4dabf7','#cc5de8','#ffc83d','#ff6b6b'];
/* p = leaning of strength / speed / durability; team = how many balls; min = lowest rank they show up at */
const MON=[
  {n:'สไลม์เขียว',e:'🟢',c:'#51cf66',p:[-.5,-.5,1],ab:'เมือกเหนียว',ad:'โอกาสทำมึน 8%',fx:{stun:.08},team:3,min:0,why:'กินผักในไร่จนเกลี้ยง'},
  {n:'หนูยักษ์',e:'🐀',c:'#adb5bd',p:[0,.5,-.5],ab:'กัดรัว',ad:'ตีซ้ำ 12%',fx:{extraHit:.12},team:4,min:0,why:'บุกโกดังเก็บข้าวทุกคืน'},
  {n:'หมาป่าดง',e:'🐺',c:'#748ffc',p:[0,1,-1],ab:'ล่าเป็นฝูง',ad:'ตีซ้ำ 15%',fx:{extraHit:.15},team:3,min:0,why:'ดักทำร้ายคนเดินทาง'},
  {n:'ก็อบลินโจร',e:'👺',c:'#e8590c',p:[.5,.5,-1],ab:'แทงข้างหลัง',ad:'คริติคอล +10%',fx:{crit:.1},team:3,min:1,why:'ปล้นเกวียนสินค้า'},
  {n:'หมีภูเขา',e:'🐻',c:'#a0673a',p:[1,-1,.5],ab:'อุ้งเท้ายักษ์',ad:'ดาเมจ +12%',fx:{dmg:1.12},min:1,why:'ลงมาอาละวาดใกล้หมู่บ้าน'},
  {n:'ทหารโครงกระดูก',e:'💀',c:'#f1f3f5',p:[.5,0,-.5],ab:'ไม่รู้จักเจ็บ',ad:'สวนกลับ 10%',fx:{reflect:.1},team:2,min:2,why:'ลุกขึ้นจากสุสานเก่า',w:'ดาบสนิม'},
  {n:'โกเลมหิน',e:'🗿',c:'#868e96',p:[.5,-1.5,1.5],ab:'ผิวหินผา',ad:'ลดดาเมจ 12%',fx:{reduce:.12},min:3,why:'ขวางทางเข้าเหมือง'},
  {n:'ปีศาจเงา',e:'👿',c:'#7048e8',p:[.5,1,-1],ab:'หลอมรวมกับเงา',ad:'หลบ +12%',fx:{dodge:.12},min:4,why:'ลักพาตัวชาวบ้านไปทีละคน'},
  {n:'ไวเวิร์น',e:'🐲',c:'#e03131',p:[1,.5,0],ab:'ลมหายใจเพลิง',ad:'ไฟเผาต่อเนื่อง',fx:{burn:.03,dotName:'ไฟไวเวิร์น'},min:5,why:'เผาทุ่งนาราบเป็นหน้ากลอง'},
  {n:'อัศวินมรณะ',e:'💀',c:'#5f3dc4',p:[.5,0,.5],ab:'ดาบสาปมรณะ',ad:'คริติคอล +15% • เจาะเกราะ 15%',fx:{crit:.15,pierce:.15},min:5,why:'ขี่ม้าผีออกล่าทุกคืนเดือนมืด'},
  {n:'ไคเมร่าสามหัว',e:'🦁',c:'#f08c00',p:[1,0,.5],ab:'สามหัวสามธาตุ',ad:'ตีซ้ำ 20% • ไฟเผาต่อเนื่อง',fx:{extraHit:.2,burn:.03,dotName:'ไฟไคเมร่า'},min:5,why:'ฉีกกองคาราวานจนไม่เหลือซาก'},
  {n:'ลิชราชันย์',e:'☠️',c:'#3bc9db',p:[.5,0,0],ab:'สูบวิญญาณ',ad:'ดูดเลือด 15% • ตรึงวิญญาณ 10%',fx:{lifesteal:.15,stun:.1},min:6,why:'ปลุกคนตายทั้งสุสานให้ลุกขึ้นมาเดิน'},
  {n:'คราเคนทะเลลึก',e:'🦑',c:'#9c36b5',p:[1,-.5,1],ab:'หนวดพันรัด',ad:'รัด 15% • ลดดาเมจ 10%',fx:{stun:.15,reduce:.1},min:6,why:'ลากเรือทั้งลำลงก้นทะเล'},
  {n:'อสูรกลืนดาว',e:'🌑',c:'#1c1f3a',p:[1,.5,1],ab:'อ้าปากกลืนแสง',ad:'ดาเมจ +20% • ฟื้น HP 4%/เทิร์น',fx:{dmg:1.2,regen:.04},min:7,why:'ดวงดาวบนฟ้าหายไปทีละดวง'}
];
const WAR=[
  {n:'เรน นักดาบพเนจร',e:'🧑‍🦰',w:'ดาบพเนจร',p:[.5,.5,-1],ab:'เพลงดาบสายลม',ad:'คริติคอล +10%',fx:{crit:.1},say:'ดาบของฉันไม่ได้ออกจากฝักมานาน มาประลองกันหน่อยไหม?'},
  {n:'บรูโน่ หมัดเหล็ก',e:'🧔',p:[1,-.5,0],ab:'หมัดเหล็กทะลวง',ad:'เจาะเกราะ 15%',fx:{pierce:.15},say:'ฮ่า! ร่างกายแบบนี้เหรอจะสู้ฉัน? เข้ามา!'},
  {n:'โคล ทหารรับจ้าง',e:'👨‍✈️',w:'ขวานศึก',p:[.5,-.5,.5],ab:'ขวานผ่าโล่',ad:'ดาเมจ +10%',fx:{dmg:1.1},say:'ฉันกำลังหาคนฝีมือดีไปทำงาน พิสูจน์ให้ดูหน่อย'},
  {n:'ไอริส หอกเงิน',e:'👩‍🦳',w:'หอกเงิน',p:[0,1,-.5],ab:'แทงสายฟ้า',ad:'ตีก่อนเสมอ',fx:{first:true},say:'ระยะห่างคือทุกอย่าง เธอจะเข้าถึงตัวฉันได้ไหม?'},
  {n:'เฒ่าโกเรน อดีตแม่ทัพ',e:'👴',w:'ค้อนศึก',p:[.5,-1,1],ab:'กำแพงแม่ทัพ',ad:'ลดดาเมจ 10%',fx:{reduce:.1},say:'หนุ่มสาวสมัยนี้มันเหยาะแหยะ มา ข้าจะสอนให้!'}
];
const WORK=[
  {n:'ทุบหินเปิดทางเข้าเหมือง',k:'str',sc:2,g:'👷|หัวหน้าคนงานเหมือง',d:'หินก้อนเบ้อเริ่มขวางทางอยู่ ช่วยทุบที!'},{n:'ส่งจดหมายด่วน',k:'spd',sc:0,g:'📮|บุรุษไปรษณีย์',d:'ต้องถึงก่อนพระอาทิตย์ตกดิน!'},
  {n:'ลองกับดักท่อนซุงของกองยาม',k:'dur',sc:1,g:'💂|หัวหน้ายาม',d:'อยากรู้ว่าแรงพอไหม ขอคนอึดๆ มาลองยืนรับหน่อย'},{n:'ว่ายน้ำไปเก็บอวน',k:'sta',sc:2,g:'🎣|ลุงชาวประมง',d:'เรือรั่ว แต่อวนยังลอยอยู่กลางทะเลเลย ระวังฉลามด้วยนะ'},{n:'เตรียมบทเรียนให้เด็กในหมู่บ้าน',k:'iq',sc:0,g:'👧|หนูมะลิ',d:'พี่ช่วยสอนการบ้านหน่อยได้ไหมคะ?'}
];
/* ---------- drawn people, monsters and things (SVG, centred on 0,0, about 100 wide) ---------- */
/* o: s skin • h hair colour • hs hair style (short long bald bun hood helm) • b beard colour • c clothes • x extra drawing on top */
function human(o){const s=o.s||'#f0c29a',h=o.h||'#4a2f1d',c=o.c||'#3f5f86',k=o.hs||'short';
  const back={long:`<path d="M-27 -14Q-34 30 -24 36H24Q34 30 27 -14Z" fill="${h}" ${OL}/>`,bun:`<circle cy="-42" r="11" fill="${h}" ${OL}/>`,hood:`<path d="M0 -48Q-42 -40 -34 30H34Q42 -40 0 -48Z" fill="${c}" ${OL}/>`}[k]||'';
  const top={short:`<path d="M-25 -10Q-30 -42 0 -42Q30 -42 25 -10Q18 -24 4 -25Q-12 -26 -16 -18Q-22 -18 -25 -10Z" fill="${h}" ${OL}/>`,long:`<path d="M-26 -4Q-32 -43 0 -43Q32 -43 26 -4Q20 -26 2 -28Q-18 -26 -26 -4Z" fill="${h}" ${OL}/>`,bun:`<path d="M-25 -8Q-28 -38 0 -39Q28 -38 25 -8Q16 -26 0 -27Q-16 -26 -25 -8Z" fill="${h}" ${OL}/>`,hood:`<path d="M-27 6Q-30 -36 0 -38Q30 -36 27 6Q24 -24 0 -26Q-24 -24 -27 6Z" fill="${c}" ${OL}/>`,helm:`<path d="M-28 -4Q-30 -44 0 -45Q30 -44 28 -4L20 -14H-20Z" fill="#aab3bf" ${OL}/><path d="M-3 -44h6v30h-6Z" fill="#dfe5ea" ${OL}/>`,bald:''}[k]||'';
  return `${back}<path d="M-44 50Q-42 22 -14 20H14Q42 22 44 50Z" fill="${c}" ${OL}/><path d="M-9 12h18v12q-9 7-18 0Z" fill="${s}" ${OL}/><ellipse cy="-6" rx="24" ry="27" fill="${s}" ${OL}/><circle cx="-24" cy="-4" r="4.6" fill="${s}" ${OL}/><circle cx="24" cy="-4" r="4.6" fill="${s}" ${OL}/>${eye(-9,-5,3)}${eye(9,-5,3)}${ln(o.mad?'M-15 -14l10 4 M15 -14l-10 4':'M-14 -13q5-3 9 0 M14 -13q-5-3 -9 0',2.4,h)}${ln('M0 -3q3 5 -1 6',1.4,'#0005')}${ln(o.mad?'M-7 11q7-4 14 0':'M-7 9q7 6 14 0',2)}${o.b?`<path d="M-24 0Q-26 34 0 36Q26 34 24 0Q18 8 8 7Q0 4 -8 7Q-18 8 -24 0Z" fill="${o.b}" ${OL}/>${ln('M-6 14q6 4 12 0',2)}`:''}${top}${o.x||''}`}
const dragon=(a,b)=>`<path d="M-22 -26L-40 -48L-32 -14Z M22 -26L40 -48L32 -14Z" fill="#f1e3c6" ${OL}/><path d="M0 -38Q-34 -36 -34 -8Q-34 8 -20 14Q-16 40 0 42Q16 40 20 14Q34 8 34 -8Q34 -36 0 -38Z" fill="${a}" ${OL}/><path d="M-18 14Q0 6 18 14Q14 38 0 40Q-14 38 -18 14Z" fill="${b}" ${OL}/><path d="M-24 -14L-6 -6L-10 0Q-20 0 -24 -14Z M24 -14L6 -6L10 0Q20 0 24 -14Z" fill="#ffd43b" ${OL}/><path d="M-13 -9l1 7M13 -9l-1 7" stroke="#111" stroke-width="2.4"/><circle cx="-6" cy="20" r="2"/><circle cx="6" cy="20" r="2"/><path d="M-12 30l3 7 3-6 6 7 6-7 3 6 3-7" fill="#fff" ${OL}/><path d="M0 -38l-5 12h10Z M0 -24l-4 9h8Z" fill="${b}" ${OL}/>`;
const FOLK={
  'สไลม์เขียว':()=>`<path d="M-40 32Q-46 -10 -20 -26Q-6 -38 4 -34Q34 -30 40 8Q44 32 34 36Q0 42 -34 38Z" fill="#40c057" ${OL}/><path d="M-26 -6Q-22 -22 -6 -26" stroke="#d3f9d8" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="22" cy="20" r="5" fill="#8ce99a"/><circle cx="-24" cy="22" r="3.4" fill="#8ce99a"/>${eye(-10,2,5)}${eye(12,2,5)}${ln('M-8 16Q2 25 12 16',3)}`,
  'หนูยักษ์':()=>`<circle cx="-27" cy="-24" r="16" fill="#8d95a0" ${OL}/><circle cx="27" cy="-24" r="16" fill="#8d95a0" ${OL}/><circle cx="-27" cy="-24" r="9" fill="#e7a3ad"/><circle cx="27" cy="-24" r="9" fill="#e7a3ad"/><path d="M0 -30Q-34 -26 -30 6Q-22 30 0 42Q22 30 30 6Q34 -26 0 -30Z" fill="#a5adb8" ${OL}/><circle cx="-12" cy="-6" r="5" fill="#c92a2a" ${OL}/><circle cx="12" cy="-6" r="5" fill="#c92a2a" ${OL}/><ellipse cy="22" rx="7" ry="5" fill="#ff8fa3" ${OL}/><path d="M-6 32h5v10h-5Z M1 32h5v10h-5Z" fill="#fff" ${OL}/>${ln('M-12 22l-26 -4 M-12 26l-25 5 M12 22l26 -4 M12 26l25 5',1.4)}`,
  'หมาป่าดง':()=>`<path d="M-30 -8L-34 -46L-10 -28Z M30 -8L34 -46L10 -28Z" fill="#4b5878" ${OL}/><path d="M0 -32Q-28 -30 -36 0L-24 10L-26 20L-12 22Q-8 42 0 44Q8 42 12 22L26 20L24 10L36 0Q28 -30 0 -32Z" fill="#5f7097" ${OL}/><path d="M0 -8Q-14 0 -13 20Q-8 38 0 40Q8 38 13 20Q14 0 0 -8Z" fill="#dbe2f0" ${OL}/><path d="M-24 -8L-7 0L-14 4Z M24 -8L7 0L14 4Z" fill="#ffd43b" ${OL}/><path d="M-6 14h12l-6 8Z" fill="#14151f"/><path d="M-9 28l3 7 3-6 3 6 3-6 3 6 3-7" fill="#fff" ${OL}/>`,
  'ก็อบลินโจร':()=>`<path d="M-24 -6L-50 -18L-28 12Z M24 -6L50 -18L28 12Z" fill="#7fae3f" ${OL}/><path d="M0 -34Q-28 -32 -27 0Q-24 34 0 38Q24 34 27 0Q28 -32 0 -34Z" fill="#8dbf47" ${OL}/><path d="M-30 -12Q-28 -44 0 -45Q28 -44 30 -12Q0 -26 -30 -12Z" fill="#7a3b1e" ${OL}/><path d="M-19 -6q9-6 14 4q-9 4-14-4Z M19 -6q-9-6 -14 4q9 4 14-4Z" fill="#ffe066" ${OL}/><circle cx="-11" cy="-3" r="2"/><circle cx="11" cy="-3" r="2"/><path d="M0 0q9 12 -2 15q-7 -1 -3 -5" fill="#6f9a34" ${OL}/><path d="M-15 20Q0 32 15 20Q12 34 0 34Q-12 34 -15 20Z" fill="#3a1010" ${OL}/><path d="M-9 23l2 6 3-5Z M9 23l-2 6-3-5Z" fill="#fff"/>`,
  'หมีภูเขา':()=>`<circle cx="-25" cy="-27" r="12" fill="#7a4a26" ${OL}/><circle cx="25" cy="-27" r="12" fill="#7a4a26" ${OL}/><circle cx="-25" cy="-27" r="6" fill="#c08a5a"/><circle cx="25" cy="-27" r="6" fill="#c08a5a"/><ellipse cy="2" rx="37" ry="37" fill="#8a5730" ${OL}/><ellipse cy="16" rx="18" ry="15" fill="#d3a06c" ${OL}/>${eye(-15,-7,4)}${eye(15,-7,4)}${ln('M-23 -17l13 5 M23 -17l-13 5',4,'#4a2a12')}<ellipse cy="8" rx="7" ry="5" fill="#1a1010"/><path d="M-10 19q10 5 20 0q-2 10-10 10t-10-10Z" fill="#5c1a1a" ${OL}/><path d="M-7 20l2 5 3-4Z M7 20l-2 5-3-4Z" fill="#fff"/>`,
  'ทหารโครงกระดูก':()=>`<path d="M0 -30Q-28 -28 -27 0Q-26 14 -15 17V34H15V17Q26 14 27 0Q28 -28 0 -30Z" fill="#eef1f5" ${OL}/><ellipse cx="-11" cy="0" rx="8" ry="9" fill="#14151f"/><ellipse cx="11" cy="0" rx="8" ry="9" fill="#14151f"/><circle cx="-11" r="2.6" fill="#74c0fc"/><circle cx="11" r="2.6" fill="#74c0fc"/><path d="M0 8l-4 8h8Z" fill="#14151f"/>${ln('M-14 24h28 M-8 19v14 M0 19v14 M8 19v14',2)}<path d="M-31 -8Q-32 -44 0 -45Q32 -44 31 -8L22 -14H-22Z" fill="#6f7a86" ${OL}/><path d="M-3 -45h6v32h-6Z" fill="#b8c1cb" ${OL}/><path d="M0 -45q16 -8 26 2q-14 -1 -20 6Z" fill="#c92a2a" ${OL}/>`,
  'โกเลมหิน':()=>`<path d="M-46 48L-40 22L-18 16H18L40 22L46 48Z" fill="#5f6670" ${OL}/><path d="M-28 -34L4 -42L30 -30L36 2L24 26H-22L-36 4Z" fill="#868e96" ${OL}/><path d="M-28 -34L-10 -20L4 -42 M-10 -20L-36 4 M30 -30L18 -14L36 2 M18 -14L-10 -20" stroke="#4d545c" stroke-width="2" fill="none"/><path d="M-22 -8h15v8h-15Z M8 -8h15v8h-15Z" fill="#ffa94d" ${OL}><animate attributeName="fill" values="#ffa94d;#ffe066;#ffa94d" dur="2s" repeatCount="indefinite"/></path><path d="M-14 12H16V19H-14Z" fill="#343a40" ${OL}/><path d="M-30 -34q8 -8 18 -4q-6 6 -18 4Z M20 -33q10 -4 13 5q-9 2 -13 -5Z" fill="#69a84f" ${OL}/>`,
  'ปีศาจเงา':()=>`<path d="M0 -48Q-8 -34 -22 -40Q-20 -26 -36 -22Q-28 -8 -42 6Q-30 12 -36 28Q-22 28 -18 44Q-6 34 0 48Q6 34 18 44Q22 28 36 28Q30 12 42 6Q28 -8 36 -22Q20 -26 22 -40Q8 -34 0 -48Z" fill="#241243" stroke="#7048e8" stroke-width="2.4"/><path d="M-26 -10Q-10 -10 -6 4Q-20 6 -26 -10Z M26 -10Q10 -10 6 4Q20 6 26 -10Z" fill="#e599f7"><animate attributeName="opacity" values="1;.5;1" dur="1.6s" repeatCount="indefinite"/></path><path d="M-18 16Q0 26 18 16Q10 32 0 32Q-10 32 -18 16Z" fill="#cc5de8"/><path d="M-12 18l4 7 4-5 4 6 4-6 4 5 4-7" fill="#241243"/>`,
  'ไวเวิร์น':()=>dragon('#c92a2a','#ffa07a'),'แม่มังกรเฝ้ารัง':()=>dragon('#e8790c','#ffe0a3'),
  'เจ้าหน้าที่สมาคม':()=>human({s:'#f7d3b5',h:'#a0673a',hs:'bun',c:'#2f7d5b'}),'พ่อค้าใหญ่แห่งตลาด':()=>human({s:'#e0a983',h:'#3b2314',b:'#3b2314',c:'#c08552'}),
  'นายทหารแห่งกองทัพหลวง':()=>human({s:'#e0a983',hs:'helm',b:'#4a2f1d',c:'#7f1d1d'}),'อัศวินผู้บัญชาการ':()=>human({s:'#f0c29a',hs:'helm',c:'#364fc7'}),'นักบวชแห่งวิหาร':()=>human({s:'#f7d3b5',hs:'hood',c:'#f1f3f5'}),
  'แม่ทัพใหญ่':()=>human({s:'#c98f63',hs:'helm',b:'#e9ecef',c:'#c92a2a',mad:1}),'จอมเวทย์ราชสำนัก':()=>human({s:'#e3b18a',hs:'hood',b:'#e9ecef',c:'#5f3dc4'}),
  'ราชินีแห่งอาณาจักร':()=>human({s:'#f7d3b5',h:'#d9b36c',hs:'long',c:'#862e9c',x:`<path d="M-16 -38l6 -12 5 9 5 -12 5 12 5 -9 6 12Z" fill="#ffd43b" stroke="#10121c" stroke-width="1"/>`}),
  'อัศวินมรณะ':()=>`<path d="M-40 50Q-38 18 -16 14H16Q38 18 40 50Z" fill="#2b2140" ${OL}/><path d="M0 -46Q-30 -44 -30 -8Q-28 22 0 30Q28 22 30 -8Q30 -44 0 -46Z" fill="#4b4566" ${OL}/><path d="M0 -46V30" stroke="#2b2140" stroke-width="3"/><path d="M-24 -12H24L20 -2H-20Z" fill="#0b0b14" ${OL}/><circle cx="-10" cy="-7" r="3.2" fill="#b197fc"><animate attributeName="opacity" values="1;.4;1" dur="1.6s" repeatCount="indefinite"/></circle><circle cx="10" cy="-7" r="3.2" fill="#b197fc"><animate attributeName="opacity" values="1;.4;1" dur="1.6s" repeatCount="indefinite"/></circle><path d="M-30 -30L-44 -48L-24 -38Z M30 -30L44 -48L24 -38Z" fill="#6c6390" ${OL}/><path d="M34 50L46 -20L50 -18L40 50Z" fill="#adb5bd" ${OL}/><path d="M38 -6H54" stroke="#5f3dc4" stroke-width="4"/>`,
  'ไคเมร่าสามหัว':()=>`<path d="M-40 40Q-44 0 -16 -6H16Q44 0 40 40Z" fill="#c77d22" ${OL}/><circle cx="-26" cy="-16" r="15" fill="#5c7a3a" ${OL}/><path d="M-36 -26L-40 -40L-28 -30Z M-18 -28L-14 -42L-24 -32Z" fill="#e9ecef" ${OL}/><circle cx="-30" cy="-18" r="2.6" fill="#ffe066"/><circle cx="-21" cy="-18" r="2.6" fill="#ffe066"/><circle cx="26" cy="-16" r="15" fill="#2f9e44" ${OL}/><path d="M26 -2Q34 2 40 -4" stroke="#10121c" stroke-width="2" fill="none"/><circle cx="21" cy="-19" r="2.6" fill="#ff6b6b"/><circle cx="30" cy="-19" r="2.6" fill="#ff6b6b"/><path d="M0 -40Q-24 -40 -22 -14Q-18 6 0 8Q18 6 22 -14Q24 -40 0 -40Z" fill="#f08c00" ${OL}/><path d="M0 -50Q-30 -48 -28 -20Q-34 -38 -18 -46Z M0 -50Q30 -48 28 -20Q34 -38 18 -46Z" fill="#a85d12" ${OL}/>${eye(-8,-22)}${eye(8,-22)}<path d="M-10 -4Q0 4 10 -4L6 0L2 -3L-2 0L-6 -3Z" fill="#fff" ${OL}/><path d="M-16 8Q0 18 16 8" stroke="#ff922b" stroke-width="5" fill="none"/>`,
  'ลิชราชันย์':()=>`<path d="M0 -24Q-44 -20 -40 50H40Q44 -20 0 -24Z" fill="#1b2a3a" ${OL}/><path d="M0 -42Q-24 -40 -23 -12Q-20 10 0 14Q20 10 23 -12Q24 -40 0 -42Z" fill="#e9ecef" ${OL}/><ellipse cx="-9" cy="-16" rx="6.5" ry="7.5" fill="#0b0d16"/><ellipse cx="9" cy="-16" rx="6.5" ry="7.5" fill="#0b0d16"/><circle cx="-9" cy="-16" r="2.6" fill="#3bc9db"/><circle cx="9" cy="-16" r="2.6" fill="#3bc9db"/><path d="M-3 -4L0 -9L3 -4Z" fill="#0b0d16"/><path d="M-10 4h20 M-6 1v6 M-2 1v6 M2 1v6 M6 1v6" stroke="#10121c" stroke-width="1.6"/><path d="M-24 -40L-18 -54L-10 -44L0 -58L10 -44L18 -54L24 -40Z" fill="#ffd43b" ${OL}/><circle cx="0" cy="-48" r="3" fill="#3bc9db"/><path d="M-46 10L-38 50" stroke="#868e96" stroke-width="4"/><circle cx="-47" cy="6" r="7" fill="#3bc9db" opacity=".8"><animate attributeName="r" values="6;8;6" dur="1.4s" repeatCount="indefinite"/></circle>`,
  'คราเคนทะเลลึก':()=>`${[-34,-20,-6,8,22,36].map((x,i)=>`<path d="M${x*.6} 10Q${x} 30 ${x*1.1} 46Q${x*1.3+(i%2?8:-8)} 50 ${x*1.2} 38" stroke="#862e9c" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M${x*.6} 10Q${x} 30 ${x*1.1} 46" stroke="#e599f7" stroke-width="2" stroke-dasharray="1 5" fill="none"/>`).join('')}<path d="M0 -50Q-34 -46 -30 -6Q-26 16 0 18Q26 16 30 -6Q34 -46 0 -50Z" fill="#9c36b5" ${OL}/><path d="M-12 -40Q-4 -46 6 -42" stroke="#e599f7" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="-12" cy="-6" rx="7" ry="9" fill="#ffe066" ${OL}/><ellipse cx="12" cy="-6" rx="7" ry="9" fill="#ffe066" ${OL}/><rect x="-13.5" y="-12" width="3" height="12" rx="1.5" fill="#111"/><rect x="10.5" y="-12" width="3" height="12" rx="1.5" fill="#111"/>`,
  'อสูรกลืนดาว':()=>`<circle r="48" fill="#3b2a7a" opacity=".35"><animate attributeName="r" values="44;50;44" dur="2.4s" repeatCount="indefinite"/></circle>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M0 0L${Math.cos(i*.785)*50} ${Math.sin(i*.785)*50}" stroke="#5f3dc4" stroke-width="3" opacity=".6"/>`).join('')}<circle r="36" fill="#14102b" ${OL}/><path d="M-24 6Q0 34 24 6Q12 14 0 14Q-12 14 -24 6Z" fill="#ff6b6b" ${OL}/><path d="M-22 7l4 7 3-5 3 6 3-6 3 6 3-6 3 6 3-5 4-3" fill="#fff" stroke="#10121c" stroke-width="1"/><path d="M-26 -14Q-14 -22 -4 -10Q-16 -4 -26 -14Z M26 -14Q14 -22 4 -10Q16 -4 26 -14Z" fill="#ffd43b" ${OL}/><circle cx="-14" cy="-12" r="2.4" fill="#10121c"/><circle cx="14" cy="-12" r="2.4" fill="#10121c"/>${[[-30,-34],[34,-30],[-38,26],[30,34]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#fff3bf"/>`).join('')}`,
  'ผู้พิพากษาแห่งมิติ':()=>`<path d="M0 -48Q-40 -40 -38 48H38Q40 -40 0 -48Z" fill="#f4f1e4" ${OL}/><path d="M0 -36Q-24 -32 -23 6Q-18 30 0 34Q18 30 23 6Q24 -32 0 -36Z" fill="#1b1d2c" ${OL}/><path d="M0 -28Q-18 -26 -17 4Q-12 22 0 26Q12 22 17 4Q18 -26 0 -28Z" fill="#ffd76a" ${OL}/><path d="M-13 -6h9v3h-9Z M4 -6h9v3h-9Z" fill="#1b1d2c"/>${ln('M0 -26V24',1.6,'#b8860b')}<path d="M0 -46V-36 M-14 -40H14 M-14 -40l-5 9h10Z M14 -40l-5 9h10Z" stroke="#b8860b" stroke-width="2.2" fill="#ffd43b"/>`,
  'หน่วยเก็บกวาดมิติ':()=>`<path d="M-44 50Q-40 24 -14 22H14Q40 24 44 50Z" fill="#2b2f45" ${OL}/><path d="M0 -42Q-32 -40 -31 -4Q-30 26 0 34Q30 26 31 -4Q32 -40 0 -42Z" fill="#3b405c" ${OL}/><path d="M-26 -12H26L22 4H-22Z" fill="#0b0d16" ${OL}/><path d="M-20 -5H20" stroke="#ff4d5e" stroke-width="4.4" stroke-linecap="round"><animate attributeName="stroke-dasharray" values="4 60;40 0;4 60" dur="2.2s" repeatCount="indefinite"/></path>${ln('M-10 14h20 M-8 20h16',2,'#7d86a8')}<path d="M-4 -42h8v18h-8Z" fill="#ff8787" ${OL}/>`,
  'นักรบหน้ากากไร้ชื่อ':()=>human({s:'#d9b08c',h:'#1f1f2e',hs:'long',c:'#3a1f55',x:`<path d="M-22 -20Q0 -30 22 -20Q24 10 0 22Q-24 10 -22 -20Z" fill="#f8f9fa" ${OL}/><path d="M0 -26Q22 -28 22 -20Q24 10 0 22Z" fill="#b14fd8" ${OL}/><path d="M-15 -7q7 -5 11 2q-7 4 -11 -2Z M15 -7q-7 -5 -11 2q7 4 11 -2Z" fill="#111"/>`}),
  'โจรป่า':()=>human({s:'#d7a077',h:'#5b2c12',c:'#6a4a24',mad:1,x:`<path d="M-24 0Q0 8 24 0L16 24Q0 32 -16 24Z" fill="#c92a2a" ${OL}/><path d="M-26 -16Q0 -26 26 -16L25 -24Q0 -34 -25 -24Z" fill="#c92a2a" ${OL}/>`}),
  'หีบปีศาจ':()=>`<path d="M-40 -6Q-40 -36 0 -36Q40 -36 40 -6Z" fill="#8a5a33" ${OL}/><path d="M-40 8H40V40H-40Z" fill="#7a4a26" ${OL}/><path d="M-38 -6H38V10H-38Z" fill="#2a0a12"/><path d="M-38 -6l6 10 6-10 6 10 6-10 6 10 7-10 6 10 6-10 6 10 6-10 6 10 6-10 6 10 4-10Z M-38 10l6-8 6 8 6-8 6 8 6-8 7 8 6-8 6 8 6-8 6 8 6-8 6 8 6-8 4 8Z" fill="#fff" ${OL}/><path d="M-6 4q10 14 24 18q-2 10 -14 6q-10 -6 -12 -22Z" fill="#ff6b81" ${OL}/><path d="M-20 -24q8-5 14 2q-8 6-14-2Z M20 -24q-8-5 -14 2q8 6 14-2Z" fill="#ffe066" ${OL}/><path d="M-32 -30v70 M32 -30v70" stroke="#ffc72e" stroke-width="5"/>`,
  'เรน นักดาบพเนจร':()=>human({h:'#d9480f',hs:'long',c:'#364fc7',x:ln('M10 0l8 8',2.4,'#c92a2a')}),
  'บรูโน่ หมัดเหล็ก':()=>human({s:'#c98f63',hs:'bald',b:'#3b2314',c:'#c92a2a',mad:1,x:`<path d="M-24 -18Q0 -28 24 -18L24 -12Q0 -22 -24 -12Z" fill="#f8f9fa" ${OL}/>`}),
  'โคล ทหารรับจ้าง':()=>human({h:'#6b7280',hs:'helm',b:'#7b8290',c:'#4b5563',mad:1}),
  'ไอริส หอกเงิน':()=>human({s:'#f7d3b5',h:'#e9ecef',hs:'bun',c:'#5c7cfa',x:`<path d="M0 -32l3 5 5 1-4 4 1 5-5-3-5 3 1-5-4-4 5-1Z" fill="#74c0fc" ${OL}/>`}),
  'เฒ่าโกเรน อดีตแม่ทัพ':()=>human({s:'#e3b18a',h:'#f1f3f5',b:'#f1f3f5',hs:'bald',c:'#7f1d1d',x:ln('M-18 -20l12 18',2.6,'#a8553a')})
};
/* villagers get their own look from their name */
const NPCH=['#4a2f1d','#1f1f2e','#a0673a','#d9b36c','#5c3a2e','#7a2e1a'],NPCS=['#f0c29a','#e0a983','#c98f63','#f7d3b5'],NPCC=['#2f7d5b','#7a4a26','#3f5f86','#8a3a5a','#5b6b2f','#a8632a'],NPCK=['short','long','bun','hood','short'];
const hash=s=>{let h=7;for(const ch of s) h=h*31+ch.charCodeAt(0)>>>0;h=Math.imul(h^h>>>15,0x85ebca6b)>>>0;h=Math.imul(h^h>>>13,0xc2b2ae35)>>>0;return (h^h>>>16)>>>0};
const npcArt=n=>{const h=hash(n),old=/ยาย|เฒ่า|ชรา|ผู้ใหญ่/.test(n),fem=/ยาย|ป้า|หนู|แม่|หญิง|เด็ก/.test(n);return human({s:NPCS[h%4],h:old?'#e9ecef':NPCH[(h>>3)%6],hs:/หัวหน้ายาม|คนงานเหมือง/.test(n)?'helm':fem?['long','bun'][h%2]:NPCK[(h>>5)%5],c:NPCC[(h>>7)%6],b:!fem&&(old||h%3===0)?(old?'#e9ecef':NPCH[(h>>3)%6]):null})};
const svgBox=(inner,px,bg='')=>`<svg viewBox="-52 -52 104 104" width="${px}" height="${px}" aria-hidden="true">${bg}${inner}</svg>`;
const folkOf=n=>FOLK[String(n).replace(/^ฝูง/,'')];
const npc=(n,px=46)=>svgBox((folkOf(n)||(()=>npcArt(n)))(),px);
const svgUrl=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
/* a foe's picture: ours are drawn, the hunters use their pixel self */
const foePic=(en,r)=>{const f=folkOf(en.sn);if(f) return `<div>${svgBox(f(),120)}</div>`;const u=pixFoe(en.sn.replace(/และพรรคพวก$/,''),true);return u?`<img class="stPic" src="${u}" alt="">`:`<div class="e">${en.e}</div>`};
/* the big entrance splash can show our drawings too */
{const base=pixFoe;window.pixFoe=(n,head)=>{const f=folkOf(n);return f&&!head&&document.body.classList.contains('stFight')?svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560" viewBox="-60 -62 120 120">${f()}</svg>`):base(String(n).replace(/และพรรคพวก$/,''),head)}}
const foeImg=n=>{const f=folkOf(n);if(!f) return null;const i=new Image();i.src=svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="-52 -52 104 104">${f()}</svg>`);return i};
/* things in events */
const ICON={
  chest:()=>`<path d="M-38 -4Q-38 -34 0 -34Q38 -34 38 -4Z" fill="#a0673a" ${OL}/><path d="M-38 -4H38V34H-38Z" fill="#7a4a26" ${OL}/><path d="M-28 -30V34 M28 -30V34 M-38 -4H38" stroke="#ffc72e" stroke-width="5"/><path d="M-8 -10H8V8Q0 14 -8 8Z" fill="#ffd43b" ${OL}/><circle cy="-2" r="2.6"/><path d="M0 -1v6" stroke="#111" stroke-width="2.4"/>`,
  purse:()=>`<path d="M-16 -20Q-44 8 -32 32Q0 46 32 32Q44 8 16 -20Z" fill="#a8632a" ${OL}/><path d="M-20 -34Q0 -26 20 -34L15 -18H-15Z" fill="#8a4a1a" ${OL}/><path d="M-17 -19H17" stroke="#ffd43b" stroke-width="5" stroke-linecap="round"/><circle cy="12" r="12" fill="#ffd43b" ${OL}/><circle cy="12" r="7.6" fill="none" stroke="#b8860b" stroke-width="2"/><ellipse cx="36" cy="36" rx="9" ry="4" fill="#ffd43b" ${OL}/>`,
  herb:()=>`<g><path d="M0 44Q-3 10 0 -10" stroke="#1c7a4a" stroke-width="5" fill="none"/><path d="M0 -8Q-26 -14 -26 -42Q0 -36 0 -8Q0 -36 26 -42Q26 -14 0 -8Z M0 16Q-30 16 -38 -6Q-8 -8 0 16Q8 -8 38 -6Q30 16 0 16Z" fill="#38d9e8" ${OL}/></g><circle cx="-18" cy="-24" r="2.6" fill="#fff"><animate attributeName="opacity" values="0;1;0" dur="1.6s" repeatCount="indefinite"/></circle><circle cx="22" cy="2" r="2.6" fill="#fff"><animate attributeName="opacity" values="1;0;1" dur="1.6s" repeatCount="indefinite"/></circle>`,
  rift:()=>[44,34,24,13].map((r,i)=>`<ellipse rx="${r*.72}" ry="${r}" fill="${['#2b1160','#5f3dc4','#9775fa','#fff'][i]}" stroke="#d0bfff" stroke-width="1.4"><animateTransform attributeName="transform" type="rotate" values="0;${i%2?-360:360}" dur="${8-i}s" repeatCount="indefinite"/></ellipse>`).join(''),
  fist:()=>`<path d="M-14 46V18Q-32 10 -28 -10Q-26 -30 -8 -30H18Q32 -28 32 -12V6Q30 20 16 22V46Z" fill="#e0a983" ${OL}/>${ln('M-8 -29V-8 M4 -30V-8 M17 -29V-8',2.6)}<path d="M-28 -6Q-10 -14 8 -6Q16 0 8 6Q-6 8 -16 6" fill="#e0a983" ${OL}/><path d="M-16 32h34v16h-34Z" fill="#c92a2a" ${OL}/>`,
  knight:()=>`<path d="M-26 44H28V34H-26Z" fill="#dee2e6" ${OL}/><path d="M-20 34Q-22 12 -4 0Q-18 4 -28 0L-30 -10L-6 -30L-4 -42L6 -32Q30 -22 24 34Z" fill="#f8f9fa" ${OL}/><circle cx="-6" cy="-17" r="2.8"/>${ln('M8 -26Q22 -8 16 28',2,'#adb5bd')}`,
  horse:()=>`<path d="M-34 40Q-22 6 -8 -4Q-26 2 -38 -4L-40 -16L-10 -34L-6 -48L4 -36Q34 -26 40 40Z" fill="#8a5730" ${OL}/><path d="M2 -40Q36 -30 42 34L28 30Q26 -14 2 -28Z" fill="#3a2010" ${OL}/>${eye(-12,-17,3.4)}<circle cx="-35" cy="-9" r="1.8"/>`,
  rain:()=>`<path d="M-30 6Q-46 4 -42 -12Q-38 -24 -24 -22Q-18 -40 2 -38Q20 -36 24 -20Q42 -22 42 -6Q42 6 28 6Z" fill="#8d99ae" ${OL}/>${[-26,-10,6,22].map((x,i)=>`<path d="M${x} 14l-6 18" stroke="#74c0fc" stroke-width="4.4" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="4 -6;-4 12" dur="${.6+i*.1}s" repeatCount="indefinite"/></path>`).join('')}`
};
const EVICON={chest:'chest',purse:'purse',herb:'herb',rift:'rift',arm:'fist',chess:'knight',race:'horse',rain:'rain'},EVNPC={rob:'โจรป่า',lost:'หนูน้อย',hurt:'อดีตผู้ตามล่า',seen:'หญิงชรา',seer:'หมอดูชรา',mask:'นักรบหน้ากากไร้ชื่อ',judge:'ผู้พิพากษาแห่งมิติ',squad:'หน่วยเก็บกวาดมิติ',nest:'แม่มังกรเฝ้ารัง'};
const evArt=(id,x)=>EVICON[id]?svgBox(ICON[EVICON[id]](),112):EVNPC[id]?npc(EVNPC[id],112):x&&x.foe?foePic(x.foe,x.foe.rd||1):npc('ผู้ตามล่า',112);
/* places behind a fight: full of detail but dim, so the balls stay easy to read (the scenes' drawing kit, on a 300×300 picture) */
const BGK={
  town:q=>{q.sky('#141a3a','#2b3566','#4a4a7a');q.stars(60);q.dt(238,50,20,'#ffe8a3');q.dt(230,46,17,'#1c2450');q.hill(170,40,.02,'#1d2448');for(const [x,y,w,h] of [[-10,190,58,66],[40,196,46,92],[82,190,60,60],[136,196,40,104],[172,192,60,72],[226,196,46,96],[266,190,50,58]]){q.house(x,y+20,w,h,'#3d4676','#5a3a5e');q.rc(x+w*.7,y-h-6,7,18,'#4a3a5e')}
    q.rc(0,212,300,88,'#2b3058');for(let j=0;j<7;j++) for(let i=0;i<13;i++) q.rc(i*26-(j%2)*13,214+j*12.4,24.4,11,['#343a66','#2f355e','#3a4170'][(i*3+j*5)%3]);q.rc(120,196,60,20,'#4a5080');q.rc(114,192,72,6,'#5a6192');q.el(150,196,28,5,'#4a90c4');q.rc(147,170,6,26,'#6a719e');q.el(150,170,12,3,'#7a82b0');for(const x of [24,276]){q.rc(x-2,150,4,66,'#1a1e3a');q.rc(x-6,138,12,14,'#ffd98a');q.glow(x,146,44,'#ffc85c55')}
    for(const [x,c] of [[60,'#7a3a4e'],[204,'#3a5a7a']]){q.rc(x,196,40,22,'#4a3a4e');q.pt(`M${x-4} 196l6-14h36l6 14Z`,c);q.rc(x+4,192,8,6,'#a8663a');q.rc(x+16,192,8,6,'#6a8a4a');q.rc(x+28,192,8,6,'#a83a4a')}},
  night:q=>{q.sky('#070616','#1a1040','#3a1a5a');q.stars(40);for(let i=0;i<13;i++){const x=i*25-8,h=70+q.R(i)*110;q.rc(x,240-h,24,h,i%2?'#17153a':'#221c50');q.rc(x+18,240-h,6,h,'#100e2c');for(let a=0;a<2;a++) for(let b=0;b<h/14-1;b++) if(q.R(i*7+a*3+b)>.45) q.rc(x+4+a*7,246-h+b*14,4,7,['#ff6bd6aa','#4ff0ffaa','#ffd43baa'][(i+a+b)%3])}
    for(const [x,y,w,c] of [[34,96,14,'#ff6bd6'],[120,70,16,'#4ff0ff'],[214,104,14,'#ffd43b'],[262,84,12,'#ff6bd6']]){q.rc(x,y,w,44,'#0b0a1c');q.ln(`M${x} ${y}h${w}v44h${-w}Z`,c,2);for(let i=0;i<4;i++) q.rc(x+4,y+6+i*10,w-8,5,c)}
    q.rc(0,232,300,68,'#121029');q.rc(0,232,300,3,'#4a3a7a');for(let i=0;i<8;i++) q.pt(`M${i*44} 262h22l-6 8h-22Z`,'#4a4470');for(let i=0;i<16;i++) q.rc(q.R(i)*290,276+q.R(i+3)*22,14,2,['#ff6bd644','#4ff0ff44'][i%2]);for(const x of [66,190]){q.rc(x,176,3,58,'#2a2650');q.rc(x-8,174,20,4,'#2a2650');q.glow(x+2,180,34,'#4ff0ff44')}q.ln('M0 150Q80 176 150 152T300 156','#0b0a1c',2)},
  forest:q=>{q.sky('#0e2430','#1b4438','#2f6148');q.glow(150,60,130,'#9fe0b433');for(let i=0;i<14;i++) q.pine(i*24-6,150+q.R(i)*10,70+q.R(i+2)*30,'#1c4a3a');for(let i=0;i<9;i++) q.pine(i*40-8,196+q.R(i)*10,92,'#235c42');for(const x of [70,170,250]) q.pt(`M${x} 0h22l-60 230h-46Z`,'#e6ffd011');
    q.rc(0,206,300,94,'#1f4a30');q.pt('M110 300Q140 250 130 226T158 200H176Q160 230 186 250T220 300Z','#5c5236');for(let i=0;i<30;i++) q.rc(q.R(i)*296,212+q.R(i+4)*84,9,3,i%2?'#2a6040':'#183c27');q.tufts(214,298,70,['#3f8a50','#59a866']);q.flowers(220,296,14);
    for(const [x,w] of [[-12,40],[270,42]]){q.rc(x,0,w,240,'#3a2a1c');q.rc(x+w*.6,0,w*.4,240,'#2a1d13');q.pt(`M${x-10} 246l12-30h${w-4}l14 30Z`,'#3a2a1c');for(let i=0;i<9;i++) q.rc(x+4+q.R(i)*w*.4,i*26,3,14,'#57402a')}for(let i=0;i<20;i++) q.dt(q.R(i)*300,q.R(i+5)*20,18,i%2?'#173f2e':'#1f5039');
    for(const [x,y] of [[46,248],[238,262]]){q.rc(x-2,y,5,9,'#d9c9a3');q.pt(`M${x-9} ${y+1}q9-14 19 0Z`,'#b5443f')}q.rock(60,240,30,18,'#4a5a58');q.rock(206,234,40,24,'#4a5a58');for(let i=0;i<9;i++) q.dt(30+q.R(i)*240,90+q.R(i+3)*120,2,'#e6ff9a')},
  arena:q=>{q.sky('#5a3a3a','#8a5a48','#a8714e');q.rc(0,64,300,120,'#4a3830');for(let j=0;j<6;j++){q.rc(0,64+j*18,300,3,'#6b5344');for(let i=0;i<24;i++){const x=i*13-(j%2)*6,y=74+j*18;q.rc(x,y,9,9,['#6a3f44','#3f5060','#4f5a40','#6a5a3c'][(i*3+j)%4]);q.dt(x+4.5,y-2,3.6,['#a87d62','#8a6248','#c09a7e'][(i+j)%3])}}
    q.brick(0,172,300,34,26,11,'#6b5140');q.rc(0,168,300,6,'#8a6b52');for(let i=0;i<7;i++){const x=i*50-4;q.rc(x,48,9,126,'#7d6552');q.rc(x+6,48,3,126,'#57453a');q.rc(x-3,44,15,6,'#94785f');if(i%2){q.rc(x-8,84,24,44,i%4===1?'#8a2a2a':'#2a4a8a');q.pt(`M${x-8} 128h24l-12 10Z`,i%4===1?'#8a2a2a':'#2a4a8a');q.dt(x+4,104,6,'#d9a441')}}
    q.pt('M126 206v-24q24-22 48 0v24Z','#17100c');for(let i=0;i<5;i++) q.rc(131+i*9,176,2.4,30,'#4a4038');q.rc(0,204,300,96,'#a07a4a');q.rc(0,204,300,4,'#6b5134');for(let i=0;i<46;i++) q.rc(q.R(i)*296,212+q.R(i+3)*84,8,2,i%2?'#8a673c':'#b58d5a');q.ring(150,254,120,32,'#c9a56e',3);q.ring(150,254,40,11,'#c9a56e',2);for(const x of [30,270]){q.rc(x-3,176,6,30,'#3a2a1c');q.pt(`M${x-9} 176h18l-4 8h-10Z`,'#57453a');q.pt(`M${x-6} 176q-3-12 6-20q9 8 6 20Z`,'#ff922b');q.dt(x,170,3,'#ffe066');q.glow(x,166,40,'#ff922b55')}},
  rift:q=>{q.sky('#08041a','#1a0d40','#2a1560');q.stars(90);for(const [r,c] of [[120,'#1f1050'],[94,'#321a78'],[68,'#4a28a0'],[44,'#6b42c8'],[22,'#a584f0']]) q.el(150,116,r*1.15,r*.9,c);for(let i=0;i<70;i++){const a=i*.42,r=10+i*1.7;q.dt(150+Math.cos(a)*r*1.15,116+Math.sin(a)*r*.9,1+q.R(i)*1.6,i%3?'#d0bfff99':'#ffffffaa')}
    q.planet(44,60,16,'#8a4a7a','#d0a5ff');q.planet(262,50,10,'#3f7d9a');for(const [x,y,w] of [[36,188,34],[262,180,40],[108,210,18],[206,212,20]]){q.pt(`M${x-w} ${y}h${2*w}l${-w*.5} ${w*.4}l${-w*.5} ${w*.5}l${-w*.6} ${-w*.45}Z`,'#2a1a58');q.el(x,y,w,5,'#4f3a94');q.rock(x-w*.5,y,w*.5,w*.5,'#3a2a74');q.pt(`M${x+w*.2} ${y}l5-16 5 16Z M${x+w*.45} ${y}l4-10 4 10Z`,'#9775fa')}
    q.pt('M0 246L40 236 86 248 140 238 200 250 250 238 300 248V300H0Z','#1b1040');q.ln('M0 246L40 236 86 248 140 238 200 250 250 238 300 248','#5a3fa8',3);q.ln('M60 262l22 14 18-6 26 20M190 266l16 18 30-8 20 16','#9775fa88',2.4)},
  cave:q=>{q.rc(0,0,300,300,'#1c150f');q.glow(150,150,150,'#5a4a3a88');for(let j=0;j<9;j++) for(let i=0;i<8;i++) q.rock(i*44-(j%2)*20,40+j*26,46,28,['#2e241b','#352a20','#292018'][(i+j*2)%3]);q.pt('M96 232V150Q150 86 204 150V232Z','#0e0a07');q.glow(150,190,46,'#66d9e833');
    for(let i=0;i<18;i++){const x=i*18-4,h=20+q.R(i)*52;q.pt(`M${x} 0h20l-9 ${h}Z`,i%2?'#3a2d22':'#2a2018');q.ln(`M${x+5} 0l4 ${h*.7}`,'#57442f',2)}q.rc(0,226,300,74,'#33281d');q.rc(0,226,300,4,'#57442f');for(let i=0;i<30;i++) q.rc(q.R(i)*294,234+q.R(i+3)*62,10,3,i%2?'#443526':'#261d14');
    for(const [x,y,s,c] of [[40,232,1.3,'#66d9e8'],[256,230,1.5,'#b197fc'],[98,270,.9,'#66d9e8'],[214,274,1,'#66d9e8']]){q.glow(x,y-14*s,44*s,c+'44');q.pt(`M${x-14*s} ${y}l6-${22*s} 7 ${22*s}Z M${x-4*s} ${y}l7-${36*s} 8 ${36*s}Z M${x+9*s} ${y}l5-${18*s} 6 ${18*s}Z`,c);q.pt(`M${x+3*s} ${y-34*s}l3 ${34*s}h3Z`,'#ffffff99')}
    q.pt('M0 262L120 240 300 258V262L120 245 0 268Z','#6b4a2c');for(let i=0;i<9;i++) q.rc(10+i*34,244+(i%2)*6,4,20,'#4f361f');q.el(170,284,46,8,'#2f6b8a');q.el(164,282,30,4,'#5aa0c0');for(const [x,y] of [[84,60],[112,78],[210,66]]) q.pt(`M${x} ${y}q-8-8-14 0q4 0 7 6q4-3 7 0q3-3 7 0q3-6 7-6q-6-8-14 0Z`,'#0c0806')},
  dungeon:q=>{q.brick(0,0,300,234,34,17,'#3c4152');for(const x of [30,96,204,270]){q.rc(x-9,0,18,234,'#4d5368');q.rc(x+3,0,6,234,'#363b4c');q.rc(x-13,0,26,9,'#5d647c');q.rc(x-13,222,26,12,'#5d647c')}q.pt('M114 234V120Q150 78 186 120V234Z','#5d647c');q.pt('M121 234V124Q150 90 179 124V234Z','#0a0b10');for(let i=0;i<5;i++) q.rc(128+i*10.6,108,3,126,'#6b7288');q.rc(121,150,58,3,'#6b7288');q.rc(121,190,58,3,'#6b7288');q.dt(142,176,2.6,'#ff4d5e');q.dt(152,176,2.6,'#ff4d5e');
    for(const x of [63,237]){q.glow(x,110,60,'#ff922b66');q.rc(x-3,118,6,26,'#5c3a1e');q.rc(x-7,114,14,6,'#868e96');q.pt(`M${x} 88q-12 14-6 26h12q6-12-6-26Z`,'#ff922b');q.pt(`M${x} 98q-6 8-3 16h6q3-8-3-16Z`,'#ffe066')}for(const x of [18,46,254,284]) for(let i=0;i<7;i++) q.dt(x,10+i*9,3,i%2?'#868e96':'#5d647c');q.ln('M10 78h16M10 78v10M276 78h16M292 78v10','#868e96',4);
    q.rc(0,232,300,68,'#23262f');for(let j=0;j<5;j++) for(let i=0;i<9;i++) q.rc(i*38-(j%2)*19,234+j*14,36,12.4,['#2f3340','#2a2e39','#353a48'][(i+j*2)%3]);q.pt('M22 268q0-12 11-12t11 12q-2 6-6 6v5h-10v-5q-4 0-6-6Z','#d9d4c4');q.dt(29,267,3,'#15161c');q.dt(38,267,3,'#15161c');q.ln('M50 280l22-8M54 270l16 12','#d9d4c4',4);q.pt('M246 284l6-20 14 4 4 16Z','#7a4a26');q.rc(244,268,26,3,'#c9a227');q.ln('M0 0L34 34M0 18L18 0M0 34L34 0M300 0L266 34M300 18L282 0M300 34L266 0','#c8cede55',1.4)},
  abyss:q=>{q.sky('#1c0408','#5a0f12','#a83010');q.dt(226,58,34,'#e0482c');q.dt(218,52,24,'#f0683a');q.glow(226,58,80,'#ff6b0066');for(let i=0;i<5;i++) q.pt(`M${i*70-20} ${20+i%3*14}h70l-14 8h-66Z`,'#2a080c88');q.peaks(180,70,80,'#3a0c10','',4);
    q.pt('M40 196V120h12v-14h8v14h10V84l12-24 12 24v36h14v-16h8v16h12V70l16-34 16 34v50h12v-16h8v16h14V88l12-24 12 24v32h12v-12h8v12h12v76Z','#160406');for(const [x,y] of [[78,96],[144,84],[144,106],[204,104],[104,146],[182,146]]) q.pt(`M${x} ${y}q4-7 8 0v11h-8Z`,'#ff922b');q.pt('M132 196v-28q16-18 32 0v28Z','#ff6b0088');
    q.pt('M0 206Q80 190 150 208T300 200V300H0Z','#2b0809');q.pt('M0 234Q75 220 150 238T300 230V254Q225 244 150 260T0 256Z','#ff6b00');q.pt('M0 240Q75 227 150 244T300 236V244Q225 236 150 251T0 249Z','#ffd43b');for(let i=0;i<8;i++) q.rock(i*44-14,q.R(i)*14+222,36,24,i%2?'#3a0f10':'#200607');for(let i=0;i<7;i++) q.rock(i*50-10,302,48,34,'#160405');q.ln('M120 208l-18 26M190 206l14 30','#ff922b',3);
    for(const [x,y,h] of [[20,232,84],[280,230,92]]){q.pt(`M${x-10} ${y}L${x-3} ${y-h}l9 ${h}Z`,'#160405');q.ln(`M${x} ${y-h*.6}l14-16M${x-2} ${y-h*.4}l-14-14M${x+12} ${y-h*.6-14}l8-2`,'#160405',4)}for(let i=0;i<34;i++) q.dt(q.R(i)*296,80+q.R(i+4)*150,1+q.R(i+8)*1.6,'#ffa94d')}
};
/* drawn on a canvas once: a fight's picture, 160 big pixels wide */
const BGP={},bgUrl=k=>{if(!BGP[k]){const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d',{willReadFrequently:true});g.scale(160/300,160/300);const q=kit(g);q.sky=(...v)=>{const f=g.createLinearGradient(0,0,0,240);v.forEach((a,i)=>f.addColorStop(i/(v.length-1),a));q.rc(0,0,300,300,f)};q.stars=n=>{for(let i=0;i<n;i++) q.rc(q.R(i)*300,q.R(i*3+1)*150,q.R(i+2)>.8?3:2,2,`rgba(255,255,255,${.3+.6*q.R(i+5)})`)};q.ring=(x,y,a,b,s,w)=>{g.strokeStyle=s;g.lineWidth=w;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.stroke()};
  BGK[k](q);q.rc(0,0,300,300,'#06070f47');if(window.pix8) pix8(g);BGP[k]=c.toDataURL()}return `url("${BGP[k]}")`};
const GIVER=['👨‍🌾|ลุงทองดี ชาวไร่','👩‍🍳|ป้าศรี แม่ค้า','🧓|ผู้ใหญ่บ้าน','👷|หัวหน้าคนงานเหมือง','🧕|หมอยาประจำหมู่บ้าน'];
/* the harder the hunt, the grander who asks and the deeper you go: villagers in the woods → the guild in a cave → the royal army in a dungeon → the crown in the abyss */
const qt=rk=>rk<2?0:rk<4?1:rk<6?2:3,QPL=['forest','cave','dungeon','abyss'],PLN={forest:'ป่ารอบหมู่บ้าน',cave:'ถ้ำมืดนอกเมือง',dungeon:'ดันเจี้ยนใต้ดิน',abyss:'ขุมนรกใต้ซากปราสาท',arena:'ลานประลอง'};
const QG=[GIVER,['🧑‍💼|เจ้าหน้าที่สมาคม','💂|หัวหน้ายามเมือง','🧔|พ่อค้าใหญ่แห่งตลาด'],['🎖️|นายทหารแห่งกองทัพหลวง','🛡️|อัศวินผู้บัญชาการ','⛪|นักบวชแห่งวิหาร'],['⚔️|แม่ทัพใหญ่','👑|ราชินีแห่งอาณาจักร','🔮|จอมเวทย์ราชสำนัก']];
const plOf=q=>q.pl||(q.k==='mon'?QPL[qt(q.rk)]:'arena');
MON.filter(m=>m.team).forEach(m=>TEAM_MEMBERS['ฝูง'+m.n]=Array.from({length:m.team},()=>[m.n,m.e,m.c]));
MON.filter(m=>!m.team).forEach(m=>FOE_COL[m.n]=[m.c,m.c]);
Object.assign(ENEMY_WM,{'ทหารโครงกระดูก':['katana'],'ฝูงทหารโครงกระดูก':['katana'],'อัศวินมรณะ':['slab'],'เรน นักดาบพเนจร':['katana'],'โคล ทหารรับจ้าง':['axe'],'ไอริส หอกเงิน':['spear'],'เฒ่าโกเรน อดีตแม่ทัพ':['hammer'],
  'ผู้พิพากษาแห่งมิติ':['katana',{curve:0}],'หน่วยเก็บกวาดมิติ':['knife'],'นักรบหน้ากากไร้ชื่อ':['katana'],'ฝูงโจรป่า':['knife']});   /* the weapon a quest or event fighter holds */
/* a fighter worth about `cp` พลังรบ */
function qFoe(m,cp){
  const sta=clamp(Math.round(cp/65),1,9),iq=clamp(Math.round(cp/110),0,8),L=(cp-(sta+iq)*6)/60,b={sta,iq},nm=m.team&&!m.sq?'ฝูง'+m.n:m.n;['str','spd','dur'].forEach((k,i)=>b[k]=clamp(Math.round((L+m.p[i])*2)/2,0,13));
  return {sn:nm,full:m.team?`${nm} (${m.team} ตัว)`:m.n,e:m.e,ab:m.ab,ad:m.ad,fx:{...m.fx},tags:[],base:b,s:STATK.map(k=>b[k])};
}
/* quest kinds: 0 odd job • 1 easy hunt • 2 hunt • 3 friendly bout • 4 dangerous hunt (often above your rank for now) • the board holds QSLOT of them */
const QF=[0,.76,.88,.97,1.05],QSLOT=[0,0,1,1,2,2,3,4,4];
function newQuest(c,i){
  const cp=heroCp(c),id=Date.now().toString(36)+i+Math.random().toString(36).slice(2,5);i=QSLOT[i];
  if(i===0){const w=Math.floor(Math.random()*WORK.length),v=lvOf(c).lv[WORK[w].k];return {id,v:3,k:'work',w,rk:0,exp:Math.round(8+cp*.03),gold:Math.round(20+cp*.03+v*.5)}}   /* no danger, the least money: still more than the food its energy costs (~1.2–1.5 gold per energy) */
  const q=Math.max(70,Math.round(cp*QF[i]*(.95+Math.random()*.1))),war=i===3,L=war?WAR:MON.filter(m=>m.min<=rankOf(q)&&m.min>=rankOf(q)-2),m=pickOf(L);
  const x=(war?.8:[0,.8,1,0,1.7][i]);
  return {id,k:war?'war':'mon',m:m.n,rk:rankOf(q),g:pickOf(QG[qt(rankOf(q))]),pl:war?'arena':QPL[qt(rankOf(q))],foe:qFoe(m,q),v:3,exp:Math.round((10+q*.07)*x),gold:Math.round((12+q*.1)*(war?.9:x*1.4)*(1+.08*rankOf(q)))};   /* higher-rank quests pay more on top: +8% per rank (SS ≈ +56%) */   /* a bout nobody dies in pays little; a deadly hunt pays best */
}
function quests(c){
  const n=Date.now();if(!Array.isArray(c.q)||c.q.length!==QSLOT.length) c.q=QSLOT.map((_,i)=>newQuest(c,i));
  c.q=c.q.map((q,i)=>q.day?(c.day>=q.day?newQuest(c,i):q):q.wait||q.v!==3?newQuest(c,i):q);return c.q;
}
const qTitle=q=>q.k==='work'?WORK[q.w].n:q.k==='war'?`ประลองกับ ${q.m}`:`กำจัด${q.foe.sn}`;
/* 🏰 the adventurers' guild: a medieval hall; tap its notice board to see the open quests, pinned up from the easiest to the hardest */
let qOpen=false;
function guildSvg(n){
  const papers=Array.from({length:Math.min(9,n)},(_,i)=>{const x=164+(i%3)*42,y=52+Math.floor(i/3)*28,r=((i*37)%11)-5;return `<g transform="rotate(${r} ${x+16} ${y+11})"><rect x="${x}" y="${y}" width="32" height="22" rx="1.5" fill="#f3e5c0" stroke="#7a5a33" stroke-width=".8"/><path d="M${x+5} ${y+8}h22M${x+5} ${y+13}h18M${x+5} ${y+17}h14" stroke="#a08a6a" stroke-width="1.2"/><circle cx="${x+16}" cy="${y+2.5}" r="2.2" fill="#e03131" stroke="#10121c" stroke-width=".6"/></g>`}).join('');
  const folk=(x,y,s,o,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})">${human(o)}</g>`;
  const lamp=(x,y)=>`<path d="M${x} 0V${y}" stroke="#2b1c10" stroke-width="1.6"/><circle cx="${x}" cy="${y+8}" r="20" fill="#ffd43b" opacity=".13"/><path d="M${x-7} ${y+2}h14l-2-5h-10Z" fill="#2b1c10"/><rect x="${x-6}" y="${y+2}" width="12" height="14" rx="2" fill="#ffd43b" stroke="#2b1c10" stroke-width="1.5"><animate attributeName="opacity" values="1;.7;1" dur="2.4s" repeatCount="indefinite"/></rect>`;
  return `<svg viewBox="0 0 320 240" role="img" aria-label="สำนักงานสมาคมนักผจญภัยยุคกลาง มีบอร์ดเควส ${n} ใบ">
    <rect width="320" height="240" fill="#4a3020"/>${Array.from({length:16},(_,i)=>`<rect x="${i*20}" y="0" width="20" height="160" fill="${i%2?'#5c3d24':'#553822'}"/><path d="M${i*20} 0V160" stroke="#3b2716" stroke-width="1.2"/>`).join('')}
    ${Array.from({length:4},(_,r)=>Array.from({length:12},(_,c)=>`<rect x="${c*28-(r%2)*14}" y="${136+r*7}" width="26.5" height="5.8" fill="${['#6b6a70','#5c5b62','#77767d'][(r*5+c*3)%3]}"/>`).join('')).join('')}
    <path d="M0 14H320" stroke="#3b2716" stroke-width="8"/><path d="M0 11H320" stroke="#7a5230" stroke-width="2"/><path d="M10 14L30 40M148 14L134 32M310 14L300 34" stroke="#3b2716" stroke-width="6"/>
    <rect y="164" width="320" height="76" fill="#4a2f1a"/><path d="M0 165H320" stroke="#7a5230" stroke-width="2"/>${Array.from({length:9},(_,i)=>`<path d="M${i*46} 164L${i*46-34} 240" stroke="#2b1c10" stroke-width="2"/>`).join('')}<path d="M0 182H320M0 208H320" stroke="#2b1c10" stroke-width="1.4"/>
    <path d="M150 178H304L320 222H140Z" fill="#7f1d1d"/><path d="M158 182H297L309 217H150Z" fill="none" stroke="#c9a227" stroke-width="2.4"/><path d="M227 188l9 11-9 11-9-11Z" fill="#c9a227"/>
    <rect x="14" y="34" width="50" height="42" rx="3" fill="#6fa8dc" stroke="#2b1c10" stroke-width="4"/><path d="M16 74V62l12-14 9 11 8-9 17 16v8Z" fill="#3f6a52"/><path d="M24 53l4-5 4 5Z M41 53l4-4 4 5Z" fill="#fff"/><circle cx="54" cy="43" r="5" fill="#ffe8a3"/><path d="M39 34V76M14 55H64" stroke="#2b1c10" stroke-width="2.6"/><path d="M8 32q8 22 1 48h8q-2-26-1-48Z M70 32q-8 22 -1 48h-8q2-26 1-48Z" fill="#8a2a2a" stroke="#2b1c10"/>
    <path d="M88 0V22M140 0V22" stroke="#2b1c10" stroke-width="2"/><rect x="78" y="20" width="72" height="22" rx="3" fill="#8a5a33" stroke="#2b1c10" stroke-width="2"/><rect x="81" y="23" width="66" height="16" rx="2" fill="none" stroke="#c9a227"/><text x="114" y="34.5" text-anchor="middle" font-size="7.8" font-weight="800" fill="#ffe8a3">สมาคมนักผจญภัย</text>
    <g><rect x="78" y="62" width="62" height="4" fill="#7a4a26" stroke="#2b1c10"/><rect x="78" y="86" width="62" height="4" fill="#7a4a26" stroke="#2b1c10"/>${[['#a63d40',80,12],['#2f6b8a',85,14],['#c08a3e',90,11],['#3f7d4d',95,14],['#6a4a94',100,12]].map(([c,x,h])=>`<rect x="${x}" y="${62-h}" width="4.6" height="${h}" fill="${c}" stroke="#2b1c10" stroke-width=".7"/>`).join('')}
      ${[['#e03131',114],['#38d9a9',124],['#4dabf7',134]].map(([c,x])=>`<path d="M${x-1.5} 50h3v4l3 4v4h-9v-4l3-4Z" fill="${c}" stroke="#2b1c10" stroke-width=".9"/>`).join('')}<path d="M112 86v-7l4-6 5 2 4-3 5 5v9Z" fill="#f1e3c6" stroke="#2b1c10"/><circle cx="118" cy="80" r="1.6"/><circle cx="124" cy="80" r="1.6"/><rect x="82" y="78" width="16" height="4" fill="#f3e5c0" stroke="#7a5a33"/><rect x="84" y="82" width="16" height="4" fill="#e3cf9d" stroke="#7a5a33"/></g>
    ${folk(62,120,.52,{s:'#f7d3b5',h:'#a0673a',hs:'bun',c:'#2f7d5b',x:`<path d="M-9 21L0 32L9 21Z" fill="#f8f9fa" ${OL}/><circle cy="36" r="4" fill="#ffd43b" ${OL}/>`})}
    <rect x="6" y="140" width="128" height="42" rx="3" fill="#7a4a26" stroke="#2b1c10" stroke-width="2.5"/><rect x="2" y="136" width="136" height="8" rx="2" fill="#a0673a" stroke="#2b1c10" stroke-width="2"/>${[14,54,94].map(x=>`<rect x="${x}" y="150" width="32" height="26" fill="#6b3f1f" stroke="#4a2a12" stroke-width="2"/>`).join('')}<path d="M70 156l8 4v8q-8 8 -8 8t-8-8v-8Z" fill="#c9a227" stroke="#2b1c10"/>
    <rect x="16" y="126" width="26" height="10" fill="#f3e5c0" stroke="#7a5a33"/><path d="M19 129h18M19 132h12" stroke="#a08a6a"/><path d="M96 136v-7h12v7Z" fill="#2b2f3d"/><path d="M103 129l12-20q5 10-8 20Z" fill="#fff" stroke="#adb5bd"/><path d="M116 136q0-11 8-11t8 11Z" fill="#ffd43b" stroke="#2b1c10"/><circle cx="124" cy="123.6" r="2" fill="#2b1c10"/>
    <g><path d="M205 0V14 M247 0V14" stroke="#2b1c10" stroke-width="2"/><path d="M196 12h60l-7 10h-46Z" fill="#7a1f1f" stroke="#2b1c10"/><path d="M226 9q-15-9-22-3q5 10 17 11l-3 9 8 6 8-6-3-9q12-1 17-11q-7-6-22 3Z" fill="#f1e3c6" stroke="#2b1c10" stroke-width="1.4"/><circle cx="221" cy="18" r="2.3"/><circle cx="231" cy="18" r="2.3"/></g>
    <rect x="150" y="38" width="150" height="104" rx="4" fill="#8a5a33" stroke="#2b1c10" stroke-width="5"/><rect x="156" y="44" width="138" height="92" fill="#a9784a"/><path d="M156 67H294M156 90H294M156 113H294" stroke="#94673d" stroke-width="1.4"/>${[[153,41],[297,41],[153,139],[297,139]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.4" fill="#c9a227" stroke="#2b1c10"/>`).join('')}
    ${papers}${n?'':'<text x="225" y="94" text-anchor="middle" font-size="11" fill="#3b2716">ยังไม่มีเควสว่าง</text>'}
    <rect x="148" y="36" width="154" height="108" rx="6" fill="none" stroke="#ffd43b" stroke-width="2.5"><animate attributeName="opacity" values=".1;.9;.1" dur="1.8s" repeatCount="indefinite"/></rect>
    ${lamp(74,4)}${lamp(311,20)}
    <g><path d="M306 176l-8-52 4-1 9 52Z" fill="#dee2e6" stroke="#2b1c10"/><path d="M299 130l10-2M303 124l-3-9" stroke="#c9a227" stroke-width="3"/><path d="M290 150q12-8 24 0v14q-4 14-12 18q-8-4-12-18Z" fill="#364fc7" stroke="#2b1c10" stroke-width="2"/><path d="M302 148v32M291 160h22" stroke="#ffd43b" stroke-width="2.6"/></g>
    ${folk(44,196,.44,{s:'#e0a983',h:'#c92a2a',hs:'helm',b:'#7a2e1a',c:'#6c7f94'})}${folk(112,196,.44,{s:'#f7d3b5',hs:'hood',c:'#5f3dc4'},1)}
    <path d="M18 212h122l8 10H10Z" fill="#a0673a" stroke="#2b1c10" stroke-width="2"/><path d="M10 222h138v6H10Z" fill="#7a4a26" stroke="#2b1c10" stroke-width="1.6"/><path d="M24 228v12M134 228v12" stroke="#5c3a1e" stroke-width="6"/>
    ${[[62,214],[98,214]].map(([x,y])=>`<path d="M${x-5} ${y-11}h10v12h-10Z" fill="#b5793f" stroke="#2b1c10"/><path d="M${x+5} ${y-8}h4v6h-4" fill="none" stroke="#2b1c10" stroke-width="1.6"/><path d="M${x-6} ${y-11}q0-5 6-4q6-1 6 4Z" fill="#fff8e1" stroke="#2b1c10" stroke-width=".8"/>`).join('')}<path d="M68 216l22-2 4 6-24 1Z" fill="#f3e5c0" stroke="#7a5a33"/><path d="M73 218l6-2 6 3" stroke="#c92a2a" stroke-width="1.4" fill="none"/>
    <rect x="196" y="146" width="58" height="16" rx="8" fill="#10121c"/><text x="225" y="158" text-anchor="middle" font-size="10" font-weight="800" fill="#ffe8a3">👆 แตะดูเควส</text></svg>`;
}
const qDiff=(q,cp)=>{if(q.k==='work') return ['ง่ายมาก','#51cf66'];const r=foeCp(q.foe)/Math.max(1,cp);return r<.85?['ง่าย','#94d82d']:r<1?['พอสู้ได้','#fcc419']:r<1.1?['ยาก','#ff922b']:['อันตราย','#ff4d5e']};
function tabQuest(c){
  const L=quests(c),cp=heroCp(c),mine=rankOf(cp),free=L.filter(q=>!q.day).length;save();
  const rank=`<p class="muted">ระดับนักรบของคุณ <b style="color:${RKC[mine]};font-size:18px">${RK[mine][0]}</b> (พลังรบ ${cp})${mine<RK.length-1?` • ระดับ ${RK[mine+1][0]} ต้องมีพลังรบ ${RK[mine+1][1]}`:''}</p>`;
  if(!qOpen){put(`<div class="stCard"><h3>🏰 สมาคมนักผจญภัย</h3>${rank}<button class="stHall" id="qBoard" aria-label="เปิดบอร์ดเควส (ว่าง ${free} ใบ)">${guildSvg(free)}</button><p class="muted" style="text-align:center;margin:6px 0 0">เควสว่าง ${free}/${L.length} ใบ</p></div>`);
    $('#qBoard').onclick=()=>{qOpen=true;clip('paper');hub()};return}
  const O=L.map((q,i)=>({q,i,d:q.day?1e9:q.k==='work'?0:foeCp(q.foe)})).sort((a,b)=>a.d-b.d);
  put(`<div class="stCard"><div class="stRowB" style="justify-content:space-between;align-items:center"><h3 style="margin:0">📜 บอร์ดเควส</h3><button class="btn ghost sm" id="qBack">↩ ออกจากบอร์ด</button></div>${rank}
    <div class="stBoard">${O.map(({q,i},j)=>{const r=((j*53)%7)-3;if(q.day) return `<div class="stNote done" style="--r:0deg"><h4>⏳ ใบนี้ถูกรับไปแล้ว</h4><p class="muted" style="margin:0">เควสใหม่จะมาพรุ่งนี้</p></div>`;
      const lock=q.rk>mine,wk=q.k==='work',[ge,gn]=(wk?WORK[q.w].g:q.k==='war'?`${q.foe.e}|${q.m}`:q.g).split('|'),m=q.k==='mon'?MON.find(x=>x.n===q.m):null,[dn,dc]=qDiff(q,cp),need=wk?EN_WORK:EN_FIGHT;
      return `<div class="stNote" style="--r:${r}deg"><span class="stDiff" style="background:${dc}">${dn}</span><h4>${lock?'🔒 ':''}${esc(qTitle(q))}${wk?'':` <span style="color:${RKC[q.rk]}">ระดับ ${RK[q.rk][0]}</span>`}</h4>${wk?'':`<div class="muted" style="font-size:12px;margin:-2px 0 4px">📍 ${PLN[plOf(q)]}</div>`}<div class="muted stWho">${npc(gn,46)}<div><b>${esc(gn)}</b><br>“${esc(wk?WORK[q.w].d:m?`${m.n}${m.why} ช่วยจัดการที!`:WAR.find(x=>x.n===q.m).say)}”</div></div>
        <div><span class="stTag">${wk?'🧺 งานชาวบ้าน':q.k==='war'?'🤺 นักรบ':'🐾 ล่ามอนสเตอร์'}</span><span class="stTag">⚡ ${need}</span>${wk?'':q.k==='war'?'<span class="stTag ok">แพ้ไม่ตาย</span>':'<span class="stTag bad">💀 แพ้ = ตายถาวร</span>'}</div>
        <div class="row"><b>EXP ${q.exp} • 🪙 ${q.gold}</b><button class="btn sm" data-q="${i}" ${lock||c.en<need?'disabled':''}>${lock?`ต้องระดับ ${RK[q.rk][0]}`:c.en<need?'พลังงานไม่พอ':'รับเควส'}</button></div></div>`}).join('')}</div></div>`);
  $('#qBack').onclick=()=>{qOpen=false;tick();hub()};
  on('[data-q]',b=>{const i=+b.dataset.q,q=c.q[i];clip('paper');q.k==='work'?doWork(c,i):questView(c,i)});
}
function questView(c,i){
  const q=c.q[i],en=q.foe,spar=q.k==='war';clearInterval(clock);
  put(`<div class="stCard stBig">${foePic(en,1)}<h3>${esc(qTitle(q))}</h3><div class="stPlace">📍 ${PLN[plOf(q)]}</div><p>${esc(en.full)}</p><p class="muted">ความสามารถ: ${esc(en.ab)} — ${esc(en.ad)}</p><h3 style="margin-top:12px">📊 เทียบค่าพลัง</h3>${vsTable(c,en)}
    <p>พลังรบ: คุณ <b>${heroCp(c)}</b> • คู่ต่อสู้ <b>${foeCp(en)}</b></p><p class="muted">รางวัล: EXP ${q.exp} • 🪙 ${q.gold}</p>
    ${spar?'<p class="syn">🤺 การประลอง: แพ้ก็ไม่ตาย แค่ไม่ได้รางวัล</p>':'<div class="stWarn" style="margin-bottom:10px">💀 ถ้าตาย ตัวละครนี้จะหายถาวร พร้อมทองและไอเทมทั้งหมด</div>'}
    <div class="stRowB"><button class="btn red" id="stFight" ${c.en<EN_FIGHT?'disabled':''}>⚔️ ${spar?'ประลอง!':'ออกล่า!'} (⚡ ${EN_FIGHT})</button><button class="btn ghost" id="stNo">↩ กลับ</button></div></div>`);
  $('#stNo').onclick=()=>hub('quest');$('#stTab').scrollIntoView({block:'start'});$('#stBody .stPlace').style.backgroundImage=bgUrl(plOf(q));
  $('#stFight').onclick=async()=>{if(energy(c)<EN_FIGHT) return;$('#stFight').disabled=$('#stNo').disabled=true;spend(c,EN_FIGHT);save();
    const res=await duel(c,en,`📜 เควส: ${qTitle(q)}`,1,spar,plOf(q),true);
    if(!spar&&died(res)) return die(c,en,`เควส "${qTitle(q)}"`,res);
    questDone(c,i,res.winner==='A',`เหลือ HP ${Math.round(clamp(res.A.hp/res.A.max,0,1)*100)}% • ${res.ev.filter(e=>e.c==='turn').length} เทิร์น`,spar)};
}
function questDone(c,i,win,note,spar){
  const q=c.q[i],lv0=c.lv,exp=win?Math.round(q.exp*(c.winny?1.25:1)):0,gold=win?q.gold:0;c.gold+=gold;const up=addExp(c,exp);c.q[i]={day:c.day+1};if(win){heat(c,q.k==='work'?1:3);D.shard++;if(q.k!=='work') winTraits(c,q.foe);if(q.k!=='work'&&Math.random()<.12){c.scroll=(c.scroll||0)+1;toast('📜 ได้คัมภีร์เผ่า! ไปเปิดอ่านที่หน้าฝึกฝน',3500)}}save();
  view(win?'เควสสำเร็จ!':'เควสไม่สำเร็จ',win?'📜':'💪');win?(clip('stamp'),setTimeout(()=>rankSFX('B'),350)):rankSFX('D');
  body(`<div class="stCard stBig"><div>${npc(q.k==='work'?WORK[q.w].g.split('|')[1]:win&&q.k==='mon'?q.g.split('|')[1]:q.m,104)}</div><h3>${esc(qTitle(q))}</h3><p class="muted">${note}${win?'':spar?'<br>แพ้การประลอง ไม่ได้รางวัล แต่ไม่เป็นอันตราย':'<br>หมดแรงเลยถอยกลับมาก่อน'}</p>${win?`<p>EXP <b>+${exp}</b> • 🪙 <b>+${gold}</b> • ${shards('+1')}</p>`:''}${up?`<p class="syn" style="font-size:18px;font-weight:800">⬆️ LEVEL UP! Lv.${lv0} → Lv.${c.lv}<br><span style="font-size:14px">ได้แต้มอัป +${up*ptUp(c)}</span></p>`:''}</div>
    <div class="stRowB"><button class="btn gold" id="stHub">📜 กลับกระดานเควส</button></div>`);
  $('#stHub').onclick=()=>act(c,'quest')||hub('quest');
}

/* ---------- 🎲 random events ----------
   After anything the hero does there is a small chance that something happens (never twice in a short while).
   ร่องรอย (heat, 0–100) = how much the other universes know about you: it brings more, and tougher, hunters.
   The open event is saved, so closing the page doesn't make it go away */
const heat=(c,n)=>{c.heat=clamp((c.heat||0)+n,0,100)};
const has=(c,...n)=>(c.disp.tr||[]).some(s=>n.some(x=>s.includes(x)));
const JUDGE={n:'ผู้พิพากษาแห่งมิติ',e:'⚖️',c:'#ffe066',p:[.5,0,0],ab:'คำพิพากษาลบล้าง',ad:'คริติคอล +10%',fx:{crit:.1},w:'ดาบพิพากษา'},SQUAD={n:'หน่วยเก็บกวาดมิติ',e:'🥷',c:'#ff8787',p:[0,.5,-.5],ab:'ล้อมปิดทาง',ad:'ตีซ้ำ 12%',fx:{extraHit:.12},team:3,sq:1,w:'ดาบสั้น'},
  MASK={n:'นักรบหน้ากากไร้ชื่อ',e:'🎭',c:'#e599f7',p:[0,.5,0],ab:'กระบวนท่าไร้ชื่อ',ad:'หลบ +10%',fx:{dodge:.1},w:'ดาบดำ'},DRAKE={n:'แม่มังกรเฝ้ารัง',e:'🐉',c:'#ff922b',p:[1,-.5,.5],ab:'เปลวไฟปกป้องลูก',ad:'ไฟเผาต่อเนื่อง',fx:{burn:.03,dotName:'ไฟมังกร'}},
  THUG={n:'โจรป่า',e:'🦹',c:'#e8590c',p:[.5,0,-.5],ab:'รุมกินโต๊ะ',ad:'คริติคอล +8%',fx:{crit:.08},team:3,w:'มีดโจร'},MIMIC={n:'หีบปีศาจ',e:'📦',c:'#c08552',p:[.5,-1,.5],ab:'งับไม่ปล่อย',ad:'ดูดเลือด 10%',fx:{lifesteal:.1}};
TEAM_MEMBERS[SQUAD.n]=[1,2,3].map(()=>['ผู้เก็บกวาด',SQUAD.e,SQUAD.c,['knife']]);TEAM_MEMBERS['ฝูง'+THUG.n]=[1,2,3].map(()=>[THUG.n,THUG.e,THUG.c,['knife']]);[JUDGE,MASK,DRAKE,MIMIC].forEach(m=>FOE_COL[m.n]=[m.c,m.c]);
/* somebody from another universe who is really about as strong as `cp` (the three closest, and everyone within one ขั้น); the last bit is evened out by one ขั้น at most */
function hunter(cp){
  const L=ENEMIES.slice(0,6).flatMap((R,i)=>R.filter(e=>!(e.fx.deathNote||e.fx.reviveMulti||e.fx.conq||e.fx.selfDmg||e.fx.wlv)).map(e=>({e,rd:i+1,d:cp-foeCp({fx:e.fx,base:Object.fromEntries(STATK.map((k,i)=>[k,e.s[i]]))})}))).sort((a,b)=>Math.abs(a.d)-Math.abs(b.d));
  const x=pickOf(L.filter((o,i)=>i<3||Math.abs(o.d)<=30)),up=clamp(Math.round(x.d/30)/2,-.5,.5);
  return {...rollEnemy({...x.e,s:x.e.s.map((v,i)=>i<3?clamp(v+up,0,13):v),fix:true}),rd:x.rd};
}
/* results: t text • m reward size • g gold • en energy • heat • item = lowest rarity • fight = reward size of the fight that starts */
const evR=(c,m)=>{const cp=heroCp(c);return {exp:Math.round((8+cp*.06)*m*(c.winny?1.25:1)),gold:Math.round((12+cp*.1)*m)}};
const say=(t,R={})=>({t,R}),risky=(t,R)=>({t,R,fi:1});
/* needs a stat: locked below it, and the better you are the surer it goes */
const byStat=(c,k,v,t,ok,bad)=>{const l=lvOf(c).lv[k];return {t,k,v,ok,lock:l<v,R:()=>Math.random()<clamp(.72+.07*(l-v),.72,.97)?ok:bad}};
/* what a choice gives when it works, shown under it (a pure gamble just says so) */
function evGain(c,o){
  const r=o.ok||(typeof o.R==='object'?o.R:null);if(!r) return '🎲 ลุ้นผลเอาเอง';const R=r.R||r,sg=n=>n>0?'+'+n:n,L=[];
  if(R.fight) L.push(`⚔️ ต้องสู้ — ชนะได้ EXP +${evR(c,R.fight).exp} • 🪙 +${evR(c,R.fight).gold}${R.item!=null?' • 🎁 ไอเทม':''}`);
  else{const e=R.m?evR(c,R.m):{exp:0,gold:0},exp=R.exp!=null?R.exp:e.exp,g=(R.g||0)+e.gold;if(exp) L.push(`EXP +${exp}`);if(g) L.push(`🪙 ${sg(g)}`);if(R.item!=null) L.push('🎁 ไอเทม')}
  if(R.heat) L.push(`🕵️ ร่องรอย ${sg(R.heat)}`);if(R.en) L.push(`⚡ ${sg(R.en)}`);if(R.sh) L.push(`💎 เศษมิติ +${R.sh}`);if(R.rev) L.push('📜 นับเป็นอีเวนต์ประจำเผ่า');
  return L.length?(R.fight?'':o.k?'✅ ถ้าสำเร็จ: ':'✅ ผลที่ได้: ')+L.join(' • '):'✅ ไม่ได้อะไรเพิ่ม แต่ก็ไม่เสียอะไร';
}
const byTrait=(c,names,t,R)=>has(c,...names)?[{t,trait:(c.disp.tr.find(s=>names.some(n=>s.includes(n)))||''),R}]:[];
const FL=(t,m)=>({fight:m,t});
const EV={
  /* ---- hunters ---- */
  hunt:{k:'h',e:'🎯',t:'ผู้ตามล่าข้ามจักรวาล',f:.85,d:(c,x)=>`${x.foe.sn}ก้าวออกมาจากรอยแยกมิติ “เจอตัวแล้ว... สิ่งที่ไม่ควรมีอยู่”`,o:(c,x)=>hunterOpts(c,x)},
  fake:{k:'h',e:'🧥',t:'ลูกค้าแปลกหน้า',ctx:['shop','food'],f:.82,d:(c,x)=>`ลูกค้าข้างๆ จ้องคุณนานผิดปกติ พอถอดฮู้ดออก... นั่นมัน${x.foe.sn}! เขาแฝงตัวมารอคุณอยู่`,o:(c,x)=>[
    byStat(c,'iq',4,'แกล้งทำเป็นพ่อค้า คุยเรื่องราคาของ',say('คุณเล่นบทเนียนมาก เขาขอโทษแล้วเดินจากไป',{m:.8,heat:-8}),say('เขาไม่เชื่อสักคำ!',{fight:1.2})),
    byStat(c,'spd',4,'พลิกโต๊ะใส่แล้ววิ่งออกหลังร้าน',say('คุณหายไปในฝูงชนก่อนที่เขาจะลุกทัน',{heat:3}),say('ประตูหลังล็อก!',{fight:1.2})),risky('ลงมือก่อนเลย',{fight:1.2})]},
  drill:{k:'h',e:'👁️',t:'มีคนแอบดูคุณฝึก',ctx:['train'],f:.85,d:(c,x)=>`${x.foe.sn}นั่งดูคุณฝึกอยู่บนกิ่งไม้ “พัฒนาเร็วแบบนี้ ปล่อยไว้ไม่ได้แล้วสินะ”`,o:(c,x)=>hunterOpts(c,x)},
  bounty:{k:'h',e:'📜',t:'ใบประกาศจับ',f:.8,d:(c,x)=>`ใบประกาศที่มีหน้าคุณแปะอยู่ทั่วเมือง และ${x.foe.sn}กำลังถือใบนั้นเดินตรงมา`,o:(c,x)=>[
    {t:`ยัดเงินปิดปาก 🪙 ${bribe(c)}`,lock:c.gold<bribe(c),why:'ทองไม่พอ',R:say('เขานับเงินแล้วฉีกใบประกาศทิ้ง “ฉันไม่เคยเห็นเธอ”',{g:-bribe(c),heat:-12})},
    byStat(c,'iq',5,'บอกว่าคนในรูปเป็นฝาแฝด แล้วชี้ทางผิดให้',say('เขาขอบคุณแล้ววิ่งไปอีกทาง',{m:.9,heat:-10}),say('“ฝาแฝดของข้อผิดพลาดก็ต้องลบเหมือนกัน”',{fight:1.2})),risky('ฉีกใบประกาศแล้วสู้',{fight:1.2})]},
  /* ---- the hard ones ---- */
  judge:{k:'x',e:'⚖️',t:'คำพิพากษาจากทุกจักรวาล',f:1,m:JUDGE,d:()=>'ท้องฟ้าแตกออก ผู้พิพากษาแห่งมิติลงมายืนตรงหน้า “ข้อผิดพลาดหมายเลขศูนย์ โทษของเจ้าคือการลบล้าง” อากาศรอบตัวแข็งค้าง ไม่มีทางให้หนี',o:()=>[risky('⚔️ ไม่มีทางเลือก ต้องสู้!',{fight:3.2,item:2})]},
  squad:{k:'x',e:'🥷',t:'ถูกล้อม!',f:.97,m:SQUAD,d:()=>'ประตูมิติเปิดพร้อมกันสามทิศ หน่วยเก็บกวาดปิดทางหนีทุกด้านก่อนที่คุณจะทันขยับ',o:()=>[risky('⚔️ ฝ่าวงล้อมออกไป!',{fight:2.8,item:1})]},
  mask:{k:'x',e:'🎭',t:'คำท้าจากคนไร้ชื่อ',f:1.05,m:MASK,d:()=>'นักรบสวมหน้ากากวางดาบลงตรงหน้า “ฉันก็เป็นความผิดพลาดเหมือนกัน มาดูกันว่าใครสมควรอยู่ต่อ”',o:(c)=>[risky('รับคำท้า (สู้ถึงตาย)',{fight:3.5,item:2}),byStat(c,'iq',6,'ชวนคุย: เราไม่จำเป็นต้องฆ่ากันเอง',say('เขานิ่งไปนาน แล้วมอบของบางอย่างให้ก่อนจากไป “อย่าให้พวกมันจับได้ล่ะ”',{m:1.5,item:1}),say('“พูดเก่งดีนี่” เขาส่ายหน้าแล้วเดินหายไปในหมอก',{})),say('ปฏิเสธ',{t:'เขาเก็บดาบแล้วเดินจากไปเงียบๆ'})]},
  nest:{k:'x',e:'🐉',t:'รังมังกรบนหน้าผา',f:.95,m:DRAKE,d:()=>'คุณเห็นแสงสีทองในรังบนหน้าผา ข้างๆ มีไข่มังกร และเงาขนาดใหญ่กำลังบินวนอยู่ไม่ไกล',o:(c)=>[risky('บุกเข้าไปเอาสมบัติ',{fight:3.2,item:2}),byStat(c,'spd',6,'พุ่งเข้าไปคว้าแล้ววิ่งก่อนมันกลับมา',say('ฉิวเฉียด! ขนตาไหม้ไปนิดเดียว',{m:1.6,item:1}),say('มันกลับมาพอดี!',{fight:2.8,item:1})),...byTrait(c,['ใจดี','นักผูกมิตร'],'ช่วยเอาไข่ที่กลิ้งตกกลับเข้ารัง',say('แม่มังกรก้มหัวให้ แล้วทิ้งเกล็ดทองไว้ให้คุณ',{m:2})),say('เดินผ่านไปเงียบๆ',{t:'สมบัติไม่คุ้มกับชีวิตที่มีอยู่ชีวิตเดียว'})]},
  /* ---- people who need help ---- */
  rob:{k:'p',e:'🛒',t:'พ่อค้าโดนปล้น',f:.75,m:THUG,d:()=>'เสียงร้องดังมาจากตรอก โจรป่าสามคนกำลังรุมพ่อค้าเร่',o:(c,x)=>[risky('เข้าไปช่วย',{fight:1.3}),byStat(c,'str',Math.max(3,x.foe.base.str+.5),'กำหมัดจนกระดูกลั่น แล้วจ้องหน้าทีละคน',say('พวกมันทิ้งของแล้ววิ่งหนีไปคนละทาง',{m:1.2,heat:2}),say('พวกมันคิดว่าคุณขู่เล่น!',{fight:1.3})),...byTrait(c,['ปากหมา','จอมโอ้อวด','ชอบทำเท่'],'ตะโกนด่าจนพวกมันงง',say('โจรทะเลาะกันเองว่าใครโดนด่าแรงกว่า พ่อค้าหนีไปได้และแอบยัดเงินให้คุณ',{m:1.2})),say('ทำเป็นไม่เห็น',{t:'คุณเดินผ่านไป... เสียงร้องค่อยๆ เงียบลง',heat:-2})]},
  lost:{k:'p',e:'👧',t:'เด็กหลงทาง',d:()=>'เด็กผู้หญิงตัวเล็กๆ ดึงชายเสื้อคุณ “หนูหาบ้านไม่เจอค่ะ...”',o:(c)=>[byStat(c,'spd',3,'อุ้มขึ้นหลังแล้ววิ่งหาบ้านให้',say('แม่ของเธอร้องไห้ขอบคุณ และยัดเงินใส่มือคุณ',{m:.9,heat:2}),say('วิ่งวนอยู่ครึ่งเมืองกว่าจะเจอ',{exp:12,en:-10})),byStat(c,'iq',4,'ถามรายละเอียดแล้วเดาทางจากรอยโคลนที่รองเท้า',say('ตรงเป๊ะ! เธอเรียกคุณว่านักสืบ',{m:1}),say('เดาผิดไปสองซอย แต่ก็เจอในที่สุด',{exp:10})),say('ฝากไว้กับยาม',{t:'ยามรับเด็กไปดูแล',exp:5})]},
  hurt:{k:'p',e:'🤕',t:'คนเจ็บข้างทาง',d:()=>'ชายคนหนึ่งนอนเลือดอาบอยู่ ในมือเขากำเข็มทิศข้ามมิติไว้แน่น... เขาเคยเป็นผู้ตามล่า',o:(c)=>[{t:'ซื้อยาให้ 🪙 25',lock:c.gold<25,why:'ทองไม่พอ',R:say('เขาเล่าเส้นทางของผู้ตามล่าให้ฟัง “ฉันเป็นหนี้เธอหนึ่งชีวิต”',{g:-25,heat:-15,exp:20})},byStat(c,'iq',5,'ปฐมพยาบาลเอง',say('เลือดหยุดไหล เขามอบเข็มทิศให้คุณไปขาย',{m:1.3,heat:-5}),say('คุณทำดีที่สุดแล้ว แต่เขาไม่รอด',{exp:12})),...byTrait(c,['ซาดิสม์','เลือดเย็น','เย็นชา','ยันเดเระ'],'ปิดปากเขาให้สนิท',say('ไม่มีใครรู้ว่าคุณเคยอยู่ตรงนี้',{heat:-20})),say('เดินหนี',{t:'ยิ่งรู้น้อย ยิ่งปลอดภัย'})]},
  seen:{k:'p',e:'🫢',t:'มีคนจำหน้าคุณได้',d:()=>'หญิงชราชี้มาที่คุณ มือสั่น “หน้าเหมือน... เหมือนในคำทำนายเลย!” คนรอบๆ เริ่มหันมามอง',o:(c)=>[byStat(c,'iq',4,'หัวเราะแล้วบอกว่าหน้าโหลแบบนี้มีทั่วเมือง',say('ทุกคนหัวเราะตาม แล้วแยกย้ายกันไป',{heat:-8,exp:12}),say('ไม่มีใครขำเลย...',{heat:10})),{t:'แจกเงินให้ลืม 🪙 30',lock:c.gold<30,why:'ทองไม่พอ',R:say('“ข้าตาฝาดไปเอง!”',{g:-30,heat:-10})},...byTrait(c,['ขี้อาย','ขี้ระแวง','ขี้ขลาด'],'ดึงฮู้ดลงแล้วหายตัวไปแบบที่ฝึกมาทั้งชีวิต',say('ไม่มีใครเห็นด้วยซ้ำว่าคุณไปทางไหน',{heat:-10})),say('เดินหนีเร็วๆ',{t:'ข่าวลือเริ่มแพร่ไปทั่วตลาด',heat:8})]},
  /* ---- finding things ---- */
  chest:{k:'f',e:'🧰',t:'หีบเก่าใต้ต้นไม้',f:.72,m:MIMIC,d:()=>'หีบไม้เก่าๆ โผล่พ้นดินขึ้นมาครึ่งหนึ่ง ไม่มีรอยเท้าใครอยู่แถวนี้เลย',o:(c)=>[{t:'เปิดเลย!',R:()=>Math.random()<.62?say('ข้างในมีของดีซ่อนอยู่!',{m:.8,item:0}):say('หีบมีฟัน!!',{fight:1.3,item:0})},byStat(c,'iq',5,'ตรวจดูให้ดีก่อนเปิด',say('คุณเจอกลไกกับดัก ปลดมัน แล้วหยิบของออกมาสบายๆ',{m:1,item:0}),say('คุณแน่ใจว่าเป็นกับดัก เลยไม่แตะมัน',{exp:8})),...byTrait(c,['ดวงเฮง','สายมู'],'หลับตาอธิษฐานแล้วเปิด',say('วันนี้ดวงดีจริงๆ!',{m:1.4,item:1})),say('ไม่ยุ่งดีกว่า',{t:'ของฟรีไม่มีในโลก'})]},
  purse:{k:'f',e:'👛',t:'ถุงเงินตกอยู่',d:()=>'ถุงเงินหนักๆ ตกอยู่กลางทาง ข้างหน้ามีชายชรากำลังคลำหาอะไรบางอย่าง',o:(c)=>[{t:'คืนให้เขา',R:say('เขาน้ำตาคลอ “คนดีแบบนี้ยังมีอยู่อีกหรือ”',{exp:26,heat:-3})},{t:'เก็บไว้เอง',R:say('หนักกว่าที่คิดแฮะ',{m:1,exp:0,heat:4})},...byTrait(c,['ขี้ขโมย','เจ้าเล่ห์'],'คืนถุง... แต่หยิบไว้ครึ่งหนึ่ง',say('เขาขอบคุณคุณยกใหญ่ คุณยิ้มอย่างไร้เดียงสา',{m:.8}))]},
  rift:{k:'f',e:'🌀',t:'รอยแยกมิติเล็กๆ',d:()=>'รอยแยกขนาดฝ่ามือลอยอยู่กลางอากาศ มันสั่นเหมือนจำคุณได้ มีบางอย่างส่องแสงอยู่อีกฝั่ง',o:(c)=>[byStat(c,'dur',5,'ล้วงมือเข้าไปหยิบ',say('แสบไปทั้งแขน แต่คุณคว้ามันมาได้!',{item:1,exp:15,heat:4}),say('มีมืออีกฝั่งจับคุณไว้! คุณกระชากหลุดออกมาแทบไม่ทัน',{en:-25,heat:12})),byStat(c,'iq',6,'ใช้พลังของตัวเองปิดรอยแยก',say('รอยแยกปิดสนิท ร่องรอยของคุณหายไปด้วย',{heat:-20,exp:25}),say('มันระเบิดใส่หน้าคุณ',{en:-20,exp:10})),say('ถอยห่าง',{t:'มันค่อยๆ หุบไปเอง',heat:2})]},
  herb:{k:'f',e:'🌿',t:'สมุนไพรเรืองแสง',d:()=>'สมุนไพรสีฟ้าเรืองแสงขึ้นอยู่ริมทาง กลิ่นหอมจนน้ำลายสอ',o:(c)=>[{t:'กินเลย',R:()=>Math.random()<.6?say('พลังพุ่งไปทั้งตัว!',{en:45}):say('ท้องไส้ปั่นป่วนไปหมด...',{en:-25})},byStat(c,'iq',4,'นึกออกว่าเคยอ่านเจอในตำรา',say('ต้องเด็ดเฉพาะใบอ่อน! ที่เหลือขายได้ราคาดี',{en:35,m:.6}),say('จำผิดเล่ม แต่โชคดีที่ยังไม่ได้กิน',{exp:6})),...byTrait(c,['ตะกละ'],'กินหมดทั้งต้นรวมราก',say('ท้องคุณย่อยได้ทุกอย่างจริงๆ',{en:60}))]},
  /* ---- everyday things ---- */
  arm:{k:'c',e:'💪',t:'เวทีงัดข้อ',d:()=>'ชายร่างยักษ์ตบโต๊ะ “ใครชนะข้าได้ เอาเงินไปเลย! ค่าลงแข่ง 20 ทอง”',o:(c)=>[c.gold<20?{t:'ลงแข่ง 🪙 20',lock:true,why:'ทองไม่พอ'}:byStat(c,'str',4,'ลงแข่ง 🪙 20',say('โต๊ะหักครึ่ง! คนทั้งตลาดเฮลั่น',{g:55,exp:12,heat:3}),say('แขนคุณแทบหลุด',{g:-20,exp:8})),say('ขอผ่าน',{t:'คุณยืนดูคนอื่นโดนทุ่มไปสามคน'})]},
  chess:{k:'c',e:'♟️',t:'วงหมากรุกข้างทาง',d:()=>'ชายชราเลื่อนกระดานมาตรงหน้า “สักตาไหมหลานเอ๊ย วางเดิมพัน 20 ทอง”',o:(c)=>[c.gold<20?{t:'นั่งลงเล่น 🪙 20',lock:true,why:'ทองไม่พอ'}:byStat(c,'iq',5,'นั่งลงเล่น 🪙 20',say('รุกฆาตใน 12 ตา ชายชราหัวเราะชอบใจ',{g:50,exp:16}),say('โดนหลอกกินม้าตั้งแต่ตาที่สาม',{g:-20,exp:10})),...byTrait(c,['นักวางแผน','เพอร์เฟกชันนิสต์','หนอนหนังสือ'],'อ่านเกมล่วงหน้าสิบตาแล้วค่อยนั่ง',say('ชายชรายกกระดานให้คุณเลย',{g:70,exp:20})),say('ไม่ว่าง',{t:'“เสียดาย หาคนเล่นด้วยยากจริงๆ”'})]},
  race:{k:'c',e:'🐎',t:'วิ่งแข่งกับม้า',d:()=>'คณะละครสัตว์ตั้งรางวัลให้คนที่วิ่งชนะม้าของพวกเขา',o:(c)=>[byStat(c,'spd',4,'ลงวิ่ง',say('ม้าหยุดวิ่งแล้วมองคุณอย่างนับถือ',{m:1.2,heat:3}),say('สะดุดก้อนหินก่อนเส้นชัยนิดเดียว',{exp:10,en:-10})),say('ยืนดู',{t:'ม้าชนะอีกแล้ว',exp:3})]},
  rain:{k:'c',e:'🌧️',t:'พายุฝนกระหน่ำ',d:()=>'ฝนเทลงมาไม่ลืมหูลืมตา ถนนว่างเปล่า ไม่มีใครเห็นคุณเลย',o:(c)=>[byStat(c,'sta',4,'ฝึกกลางฝน',say('ฝนล้างทั้งเหงื่อและร่องรอยของคุณ',{exp:30,en:-10,heat:-5}),say('เป็นหวัดซะงั้น',{en:-25,exp:10})),{t:'หลบฝนใต้ชายคา',R:say('ได้งีบหลับสบายๆ',{en:20,heat:-5})}]},
  seer:{k:'c',e:'🔮',t:'หมอดูตาบอด',d:()=>'หมอดูตาบอดจับมือคุณไว้ “เธอ... ไม่มีเส้นชะตาเลย” เขากระซิบ “ข้าช่วยซ่อนเธอได้”',o:(c)=>[{t:'จ่าย 🪙 20 ให้ช่วยซ่อน',lock:c.gold<20,why:'ทองไม่พอ',R:say('เขาเป่าควันใส่คุณ ร่องรอยของคุณจางลง',{g:-20,heat:-20})},...byTrait(c,['สายมู'],'แลกเปลี่ยนวิชากัน',say('คุณทั้งคู่ตาลุกวาวเรื่องไพ่ยิปซีไปครึ่งวัน',{heat:-25,exp:15})),say('ดึงมือออก',{t:'“ระวังคนที่ถือตาชั่งไว้ให้ดีล่ะ”'})]}
};
const bribe=c=>Math.round(20+heroCp(c)*.12);
function hunterOpts(c,x){const f=x.foe.base,l=lvOf(c).lv;return [
  risky('สู้! อย่าให้เขากลับไปบอกใคร',{fight:1.3}),
  byStat(c,'str',Math.min(13,f.str+1),'ปล่อยจิตสังหารข่มขวัญ',say(`${x.foe.sn}เหงื่อตก แล้วถอยกลับเข้ารอยแยกไป แต่เขาเห็นหน้าคุณแล้ว`,{m:1,heat:6}),say('เขาไม่กลัวเลยสักนิด',{fight:1.3})),
  byStat(c,'iq',Math.min(9,Math.max(4,f.iq)),'ไกล่เกลี่ย: ทำให้เขาสงสัยว่าคนที่สั่งเขามาพูดความจริงหรือเปล่า',say('เขาลดอาวุธลง “ฉัน... จะบอกว่าหาเธอไม่เจอ”',{m:1.1,heat:-12}),say('“อย่ามาเล่นลิ้น!”',{fight:1.3})),
  byStat(c,'spd',Math.max(3,f.spd+.5),'หนี!',say('คุณเร็วกว่า เขาตามไม่ทัน',{heat:5}),say('เขาดักหน้าไว้แล้ว!',{fight:1.2})),
  ...byTrait(c,['นักผูกมิตร','ผู้นำ','ร่าเริง'],'ยื่นมือให้ แล้วชวนกินข้าว',say('เขางงจนลืมว่ามาทำอะไร คุณได้เพื่อนใหม่ที่จะไม่บอกใคร',{m:1.2,heat:-15})),
  ...byTrait(c,['คลั่งการต่อสู้','กระหายการต่อสู้','บ้าระห่ำ','ซาดิสม์'],'ยิ้มกว้าง แล้วพุ่งเข้าใส่ก่อน!',FT(1.8))]}
const FT=m=>({t:'คุณรอเวลานี้มาทั้งวันแล้ว!',R:{fight:m}});
/* something was done: maybe an event opens. ctx = where the hero is. Returns true if it took over the screen */
function act(c,ctx){
  if(c.ev||!c.full&&!c.lv) return false;if(c.th&&c.day>=c.th.at){arrive(c);return true}c.evN=(c.evN||0)+1;heat(c,-.4);
  if(c.evN<5||Date.now()-(c.evT||0)<90e3||Math.random()>=Math.min(.22,.05+.02*(c.evN-5))){save();return false}
  c.ev=newEvent(c,ctx);c.evN=0;c.evT=Date.now();save();evView(c);SFX.whoosh();return true;
}
function newEvent(c,ctx,id){
  const cp=heroCp(c),rk=rankOf(cp),h=c.heat||0,x=Math.random(),pX=h>=100?1:clamp(.03+.025*rk+h*.0018,0,.38),pH=.24+h*.0035;   /* strong or well-known heroes draw the hard ones; a weak one can still be unlucky */
  if(!id&&raceKey(c)&&(c.rp||[]).some(g=>g.k==='rev')&&x>=pX&&Math.random()<.3) id='kin';   /* a goal that needs the race's event makes it come up more */
  if(!id){const k=x<pX?'x':x<pX+pH?'h':null,L=Object.keys(EV).filter(i=>(k?EV[i].k===k:!'xh'.includes(EV[i].k))&&(!EV[i].ctx||EV[i].ctx.includes(ctx))&&i!==c.evL&&(i!=='kin'||raceKey(c)));id=h>=100?'judge':pickOf(L)}
  const E=EV[id],q=E.f?Math.max(60,cp*E.f*(.96+Math.random()*.08)):0;c.evL=id;if(h>=100) c.heat=55;
  return {id,ctx,foe:!E.f?null:E.m?qFoe(E.m,q):hunter(q)};
}
const EVC={h:'#ff5468',x:'#cc5de8',p:'#4dabf7',f:'#ffc83d',c:'#69db7c'},EVN={h:'🎯 ผู้ตามล่า',x:'☠️ เหตุการณ์ร้ายแรง',p:'🙏 มีคนต้องการคุณ',f:'✨ พบบางอย่าง',c:'🍃 ระหว่างทาง'};
function evView(c){
  const x=c.ev,E=EV[x.id],O=E.o(c,x),forced=O.length===1&&O[0].fi;busy=true;clearInterval(clock);cancelAnimationFrame(tAnim);view('เหตุการณ์','🎲');
  body(`<div class="stCard stBig stEv" style="--ec:${EVC[E.k]}"><span class="stTag">${EVN[E.k]}</span><div>${evArt(x.id,x)}</div><h3>${esc(E.t)}</h3><p>${esc(E.d(c,x))}</p>
    ${x.foe&&(E.k==='h'||E.k==='x')?`<h3 style="margin-top:10px">📊 เทียบค่าพลัง</h3><p class="muted">${esc(x.foe.full)}<br>${esc(x.foe.ab)} — ${esc(x.foe.ad)}</p>${vsTable(c,x.foe)}`:''}
    ${O.map((o,i)=>`<button class="stOp${o.trait?' tr':''}${o.fi?' fi':''}" data-op="${i}" ${o.lock?'disabled':''}>${o.lock?'🔒 ':''}${esc(o.t)}<small>${o.k?`${STATS[o.k].e} ใช้${STATS[o.k].n} — ${o.lock?`ต้องมี "${esc(tierName(o.k,Math.ceil(o.v/stepOf(o.k))*stepOf(o.k)))}" ขึ้นไป`:'คุณทำได้ แต่ก็อาจพลาด'}`:o.trait?`จากนิสัย ${esc(o.trait)}`:o.fi?'💀 สู้ถึงตาย: แพ้ = ตายถาวร':o.lock?o.why||'':''}${o.lock?'':`<span class="stGain">${evGain(c,o)}</span>`}</small></button>`).join('')}
    ${forced?'<p class="muted" style="margin-top:8px">หนีไม่ได้ และเจรจาไม่ได้</p>':''}</div>`);
  on('[data-op]',b=>{const o=O[+b.dataset.op];document.querySelectorAll('#stBody [data-op]').forEach(z=>z.disabled=true);let r=typeof o.R==='function'?o.R():o.R;if(!r) return hub();
    const t=r.R?(r.t!==o.t?r.t:r.R.t||''):r.t||'',R=r.R||r;R.fight?evFight(c,x,R,t):evDone(c,x,R,t)});sec.scrollIntoView({block:'start'});
}
async function evFight(c,x,R,t){
  const E=EV[x.id];if(t) await talk([[x.foe.e+'|'+x.foe.sn,t]]);
  const res=await duel(c,x.foe,`🎲 ${E.t}`,x.foe.rd||1,false,E.k==='h'||E.k==='x'&&x.id!=='nest'?'rift':'forest');
  if(died(res)) return die(c,x.foe,`เหตุการณ์ "${E.t}"`,res);
  const win=res.winner==='A',hunt=E.k==='h'||x.id==='judge'||x.id==='squad';if(win&&hunt) c.kills=(c.kills||0)+1;if(win) winTraits(c,x.foe);
  evDone(c,x,win?{m:R.fight,item:R.item,heat:hunt?-15:0,sh:E.k==='x'?8:hunt?3:1}:{heat:8},win?(hunt?'ผู้ตามล่าล้มลง ไม่เหลือใครกลับไปรายงาน':'คุณเป็นฝ่ายชนะ!'):'หมดแรงกันทั้งคู่ คุณฉวยจังหวะหนีออกมาได้',win?1:-1);
}
function evDone(c,x,R,t,snd){
  const E=EV[x.id],r=R.m?evR(c,R.m):{exp:0,gold:0},exp=R.exp!=null?R.exp:r.exp,gold=(R.g||0)+r.gold,lv0=c.lv;let it=null;
  if(R.item!=null){it=newItem(curCh(c),R.item);if(c.bag.length<BAG_MAX) c.bag.push(it);else{c.gold+=sellP(it);it=null;toast('🎒 กระเป๋าเต็ม ขายไอเทมที่ได้ให้อัตโนมัติ',3000)}}
  energy(c);const g0=c.gold;c.gold=Math.max(0,c.gold+gold);if(R.en){c.en=clamp(c.en+R.en,0,enMax(c));if(R.en<0) c.used=(c.used||0)-R.en}if(R.sh) D.shard+=R.sh;if(R.rev) c.rev=(c.rev||0)+1;const h0=c.heat||0;if(R.heat) heat(c,R.heat);const up=addExp(c,exp),dh=Math.round((c.heat||0)-h0),dg=c.gold-g0;c.ev=null;c.evT=Date.now();c.evC=(c.evC||0)+1;save();busy=false;
  const sg=n=>n>0?'+'+n:n,L=[exp?`EXP <b>+${exp}</b>`:'',dg?`🪙 <b>${sg(dg)}</b>`:'',R.sh?shards('+'+R.sh):'',R.en?`⚡ <b>${sg(R.en)}</b>`:'',dh?`🕵️ ร่องรอย <b style="color:${dh<0?'var(--good)':'var(--bad)'}">${sg(dh)}</b>`:''].filter(Boolean);
  view('เหตุการณ์','🎲');snd>0?rankSFX('A'):snd<0?rankSFX('D'):SFX.sparkle();
  body(`<div class="stCard stBig stEv" style="--ec:${EVC[E.k]}"><div>${evArt(x.id,x)}</div><h3>${esc(E.t)}</h3><p>${esc(t||'')}</p>${L.length?`<p>${L.join(' • ')}</p>`:''}${up?`<p class="syn" style="font-size:18px;font-weight:800">⬆️ LEVEL UP! Lv.${lv0} → Lv.${c.lv}<br><span style="font-size:14px">ได้แต้มอัป +${up*ptUp(c)}</span></p>`:''}</div>
    ${it?`<div class="stCard"><h3>🎁 ได้ไอเทม</h3>${itemRow(it,`<button class="btn sm" id="stEq">ใส่เลย</button>`)}</div>`:''}<div class="stRowB"><button class="btn gold" id="stHub">ไปต่อ ➜</button></div>`);
  if($('#stEq')) $('#stEq').onclick=()=>{equip(c,it.id);clip('equip');$('#stEq').textContent='✅ ใส่แล้ว';$('#stEq').disabled=true};
  $('#stHub').onclick=()=>hub(x.ctx);
}
/* an odd job: a few seconds of work, drawn with the training scenes */
function doWork(c,i){
  const q=c.q[i],w=WORK[q.w];if(energy(c)<EN_WORK) return toast('⚡ พลังงานไม่พอ — กินอาหาร หรือกด 🌙 นอนพัก (ฟรี)',2200);busy=true;clearInterval(clock);
  spend(c,EN_WORK);save();put(`<div class="stCard stBig"><h3>${esc(w.n)}</h3><canvas id="stScene" width="214" height="120" role="img" aria-label="${esc(w.n)}"></canvas><p class="muted" style="margin-top:8px">กำลังทำงาน...</p><div class="stBar" style="height:12px"><i id="stWk" style="width:0;transition:none"></i></div></div>`);
  document.querySelectorAll('#stBody .stTabs button').forEach(b=>b.disabled=true);
  const cv=$('#stScene'),g=cv.getContext('2d',{willReadFrequently:true}),t0=performance.now(),ms=5000,id=w.k+w.sc;bgm(AMB[id]);g.scale(2/3,2/3);
  const f=now=>{if(!cv.isConnected) return;const p=Math.min(1,Math.max(0,(now-t0)/ms));try{scene(g,c,w.k,w.sc,(now-t0)/1000*1.5,0);moveSnd(id,(now-t0)/1000*1.5,.7);if(window.pix8) pix8(g)}catch(e){}$('#stWk').style.width=p*100+'%';if(p<1) requestAnimationFrame(f)};requestAnimationFrame(f);
  setTimeout(()=>{if(cv.isConnected) questDone(c,i,true,'งานเสร็จเรียบร้อย ชาวบ้านขอบคุณมาก!')},ms+150);
}

/* every race / trait / power / item the hero carries, with what it does, and the totals they add up to in a fight */
const PWALL=()=>Object.values(LISTS).flatMap(L=>L.list||[]),ITALL=()=>Object.values(ITEMKINDS).flatMap(k=>k.list||[]);
function srcInfo(s){
  const f=s.kind==='race'?SUB_BY[s.name]:s.kind==='trait'?TRAITS.find(t=>t.n===s.name):s.kind==='power'?PWALL().find(p=>p.n===baseName(s.name)):s.kind==='item'?ITALL().find(t=>t.n===s.name):null;
  return {e:f?(s.kind==='power'?RAR[f.r].e:f.e):'✨',n:s.name,d:f&&f.d||s.d||''};
}
const TOT=[['dmg','ดาเมจ','x'],['crit','คริติคอล','%'],['dodge','หลบ','%'],['reduce','ลดดาเมจ','%'],['pierce','เจาะเกราะ','%'],['extraHit','ตีซ้ำ','%'],['lifesteal','ดูดเลือด','%'],['regen','ฟื้น HP/เทิร์น','%'],['stun','ทำมึน','%'],['reflect','สวนกลับ','%'],['hpMul','HP','x']];
function heroInfo(c){
  const KD=[['race','Passive เผ่า'],['trait','นิสัย'],['power','พลัง'],['item','ไอเทมคู่ตัว']],m=lvOf(c).m;
  const tot=TOT.filter(([k,,u])=>u==='x'?Math.abs((m[k]||1)-1)>.001:m[k]>0).map(([k,n,u])=>`<span class="stTag">${n} ${u==='x'?'x'+(+m[k].toFixed(2)):'+'+Math.round(m[k]*100)+'%'}</span>`).concat(m.first?['<span class="stTag">ตีก่อนเสมอ</span>']:[],m.sureHit?['<span class="stTag">ตีโดนเสมอ</span>']:[]);
  return `<div class="stCard"><h3>${c.e} ${esc(c.race)}</h3>${KD.map(([k,l])=>{const L=c.src.filter(s=>s.kind===k).map(srcInfo);return L.length?`<p style="margin:10px 0 4px"><b>${l}</b></p>${L.map(x=>{const r=k==='item'?relSvg(x.n,44):'';return `<div class="stQ" style="padding:8px 10px${r?';display:flex;gap:9px;align-items:center':''}">${r}<div><b>${r?'':x.e+' '}${esc(x.n)}</b>${x.d?`<br><span class="muted" style="font-size:13px">${x.d}</span>`:''}</div></div>`}).join('')}`:''}).join('')}
    <p style="margin:12px 0 4px"><b>รวมทุกอย่าง (ตอนสู้)</b></p><div>${tot.length?tot.join(' '):'<span class="muted">ยังไม่มีความสามารถพิเศษ</span>'}</div></div>`;
}

/* the points a tier takes: 4 for a full one, and from level 3 up one more for each level, so the higher a stat the harder the next ขั้น (a finer tier is half as long) */
const tierW=(k,i)=>{const T=TIERS[k];return T[i+1]?T[i+1].v-T[i].v:.5};
const ptsIn=(k,v)=>{const i=tierAt(k,v);return Math.max(1,Math.round(tierW(k,i)*2*(4+Math.max(0,Math.floor(TIERS[k][i].v)-2))))};
/* how far into its tier a stat is: one mark = one point */
const pips=(k,v)=>{const T=TIERS[k],i=tierAt(k,v);if(!T[i+1]) return '';const all=ptsIn(k,v),n=clamp(Math.floor((v-T[i].v)/tierW(k,i)*all+.02),0,all-1);return '◆'.repeat(n)+'◇'.repeat(all-n)};
/* the five stats and the points to raise them */
const STAT_D={str:'ยิ่งสูงยิ่งตีแรง',spd:'ออกตัวก่อน ตีโดนง่าย และหลบได้บ่อยขึ้น',dur:'โดนโจมตีแล้วเจ็บน้อยลง',sta:'HP มากขึ้น เหนื่อยช้าลง และพลังงานต่อวันเยอะขึ้น',iq:'โจมตีแม่นขึ้น และติดคริติคอลบ่อยขึ้น'};
function statUp(k){const c=C();if(!c.fq||busy||lvOf(c).lv[k]>=16) return;const v=lvOf(c).lv[k],p=((c.pq||{})[k]||0)+tierW(k,tierAt(k,v))*8/ptsIn(k,v),r=Math.round(p);c.fq--;c.pq=c.pq||{};c.pq[k]=Math.abs(p-r)<.01?r:p;save();   /* back on the grid when a tier is full */SFX.sparkle();hub()}
function statCard(c,say){
  const a=lvOf(c),g=Math.round(grow(c.lv)*100);
  return `<div class="stCard"><h3>ค่าพลัง <span class="muted" style="font-size:14px;font-weight:400">❤️ HP ${maxHp({lv:a.lv,m:a.m})}</span></h3>${c.fq?`<p class="syn">มีแต้มอัป ${c.fq} แต้ม</p>`:''}${c.full?'':`<p class="muted">ตัวละครแบบเก่า: ใช้ได้ ${g}% ของค่าที่สุ่มได้${g<100?` (เต็มตอน Lv.${FULL_LV})`:''}</p>`}
    ${STATK.map((k,i)=>{const p=(c.pt[k]||0)+((c.pq||{})[k]||0)/4,t=c.tr[k]||0;return `<div class="stStat" style="--i:${i}" title="${STAT_D[k]}"><span>${STATS[k].e}</span><span>${STATS[k].n}<span class="tv" style="display:block">${esc(tierName(k,a.lv[k]))} <span class="muted" title="ความคืบหน้าในขั้นนี้">${pips(k,a.lv[k])}</span><span class="muted" style="font-size:12px"> ${tierAt(k,a.lv[k])+1}/${TIERS[k].length}</span></span>${say?`<small>${STAT_D[k]}</small>`:''}<small>${[p?`แต้ม +${+p.toFixed(2)}`:'',t?`ฝึก +${t}`:''].filter(Boolean).join(' • ')}</small></span><button class="stPlus" data-up="${k}" aria-label="เพิ่ม${STATS[k].n}" ${c.fq&&a.lv[k]<16?'':'disabled'}>+</button></div>`}).join('')}</div>`;
}
/* small screens and 9:16: the same sheet as a scene that slides in from the right */
function sheetShow(){
  if(busy||$('#stShow')) return;const o=document.createElement('div');o.id='stShow';o.setAttribute('role','dialog');o.setAttribute('aria-label','ข้อมูลตัวละคร');
  const close=()=>{o.classList.add('out');setTimeout(()=>o.remove(),230);const b=$('#stFaceB');b&&b.focus({preventScroll:true})};
  const draw=()=>{const c=C(),y=(o.firstChild||{}).scrollTop||0;
    o.innerHTML=`<div class="pn"><button class="x" aria-label="ปิด">✕</button><div class="hd">${doll(c)}<div><b>${esc(c.name)}</b><br>${c.e} ${esc(c.race)}<br><span class="muted">Lv.${c.lv} • พลังรบ ${heroCp(c)}<br>✨ ${FORM_N[formOf(c)]}</span></div></div>${statCard(c,true)}<div class="late">${heroInfo(c)}</div></div>`;
    o.firstChild.scrollTop=y;o.querySelector('.x').onclick=close;o.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{statUp(b.dataset.up);o.classList.add('still');draw()})};
  draw();o.onclick=e=>{if(e.target===o) close()};o.onkeydown=e=>{if(e.key==='Escape') close()};document.body.append(o);o.querySelector('.x').focus({preventScroll:true});SFX.whoosh();
}

/* ---------- training scenes: the stronger the stat already is, the crazier the exercise ---------- */
const EX_AT=[2.5,4,5.5,7,8.5],exTier=v=>{let i=0;while(i<5&&v>=EX_AT[i]) i++;return i};   /* 8.5 = ระดับกาแล็กซี */
const EX={
  str:['วิดพื้นในสวน','ยกบาร์เบลหนักเท่าตัว','ต่อยหินยักษ์ให้แตก','แบกภูเขาทั้งลูก','ดันดาวเคราะห์ให้เคลื่อน','นั่งสมาธิถอดร่าง ไปฝึกในอีกมิติ'],
  spd:['วิ่งเหยาะๆ รอบสวน','วิ่งแข่งกับรถ','วิ่งบนผิวน้ำ','วิ่งรอบโลกหลายรอบ','วิ่งแข่งกับแสง','วิ่งทะลุกาลเวลา'],
  dur:['ยืนรับน้ำตก','ให้ท่อนซุงฟาดใส่','ยืนรับลูกปืนใหญ่','แช่บ่อลาวา','เอาตัวรับอุกกาบาต','นั่งสมาธิใจกลางหลุมดำ'],
  sta:['กระโดดเชือก','ปีนบันไดพันขั้น','ว่ายน้ำข้ามทะเล','ปีนยอดเขากลางพายุหิมะ','วิ่งบนดวงจันทร์แบบไม่มีอากาศ','ฝึกในห้องที่ 1 วันเท่ากับ 1 ปี'],
  iq:['อ่านหนังสือกองโต','เล่นหมากรุกกับตัวเอง','แก้สมการเต็มกระดาน','เล่นหมากรุกพร้อมกันร้อยกระดาน','ถอดรหัสภาษาของดวงดาว','รับความรู้ของทั้งจักรวาล']
};
/* things in the scenes, drawn on the canvas in a 40×40 box around (0,0) */
const pa=(g,d,f,s='#10121c',w=1.4)=>{const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke(p)}},ci=(g,x,y,r,f,s,w=1.4)=>{g.beginPath();g.arc(x,y,r,0,7);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}};
const clockP=k=>(g,t)=>{ci(g,0,0,17,'#c9a227','#10121c');ci(g,0,0,13.5,'#fffdf2');for(let i=0;i<12;i++){const a=i/12*6.283;pa(g,`M${Math.cos(a)*11} ${Math.sin(a)*11}L${Math.cos(a)*13} ${Math.sin(a)*13}`,null,'#333',1.2)}const a=t*6+k,b=t*.8+k;pa(g,`M0 0L${Math.cos(a)*10} ${Math.sin(a)*10}`,null,'#111',1.6);pa(g,`M0 0L${Math.cos(b)*6.5} ${Math.sin(b)*6.5}`,null,'#c92a2a',2.4)};
const glassP=(g,t)=>{pa(g,'M-11 -16H11Q11 -5 2 0Q11 5 11 16H-11Q-11 5 -2 0Q-11 -5 -11 -16Z','#d0ebffcc');pa(g,'M-8 -9H8Q7 -4 0 -1Q-7 -4 -8 -9Z','#ffd43b',null);pa(g,'M-9 15Q0 5 9 15Z','#ffd43b',null);pa(g,`M0 -1V${6+4*Math.sin(t*9)}`,null,'#ffd43b',1.6);pa(g,'M-14 -19H14V-15H-14Z M-14 15H14V19H-14Z','#8a5a33')};
const PROP={
  '🌳':g=>{pa(g,'M-3.6 4H3.6L5 20H-5Z','#7a4a26');ci(g,-9,-1,9,'#2f8f4e','#1c5a30');ci(g,9,-1,9,'#2f8f4e','#1c5a30');ci(g,0,-9,11,'#3fae62','#1c5a30');ci(g,-4,-12,4,'#69d68a')},
  '☁️':g=>{g.fillStyle='#ffffffee';for(const [x,y,r] of [[-11,3,7],[-2,-2,10],[9,2,8]]) ci(g,x,y,r,'#fffffff0');g.fillRect(-12,3,22,7)},
  '🏎️':(g,t)=>{pa(g,'M-20 6L-18 0L-8 -1L-3 -7H6L12 -1L20 1V7Z','#e03131');pa(g,'M-2 -5.6H5L9 -1H-5Z','#a5d8ff');pa(g,'M-20 -6h7v4h-7Z','#1c1c27');pa(g,'M-6 2H14','#fff','#fff',1.6);for(const x of [-12,11]){ci(g,x,8,5,'#1c1c27','#10121c');ci(g,x,8,2.2,'#ced4da');pa(g,`M${x} 8L${x+4*Math.cos(t*30)} ${8+4*Math.sin(t*30)}`,null,'#ced4da',1)}},
  '💥':g=>{pa(g,'M0 -19L5 -8L16 -13L10 -2L20 4L8 6L11 18L1 10L-8 19L-8 7L-20 6L-10 -2L-17 -13L-5 -8Z','#ff922b','#c92a2a');pa(g,'M0 -10L3 -4L9 -6L6 0L11 3L4 4L5 10L0 6L-5 10L-4 4L-11 3L-6 -1L-9 -7L-3 -4Z','#ffe066',null)},
  '🌋':(g,t)=>{for(let i=0;i<4;i++){const q=(t*.5+i/4)%1;ci(g,Math.sin(i*2+t)*5*q,-9-q*18,3+q*5,`rgba(90,90,100,${.6*(1-q)})`)}pa(g,'M-20 19L-7 -9H7L20 19Z','#5c3a30');pa(g,'M-7 -9H7L4 -2L6 6L1 3L-1 12L-4 2L-6 5Z','#ff6b00','#c92a2a',1);pa(g,'M-6 -9Q0 -14 6 -9Q0 -6 -6 -9Z','#ffd43b',null)},
  '☀️':(g,t)=>{for(let i=0;i<8;i++){const a=i*.785+t*.4;pa(g,`M${Math.cos(a)*13} ${Math.sin(a)*13}L${Math.cos(a)*19} ${Math.sin(a)*19}`,null,'#ffd43b',3)}ci(g,0,0,11,'#ffd43b','#f08c00')},
  '🦈':(g,t)=>{pa(g,'M-19 2Q-6 -10 12 -4L20 -11L17 1L20 9L11 5Q-4 12 -19 2Z','#6c7f94');pa(g,'M-3 -7L4 -17L7 -5Z','#5a6b7e');pa(g,'M-19 2Q-8 8 2 7Q-8 4 -14 2Z','#e9eef4');pa(g,'M-15 3l2 2.4 1.6-2 1.6 2.2 1.6-1.8',null,'#10121c',1);ci(g,-11,-1.6,1.3,'#111')},
  '🌍':(g,t)=>{ci(g,0,0,18,'#2f7fd6','#174a86');g.save();g.beginPath();g.arc(0,0,17.4,0,7);g.clip();g.translate((t*4)%36,0);for(const x of [-36,0]){pa(g,`M${x-12} -9Q${x-4} -15 ${x+3} -8Q${x+1} 1 ${x-6} 2Q${x-13} -1 ${x-12} -9Z M${x+5} 2Q${x+13} 0 ${x+13} 8Q${x+8} 15 ${x+4} 9Z`,'#4f9d52',null)}g.restore();ci(g,-5,-6,18,null,'#ffffff22',2)},
  '📖':g=>{pa(g,'M0 -8Q-9 -14 -19 -10V10Q-9 7 0 12Q9 7 19 10V-10Q9 -14 0 -8Z','#7a2e1a');pa(g,'M0 -7Q-8 -12 -16.5 -9V8Q-8 6 0 10Q8 6 16.5 8V-9Q8 -12 0 -7Z','#fff8e1');pa(g,'M0 -7V10 M-13 -5L-4 -4 M-13 0L-4 1 M4 -4L13 -5 M4 1L13 0',null,'#a08a6a',1.2)},
  '♞':g=>{pa(g,'M-10 17H11V12H-10Z','#1c1f33','#e9ecef',1.2);pa(g,'M-7 12Q-8 4 -1 -1Q-7 1 -11 -1L-12 -5L-2 -13L-1 -18L3 -14Q13 -9 10 12Z','#2b3052','#e9ecef',1.2);ci(g,-2,-7,1.2,'#e9ecef')},
  '🕐':clockP(0),'🕓':clockP(1),'🕖':clockP(2.4),'🕘':clockP(4),'⏳':glassP,'⌛':glassP,
  '📚':g=>{pa(g,'M-15 6H13V14H-15Z','#c92a2a');pa(g,'M-12 -2H16V6H-12Z','#1c7ed6');pa(g,'M-14 -10H11V-2H-14Z','#2f9e44');pa(g,'M-15 10H13 M-12 2H16 M-14 -6H11',null,'#ffffff66',1)},
  '🔢':g=>{pa(g,'M-16 -16H16V16H-16Z','#364fc7');g.font='800 13px FWI,Prompt,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('1 2',0,-6);g.fillText('3 4',0,8)},
  '🧬':(g,t)=>{for(let i=0;i<9;i++){const y=-16+i*4,a=t*3+i*.7,x=Math.sin(a)*9;pa(g,`M${x} ${y}L${-x} ${y}`,null,'#ced4da',1.2);ci(g,x,y,2.2,'#ff6b9d');ci(g,-x,y,2.2,'#4dabf7')}},
  '⚛️':(g,t)=>{for(let i=0;i<3;i++){g.save();g.rotate(i*1.047+t*.5);g.beginPath();g.ellipse(0,0,18,6.5,0,0,7);g.strokeStyle='#66d9e8';g.lineWidth=1.8;g.stroke();ci(g,18*Math.cos(t*4+i),6.5*Math.sin(t*4+i),2.4,'#fff');g.restore()}ci(g,0,0,4,'#ffd43b')},
  '🌌':(g,t)=>{g.save();g.rotate(t*.6);for(let i=0;i<26;i++){const a=i*.5,r=i*.7;ci(g,Math.cos(a)*r,Math.sin(a)*r*.6,1.6,i%3?'#d0bfff':'#fff3bf')}ci(g,0,0,3.6,'#fff');g.restore()},
  '💡':g=>{ci(g,0,-4,12,'#ffe066','#b8860b');pa(g,'M-5 8H5V14H-5Z','#adb5bd');pa(g,'M-4 -3Q-2 -8 0 -3Q2 -8 4 -3L2 7H-2Z',null,'#b8860b',1.4)},
  '📜':g=>{pa(g,'M-11 -14H11V12Q0 16 -11 12Z','#f1dfb5');pa(g,'M-14 -17H14V-12H-14Z','#d9bd82');pa(g,'M-6 -7H6 M-6 -2H7 M-6 3H4',null,'#8a6b3a',1.4)}
};
PROP['🏮']=g=>{pa(g,'M0 -20V-12','#10121c','#10121c',1.4);pa(g,'M-9 -10Q-13 0 -9 10H9Q13 0 9 -10Z','#e03131');pa(g,'M-6 -13H6V-10H-6Z M-6 10H6V13H-6Z','#c9a227');pa(g,'M-4 -9Q-7 0 -4 9M4 -9Q7 0 4 9',null,'#ff8787',1.2);pa(g,'M0 13V20',null,'#ffd43b',2)};
/* ---------- the places behind the training and the odd jobs, on the same 320×180 stage. Drawn once each (BGC), so they can hold plenty of detail ---------- */
const BGC={},shd=(h,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(h.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('');
const kit=g=>{const R=n=>{const x=Math.sin(n*127.1)*43758.5;return x-Math.floor(x)},S=Math.sin;
  const rc=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},pt=(d,c)=>pa(g,d,c,null),ln=(d,c,w=2)=>pa(g,d,null,c,w),dt=(x,y,r,c)=>ci(g,x,y,r,c),el=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
  const sky=(...c)=>{const q=g.createLinearGradient(0,0,0,180);c.forEach((v,i)=>q.addColorStop(i/(c.length-1),v));rc(0,0,480,180,q)};
  const glow=(x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');rc(x-r,y-r,2*r,2*r,q)};
  const hill=(y,a,n,c,s=0)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,180);for(let x=0;x<=480;x+=6) g.lineTo(x,y-a*(.5+.5*S(x*n+s))-a*.25*S(x*n*2.7+s*2));g.lineTo(480,180);g.fill()};
  const peaks=(y,h,w,c,snow,s=0)=>{for(let i=-1;i*w*.7<330;i++){const x=i*w*.7+R(i+s)*w*.3,q=h*(.6+.4*R(i+s+5));pt(`M${x} ${y}L${x+w/2} ${y-q}L${x+w} ${y}Z`,c);pt(`M${x+w/2} ${y-q}L${x+w} ${y}H${x+w*.55}L${x+w*.6} ${y-q*.45}Z`,shd(c,.8));if(snow) pt(`M${x+w/2} ${y-q}l${w*.13} ${q*.27}l${-w*.07} ${-q*.05}l${-w*.06} ${q*.09}l${-w*.06} ${-q*.09}l${-w*.07} ${q*.05}Z`,snow)}};
  const tree=(x,y,s,c='#2f8f4e')=>{rc(x-s*.09,y-s*.5,s*.18,s*.5,'#6b4024');rc(x+s*.02,y-s*.5,s*.07,s*.5,'#4f2d18');for(const [a,b,r,k] of [[-.28,.62,.24,.75],[.28,.62,.24,.7],[0,.82,.32,.9],[-.12,.66,.24,1],[-.1,.9,.17,1.2],[.14,.74,.1,1.15]]) dt(x+a*s,y-b*s,r*s,shd(c,k))};
  const pine=(x,y,s,c='#1f5a3c',snow)=>{rc(x-s*.06,y-s*.2,s*.12,s*.2,'#4f2d18');for(let i=0;i<3;i++){const b=y-s*(.12+i*.26),w=s*(.36-i*.08);pt(`M${x-w} ${b}L${x} ${b-s*.42}L${x+w} ${b}Z`,shd(c,.8+i*.15));if(snow) pt(`M${x-w*.5} ${b-s*.2}L${x} ${b-s*.42}L${x+w*.5} ${b-s*.2}l${-w*.3} ${s*.05}l${-w*.2} ${-s*.04}l${-w*.25} ${s*.05}Z`,snow)}};
  const tufts=(y0,y1,n,cs,s=0)=>{for(let i=0;i<n;i++){const x=R(i+s)*480,y=y0+R(i*3+s)*(y1-y0),h=3+R(i+7)*4;ln(`M${x} ${y}l-1.6 ${-h}M${x+2} ${y}l1.6 ${-h*.8}`,cs[i%cs.length],1.6)}};
  const flowers=(y0,y1,n,s=0)=>{for(let i=0;i<n;i++) rc(R(i*5+s)*470,y0+R(i*7+s)*(y1-y0),3,3,['#ffffff','#ff8fc4','#ffe066','#c9a6ff'][i%4])};
  const brick=(x,y,w,h,bw,bh,c)=>{rc(x,y,w,h,shd(c,.55));for(let j=0;j*bh<h;j++) for(let i=0;i*bw<w+bw;i++){const a=Math.max(x,x+i*bw-(j%2)*bw/2),b=Math.min(x+w,x+(i+1)*bw-(j%2)*bw/2-1.6);if(b>a){const k=.85+R(i*7+j*13+x)*.3;rc(a,y+j*bh,b-a,Math.min(bh-1.6,h-j*bh),shd(c,k));rc(a,y+j*bh,b-a,1.5,shd(c,k*1.2))}}};
  const planks=(y,c,n=9)=>{rc(0,y,330,180-y,c);for(let i=0;i<n;i++) rc(0,y+(180-y)*Math.pow(i/n,1.4),330,1.6,shd(c,.7));for(let i=0;i<16;i++) rc(R(i)*320,y+(180-y)*R(i+3),1.6,8,shd(c,.75));rc(0,y,330,2,shd(c,1.35))};
  const books=(x,y,w,h)=>{rc(x-3,y-3,w+6,h+6,'#4a2d16');const n=Math.round(h/20);for(let j=0;j<n;j++){const Y=y+j*h/n,B=h/n;rc(x,Y,w,B-3,'#24150a');for(let a=x+1,i=0;a<x+w-5;i++){const b=3+R(i+j*31+x)*4,q=B*(.55+.32*R(i*3+j*17+x));if(R(i*9+j)<.08){a+=6;continue}rc(a,Y+B-3-q,b,q,['#a63d40','#2f6b8a','#3f7d4d','#c08a3e','#6a4a94','#8a5a33','#d9c9a3'][(R(i*5+j*3+x)*7)|0]);rc(a,Y+B-3-q+3,b,1.5,'#ffffff55');a+=b+1}rc(x-3,Y+B-3,w+6,3,'#7a4a26')}};
  const win=(x,y,w,h,...c)=>{rc(x-4,y-4,w+8,h+8,'#4a2d16');const q=g.createLinearGradient(0,y,0,y+h);c.forEach((v,i)=>q.addColorStop(i/(c.length-1),v));rc(x,y,w,h,q);rc(x+w/2-1.5,y,3,h,'#4a2d16');rc(x,y+h/2-1.5,w,3,'#4a2d16');rc(x-6,y+h+3,w+12,4,'#7a4a26')};
  const space=(a,b,s,...N)=>{sky(a,b);N.forEach(([x,y,r,c])=>glow(x,y,r,c));for(let i=0;i<70;i++) rc(R(i+s)*330,R(i*3+s)*180,R(i+2)>.85?3:1.5,1.6,`rgba(255,255,255,${.25+.5*R(i+5)})`);for(let i=0;i<4;i++){const x=R(i+s*7)*300+10,y=R(i+s*11)*90+8;ln(`M${x-4} ${y}h8M${x} ${y-4}v8`,'#ffffffcc',1.4)}};
  const planet=(x,y,r,c,ring)=>{if(ring) ln(`M${x-r*1.7} ${y+r*.4}Q${x} ${y-r*.5} ${x+r*1.7} ${y-r*.5}`,ring,3);dt(x,y,r,shd(c,.65));dt(x-r*.14,y-r*.14,r*.84,c);dt(x-r*.35,y-r*.35,r*.3,shd(c,1.3));if(ring) ln(`M${x-r*1.7} ${y+r*.4}Q${x+r*.3} ${y+r*.8} ${x+r*1.7} ${y-r*.5}`,ring,3)};
  const rock=(x,y,w,h,c)=>{pt(`M${x} ${y}l${w*.12} ${-h*.7}l${w*.3} ${-h*.3}l${w*.36} ${h*.16}l${w*.22} ${h*.84}Z`,c);pt(`M${x+w*.5} ${y}l${w*.05} ${-h*.6}l${w*.23} ${-h*.24}l${w*.22} ${h*.84}Z`,shd(c,.75));ln(`M${x+w*.14} ${y-h*.68}l${w*.28} ${-h*.3}`,shd(c,1.3),2)};
  const house=(x,y,w,h,c,r)=>{rc(x,y-h,w,h,c);rc(x+w*.7,y-h,w*.3,h,shd(c,.82));pt(`M${x-5} ${y-h}L${x+w/2} ${y-h-w*.5}L${x+w+5} ${y-h}Z`,r);pt(`M${x+w/2} ${y-h-w*.5}L${x+w+5} ${y-h}H${x+w*.6}Z`,shd(r,.78));rc(x+w*.16,y-h*.75,w*.22,h*.3,'#ffe8a3');rc(x+w*.52,y-h*.6,w*.24,h*.6,'#5c3a1e')};
  return {g,R,S,rc,pt,ln,dt,el,sky,glow,hill,peaks,tree,pine,tufts,flowers,brick,planks,books,win,space,planet,rock,house}};
const parkBG=q=>{q.sky('#6fc0f5','#c9ecff','#eefaff');q.glow(262,30,44,'#ffffffaa');q.dt(262,30,13,'#ffe066');q.peaks(116,46,110,'#8fb4cf','#f4fbff');q.hill(118,18,.018,'#9ccf8a');q.house(52,122,26,18,'#f1dfb5','#b5523b');q.house(86,125,20,14,'#e7d2a3','#8a4a2f');q.house(226,121,24,17,'#f1dfb5','#3f6f86');q.hill(130,10,.03,'#83c06f',2);
  for(let i=0;i<9;i++) q.tree(i*42-6,136,24+q.R(i)*8,'#3d8a52');q.rc(0,138,480,42,'#74bb60');q.rc(0,138,480,3,'#93d67c');for(let i=0;i<30;i++) q.rc(q.R(i)*320,142+q.R(i+4)*36,10,2,i%2?'#66a954':'#88cc72');
  for(let i=0;i<12;i++){q.rc(i*30,124,4,17,'#c9a06a');q.rc(i*30,124,4,2,'#e8c793')}q.rc(0,128,330,3,'#b98d57');q.rc(0,135,330,3,'#b98d57');q.pt('M96 180Q130 158 160 152T330 146V154Q250 158 214 166T190 180Z','#dcc391');q.pt('M112 180Q140 162 166 156L160 156Q124 164 100 180Z','#c4a873')};
const parkFG=q=>{q.tree(34,150,62);q.tree(292,148,52,'#3a9a58');for(const [x,y] of [[62,150],[258,150],[8,156]]){q.dt(x,y,9,'#2f7a43');q.dt(x-3,y-3,6,'#49a35e')}q.tufts(150,178,34,['#4f9a45','#9adf83']);q.flowers(150,177,22);q.rc(236,146,30,3,'#8a5a33');q.rc(236,138,30,3,'#a0673a');q.rc(239,148,3,9,'#5c3a1e');q.rc(260,148,3,9,'#5c3a1e')};
const nebula=(a,b,s,...N)=>q=>q.space(a,b,s,...N);
const BACK={
  str:[q=>{parkBG(q);parkFG(q)},
    q=>{q.brick(0,0,322,150,26,12,'#5b4a5e');q.rc(0,96,322,4,'#ffc83d');q.win(22,18,46,38,'#1b2350','#5a4a86');q.dt(54,30,5,'#ffe8a3');q.rc(236,14,62,72,'#c9d6e0');q.pt('M236 14h62v72h-62Z','#8fb0c4');q.pt('M242 80L280 16h10L252 84Z M262 84L294 30v12L272 84Z','#b9d3e2');q.ln('M236 14h62v72h-62Z','#3a3040',4);
      q.rc(88,10,42,30,'#f1e3c6');q.pt('M100 34v-12l-5-6 5-3 4 6h9l4-6 5 3-5 6v12Z','#c92a2a');q.rc(182,8,38,28,'#1c1a22');q.pt('M190 30l11-17 11 17Z','#ffc83d');for(const x of [110,205]){q.rc(x-1,0,2,6,'#222');q.rc(x-16,5,32,4,'#fff3bf');q.glow(x,8,46,'#fff3bf55')}
      q.planks(148,'#6b4630');q.rc(84,156,152,16,'#2f4f86');q.rc(84,156,152,3,'#4a73b8');for(let j=0;j<2;j++){q.rc(6,116+j*17,66,4,'#2b2f3d');for(let i=0;i<4;i++){const x=10+i*16;q.rc(x,109+j*17,4,8,'#14151f');q.rc(x+8,109+j*17,4,8,'#14151f');q.rc(x+3,112+j*17,6,2,'#adb5bd')}}q.rc(6,112,3,44,'#3a4054');q.rc(69,112,3,44,'#3a4054');
      q.rc(276,58,3,34,'#222');q.rc(266,90,22,46,'#8a2a2a');q.rc(266,90,6,46,'#b5443f');q.rc(266,98,22,3,'#5c1a1a');q.rc(266,126,22,3,'#5c1a1a');q.dt(304,150,9,'#111');q.dt(304,150,4,'#495057');q.rc(300,132,8,10,'#4dabf7')},
    q=>{q.sky('#e8864a','#f7c27a','#ffe9bd');q.glow(70,46,70,'#fff3bfcc');q.dt(70,46,15,'#fff3bf');for(const [x,w,h] of [[-20,90,56],[96,70,40],[190,110,66],[286,60,44]]){q.rc(x,148-h,w,h,'#c0673c');q.rc(x+w*.72,148-h,w*.28,h,'#94472a');for(let j=0;j<4;j++) q.rc(x,148-h+h*(.12+j*.22),w,h*.07,j%2?'#d98a55':'#a85532');q.rc(x-3,148-h,w+6,4,'#e6a26c')}
      q.rc(0,148,322,32,'#b57a42');q.rc(0,148,322,3,'#e0a868');for(let i=0;i<34;i++) q.rc(q.R(i)*318,152+q.R(i+3)*26,8,2,i%2?'#96602f':'#cf9558');q.pt('M262 150V96q26-26 58 0v54Z','#6b3a22');q.pt('M272 150v-46q18-18 44 0v46Z','#1c0f0a');q.rc(268,98,6,52,'#8a5a33');q.rc(312,98,8,52,'#8a5a33');q.rc(264,94,56,7,'#a0673a');q.rc(286,86,24,9,'#e8d3a0');q.dt(294,122,4,'#ffd43b');q.glow(294,122,22,'#ffd43b88');q.ln('M262 164H322M262 172H322','#7d8590',2);for(let i=0;i<8;i++) q.rc(264+i*8,162,3,12,'#5c3a1e');
      for(const [x,y,h] of [[30,150,30],[92,152,18]]){q.rc(x-4,y-h,8,h,'#3f7d4d');q.rc(x-4,y-h,3,h,'#5aa468');q.rc(x-14,y-h*.7,5,h*.3,'#3f7d4d');q.rc(x-14,y-h*.45,12,5,'#3f7d4d');q.rc(x+9,y-h*.85,5,h*.35,'#3f7d4d');q.rc(x+2,y-h*.55,12,5,'#3f7d4d')}q.rock(108,178,26,14,'#8d8d99');q.rock(8,176,22,11,'#a3a3b0');q.ln('M116 168l22-30M110 142q16-10 30 6','#5c3a21',3);q.ln('M126 140q12-6 22 8','#adb5bd',4)},
    q=>{q.sky('#4f8fd0','#a9d0ee','#e8f4fb');q.dt(48,34,11,'#fff3bf');q.glow(48,34,46,'#fff3bfaa');q.peaks(136,70,120,'#7d9cba','#f8fbff');q.peaks(146,46,80,'#5f8296','#eaf3f8',4);q.hill(150,12,.03,'#5c8a56');for(let i=0;i<16;i++) q.pine(i*22,154,18+q.R(i)*10,'#2f6b4a');q.rc(0,150,322,30,'#7a5a33');q.rc(0,150,322,3,'#a0773f');for(let i=0;i<30;i++) q.rc(q.R(i)*318,154+q.R(i+2)*24,7,2,i%2?'#5f4425':'#94703f');q.ln('M160 152l-16 8 6 8-20 10M166 152l14 9-6 7 22 9M150 160l-34-2M176 160l36 0','#38260f',2.4);q.rock(20,176,30,16,'#7d8590');q.rock(270,174,34,18,'#8d95a0')},
    nebula('#040516','#1b1444',3,[70,50,90,'#5f3dc466'],[40,150,80,'#1c7ed655'],[190,20,60,'#cc5de844']),
    q=>{q.space('#0b0420','#2f1168',5,[230,70,110,'#9c36b566'],[60,40,80,'#5f3dc466']);for(const [x,y,w] of [[95,152,62],[250,132,44],[20,96,20],[166,112,14]]){q.pt(`M${x-w} ${y}Q${x} ${y-7} ${x+w} ${y}L${x+w*.4} ${y+w*.35}L${x} ${y+w*.62}L${x-w*.5} ${y+w*.3}Z`,'#3b2a7a');q.pt(`M${x-w} ${y}Q${x} ${y-8} ${x+w} ${y}Q${x} ${y+8} ${x-w} ${y}Z`,'#7a5fd0')}for(const x of [44,146]){q.rc(x-5,104,10,46,'#b8a9e8');q.rc(x+1,104,4,46,'#8a78c8');q.rc(x-8,100,16,5,'#d8cdf8');q.rc(x-8,148,16,5,'#d8cdf8')}}],
  spd:[parkBG,
    q=>{q.sky('#ff7e5f','#feb47b','#ffe3c2');q.dt(238,66,20,'#fff3bf');q.glow(238,66,60,'#fff3bfaa');for(let i=0;i<14;i++){const h=34+q.R(i)*50;q.rc(i*25-6,134-h,23,h,'#b56a72');q.rc(i*25+10,134-h,7,h,'#96525f')}for(let i=0;i<3;i++) q.pt(`M${20+i*110} ${30+i*9}h44l-8 5h-46Z`,'#ffd9c0')},
    q=>{q.sky('#2f8fe0','#8fcdf7','#e3f5ff');q.dt(50,34,13,'#ffe066');q.glow(50,34,54,'#fff3bfbb');q.pt('M210 138q10-26 34-30q14-16 34 0q24 6 34 30Z','#5a8f6a');q.pt('M250 138q8-20 26-28q24 6 34 28Z','#467555');for(const [x,y,s] of [[110,30,1],[200,48,.7],[286,22,1.1]]) q.pt(`M${x} ${y}q4-${10*s} ${14*s}-${9*s}q${8*s}-${9*s} ${18*s} 0q${13*s}-2 ${14*s} ${9*s}Z`,'#ffffffdd')},
    nebula('#040516','#16204c',7,[60,40,90,'#1c7ed655'],[270,60,80,'#7048e855']),nebula('#030313','#2a0f4e',9,[160,70,150,'#7048e855'],[290,130,70,'#e6498055']),
    q=>{q.space('#020617','#1e1b4b',2,[160,88,140,'#4263eb66']);for(const [x,y,r] of [[34,40,24],[290,140,30],[284,30,16],[40,150,18]]){for(let i=0;i<8;i++){const a=i*.785;q.ln(`M${x+Math.cos(a)*r*.8} ${y+Math.sin(a)*r*.8}L${x+Math.cos(a)*r*1.15} ${y+Math.sin(a)*r*1.15}`,'#5a4a8a',r*.24)}q.dt(x,y,r*.85,'#5a4a8a');q.dt(x,y,r*.6,'#2a2458');q.dt(x,y,r*.2,'#8a78c8')}}],
  dur:[q=>{q.sky('#bfe8d2','#e6f7ea');q.peaks(110,60,100,'#8fbfa6','',2);q.rc(0,34,118,120,'#5f6f6a');q.rc(202,30,120,124,'#58675f');for(let i=0;i<26;i++){const x=i<13?q.R(i)*96:206+q.R(i)*100,y=40+q.R(i+3)*98;q.pt(`M${x} ${y}h${14+q.R(i)*10}l-4 ${8+q.R(i+1)*8}h-14Z`,i%2?'#71827b':'#4a5852')}q.rc(0,30,120,8,'#4f9a56');q.rc(200,26,122,8,'#4f9a56');for(let i=0;i<14;i++){const x=i<7?i*17:204+(i-7)*17;q.dt(x+4,32,7,i%2?'#3f8a4a':'#66b56a');if(i%3===0) q.ln(`M${x} 38q4 14 -2 ${26+q.R(i)*24}`,'#3f8a4a',3)}
      q.pine(16,32,36,'#2f6b4a');q.pine(62,32,28,'#2f6b4a');q.pine(258,28,34,'#2f6b4a');q.pine(300,28,28,'#2f6b4a');q.rock(68,156,44,30,'#7d8a86');q.rock(206,156,50,34,'#7d8a86');q.rock(18,158,34,20,'#8d9a96');q.rock(270,158,38,22,'#8d9a96');q.el(160,150,70,9,'#ffffff88')},
    q=>{q.sky('#3f7d4d','#a9d08a','#dff0b8');for(let i=0;i<12;i++){const x=i*29+q.R(i)*8;q.rc(x,0,9,150,'#4d6b4a');q.rc(x+6,0,3,150,'#3d583c')}for(let i=0;i<26;i++) q.dt(q.R(i)*320,q.R(i+5)*30,14,i%2?'#3a7a48':'#4f9558');for(const x of [70,190,250]) q.pt(`M${x} 0h22l-46 150h-34Z`,'#ffffc018');for(const [x,w] of [[8,24],[282,28]]){q.rc(x,0,w,152,'#6b4024');q.rc(x+w*.65,0,w*.35,152,'#4f2d18');for(let i=0;i<8;i++) q.rc(x+3+q.R(i)*w*.4,i*19,2,11,'#8a5a33')}
      q.rc(30,14,254,7,'#7a4a26');q.rc(30,14,254,2,'#a0673a');q.rc(0,148,322,32,'#5b3f22');q.rc(0,146,322,6,'#4f8a42');for(let i=0;i<30;i++) q.rc(q.R(i)*318,154+q.R(i+3)*24,7,2,i%2?'#44301a':'#7a5630');q.tufts(150,160,26,['#4f9a45','#8bc34a']);for(const [x,c] of [[44,'#e03131'],[56,'#e8a33d'],[262,'#e03131']]){q.rc(x,146,4,8,'#f1e3c6');q.pt(`M${x-5} 147q7-10 14 0Z`,c);q.rc(x,142,2,2,'#fff')}q.rc(226,132,26,20,'#8a5a33');q.el(239,132,13,4,'#d3a36b');q.el(239,132,7,2,'#a87843');q.ln('M246 130l12-16M253 112l8 7','#adb5bd',4)},
    q=>{q.sky('#7b8794','#b8c1ca','#dfe4e8');q.peaks(110,40,90,'#8d99a5','#eef2f5');q.brick(0,62,322,88,24,11,'#7d8590');for(let i=0;i<14;i++) q.rc(i*24+2,50,14,14,'#8d95a0');for(const x of [96,254]){q.brick(x,26,46,124,16,11,'#8d95a0');for(let i=0;i<3;i++) q.rc(x-2+i*18,16,12,12,'#98a1ac');q.rc(x+18,54,9,20,'#23272e');q.rc(x+10,84,26,34,'#a8323a');q.pt(`M${x+10} 118h26l-13 10Z`,'#a8323a');q.pt(`M${x+23} 90l7 10-7 10-7-10Z`,'#ffd43b')}
      q.rc(0,148,322,32,'#5f5a4c');q.rc(0,148,322,3,'#857e6b');for(let i=0;i<26;i++) q.rc(q.R(i)*318,154+q.R(i+3)*24,8,2,i%2?'#474338':'#7a7463');for(const [x,y] of [[128,170],[248,166]]){q.el(x,y,15,5,'#37342b');q.el(x,y+1,10,3,'#23211b')}for(let j=0;j<3;j++) for(let i=0;i<4-j;i++) q.el(222+i*17+j*8,148-j*7,9,4.4,j%2?'#b89a63':'#cdb07a');for(let i=0;i<3;i++) q.dt(56+i*11,168,5.5,'#212529');q.dt(62,159,5.5,'#212529');q.rc(4,150,16,20,'#7a4a26');q.rc(4,154,16,2,'#adb5bd');q.rc(4,164,16,2,'#adb5bd')},
    q=>{q.sky('#1a0508','#4a0f0a','#8a2a0c');q.glow(160,150,150,'#ff6b0066');q.pt('M0 150L30 70L52 96L90 40L128 150Z','#2b0d0c');q.pt('M190 150L232 52L256 80L286 34L330 150Z','#240a0a');q.ln('M90 42q-6 30 4 52t-6 54','#ff6b00',5);q.ln('M90 42q-6 30 4 52t-6 54','#ffd43b',2);q.ln('M232 54q8 30 -2 50t4 44','#ff922b',4);for(let i=0;i<16;i++){const x=i*21,h=14+q.R(i)*26;q.pt(`M${x} 0h20l-10 ${h}Z`,i%2?'#1c0707':'#2f0e0c')}q.rock(20,150,44,24,'#3a1512');q.rock(252,150,50,20,'#3a1512');q.rc(126,136,68,12,'#4a1c16');q.rc(126,136,68,3,'#7a3426')},
    q=>{q.space('#040516','#1b1b40',11,[80,50,90,'#e6498044'],[250,110,90,'#1c7ed655']);q.planet(44,46,19,'#c77d4a','#e8c793');q.planet(292,130,9,'#74c0fc')},
    q=>{q.space('#000000','#12052a',13,[160,92,130,'#e8590c55'],[40,30,70,'#5f3dc444']);q.planet(36,36,11,'#8a5a94');q.planet(286,146,14,'#3f7d9a','#a5d8ff');for(let i=0;i<9;i++) q.rock(q.R(i)*300,20+q.R(i+4)*150,9,6,'#5a5468')}],
  sta:[q=>{parkBG(q);parkFG(q)},
    q=>{q.sky('#f7a072','#ffd6a5','#fff1e0');q.dt(74,44,17,'#fff3bf');q.glow(74,44,62,'#fff3bfbb');q.peaks(150,84,130,'#c9a0a0','#fff6ef',3);q.peaks(176,64,90,'#a8808a','',6);const x=262;for(let i=0;i<4;i++){const y=96-i*20,w=44-i*7;q.rc(x-w*.6,y-14,w*1.2,15,'#f1dfb5');q.rc(x-3,y-11,6,11,'#7a2e1a');q.pt(`M${x-w} ${y-12}Q${x-w*.6} ${y-15} ${x-w*.45} ${y-24}H${x+w*.45}Q${x+w*.6} ${y-15} ${x+w} ${y-12}Z`,'#a8323a');q.rc(x-w*.9,y-13,w*1.8,2.4,'#6b1f28')}q.rc(x-1.5,2,3,12,'#c9a227');for(const [a,b,s] of [[130,42,1],[180,70,.8],[20,84,.9]]) q.pt(`M${a} ${b}q5-${9*s} ${15*s}-${8*s}q${9*s}-${9*s} ${19*s} 0q${13*s}-1 ${14*s} ${8*s}Z`,'#fffaf3cc');for(let i=0;i<6;i++) q.tree(i*24-8,180,38,'#c2697f')},
    q=>{q.sky('#2f8fe0','#8fcdf7','#e3f5ff');q.pt('M16 112q14-20 40-18q22-4 36 18Z','#e6cf94');q.pt('M20 112q16-14 34-13q20-2 34 13Z','#6fae5f');q.ln('M56 98q-4-22 6-38','#7a4a26',4);q.ln('M62 60q-14-8-22 4M62 60q-6-12-18-10M62 60q12-10 20 2M62 60q8-14 18-12','#2f9e4f',4);q.rc(204,54,16,58,'#f8f9fa');q.rc(204,64,16,9,'#e03131');q.rc(204,84,16,9,'#e03131');q.rc(201,46,22,9,'#495057');q.pt('M202 46l10-10 10 10Z','#e03131');q.dt(212,50,4,'#ffe066');q.glow(212,50,24,'#ffe06699');q.pt('M190 112q20-10 46 0Z','#8d8d99');q.pt('M122 106h34l-6 8h-22Z','#8a5a33');q.pt('M138 104V74l18 28Z','#fff');q.ln('M138 106V72','#5c3a1e',2);for(const [x,y] of [[100,30],[116,40],[176,26]]) q.ln(`M${x} ${y}q4-5 7 0q4-5 7 0`,'#33475b',1.8)},
    q=>{q.sky('#33415c','#7d90ad','#c3cfdf');q.peaks(150,100,120,'#66789a','#eef4fb',2);q.pt('M0 180L230 20L322 180Z','#dfe8f2');q.pt('M230 20L322 180H236L250 120L226 84Z','#a9bad0');q.pt('M230 20l-34 24 18-2 8 10 12-8 12 12Z','#fff');for(let i=0;i<16;i++){const x=20+q.R(i)*190,y=176-x*.62+20+q.R(i+3)*40;q.pt(`M${x} ${y}l12-8 7 6-11 7Z`,i%2?'#8fa3bd':'#c4d2e2')}q.ln('M230 20V2','#5c3a1e',2.4);q.pt('M231 2h17l-5 5 5 5h-17Z','#e03131');q.ln('M172 62L128 96L70 134','#e8a33d',2);for(let i=0;i<6;i++) q.pine(10+i*17,184-i*6,24,'#3a5f55','#f8fbff');for(let i=0;i<4;i++) q.pine(262+i*18,184,26,'#3a5f55','#f8fbff')},
    nebula('#03040f','#161a3a',17,[70,60,90,'#4263eb44'],[230,90,90,'#7048e844']),
    q=>{q.sky('#ffffff','#e3e8ee');q.pt('M0 0H60L104 48V132L0 180Z','#d5dce4');q.pt('M322 0H262L216 48V132L322 180Z','#c8d0da');q.rc(104,48,112,84,'#eef2f6');q.pt('M0 180L104 132H216L322 180Z','#f6f8fa');for(let i=0;i<9;i++) q.ln(`M${104+i*14} 132L${i*40} 180`,'#c3ccd6',1.4);for(let i=0;i<4;i++) q.rc(0,138+i*i*4+i*2,322,1.4,'#c3ccd6');for(const x of [20,72,236,290]){q.rc(x,20,13,140,'#ffffff');q.rc(x+9,20,5,140,'#b4bfcb');q.rc(x-3,14,20,7,'#dfe5eb');q.rc(x-3,158,20,7,'#dfe5eb')}q.dt(160,56,15,'#c9a227');q.dt(160,56,12,'#fffdf2');q.ln('M160 56V47M160 56h6','#333',2);q.rc(146,92,28,40,'#8a5a33');q.rc(149,95,22,37,'#5c3a1e');q.dt(167,114,2,'#ffd43b')}],
  iq:[q=>{q.rc(0,0,322,152,'#6b4a38');q.books(6,12,84,132);q.books(232,12,84,96);q.win(124,18,54,56,'#2a3a7a','#8a6aa8','#f0a070');q.dt(140,34,5,'#fff3bf');q.planks(150,'#4a2d1c');q.el(150,164,74,12,'#8a2a3a');q.el(150,164,62,9,'#b5443f');q.el(150,164,44,6,'#d9a441');q.rc(104,82,5,66,'#c9a227');q.pt('M94 82h25l-6-18h-13Z','#ffe8a3');q.glow(106,78,54,'#ffe8a388');q.rc(100,146,13,4,'#8a6a1a');q.rc(192,112,5,36,'#5c3a1e');q.rc(180,108,32,5,'#8a5a33');q.dt(196,96,10,'#2f7fd6');q.pt('M190 92q6-5 10 0q-2 7-8 6Z','#4f9d52');q.ln('M185 90q-2 16 12 17','#c9a227',2)},
    q=>{q.rc(0,0,322,152,'#39405e');for(let i=0;i<11;i++) q.rc(i*32,0,3,110,'#444c70');q.rc(0,108,322,44,'#4a3a4e');q.rc(0,106,322,4,'#7a5a4a');q.win(18,16,56,60,'#0f1538','#3a3f86');q.dt(58,32,8,'#ffe8a3');q.dt(61,30,7,'#141a44');q.books(238,16,76,88);for(const x of [100,196]){q.rc(x,26,30,38,'#c9a227');q.rc(x+3,29,24,32,'#2f3e46')}q.pt('M108 56V44l-4-6h22l-4 6v12Z','#e9ecef');q.pt('M203 56q0-14 8-18q8 4 8 18Z','#e9ecef');q.rc(140,64,40,4,'#7a4a26');q.pt('M152 64v-6h-4q-4-12 0-16h24q4 4 0 16h-4v6Z','#ffd43b');q.rc(159,0,2,14,'#222');q.pt('M146 24l6-10h16l6 10Z','#e8a33d');q.glow(160,28,80,'#ffe8a366');q.planks(150,'#33283a');q.el(140,166,90,11,'#5b2a80');q.el(140,166,78,8,'#7a3fa8')},
    q=>{q.rc(0,0,322,152,'#7f9a8a');q.rc(0,112,322,40,'#9a7450');for(let i=0;i<14;i++) q.rc(i*24,114,2,38,'#7f5c3c');q.rc(0,110,322,4,'#c09468');q.win(276,18,36,50,'#5ab0ef','#d5f0ff');q.rc(240,14,26,34,'#f1e3c6');q.pt('M244 28q4-10 12-7q8 4 5 13q-9 7-14 1Z','#5a9ad0');q.pt('M248 27q4-4 8 0q-2 6-7 4Z','#5fa85f');q.rc(20,132,214,5,'#c09468');q.rc(40,129,12,3,'#fff');q.rc(58,129,8,3,'#ffd43b');q.rc(200,127,18,5,'#3a3f5c');q.planks(150,'#5c4030');q.rc(14,146,54,6,'#a0673a');q.rc(18,152,5,24,'#7a4a26');q.rc(59,152,5,24,'#7a4a26');q.rc(22,140,20,6,'#c92a2a');q.rc(24,134,18,6,'#2f6b8a');q.dt(54,141,5,'#e03131');q.ln('M54 136q2-4 5-4','#3f7d4d',2)},
    q=>{q.space('#10002b','#3c096c',19,[160,80,140,'#c77dff44'],[290,40,70,'#f7258544']);for(let i=0;i<7;i++) for(let j=0;j<3;j++) q.pt(`M${160+(i-3.5)*(24+j*14)} ${150+j*11}h${24+j*14}l${(i-3)*2} 11h${-(24+j*14)-2}Z`,(i+j)%2?'#7b2cbf':'#e0aaff')},
    q=>{q.space('#04061a','#1a1f4e',23,[80,40,100,'#4dabf744'],[260,80,90,'#9775fa55']);q.pt('M0 180V160Q80 146 160 154T322 156V180Z','#0c0f26');q.el(160,162,60,9,'#2a3163');q.el(160,160,56,7,'#3c4688');for(const [x,h] of [[70,46],[96,34],[224,36],[252,48]]){q.rc(x-7,162-h,14,h,'#39427a');q.rc(x+2,162-h,5,h,'#262d58');q.rc(x-3,170-h,5,4,'#74c0fc');q.rc(x-3,180-h,5,2,'#74c0fc')}q.ln('M292 168l-9-30M300 168l-4-30M284 168l12-30','#1b2045',3);q.pt('M276 138l30-22 7 9-32 21Z','#8a6a3a');q.rc(302,112,12,12,'#c9a227')},
    nebula('#03045e','#7209b7',29,[160,84,130,'#f7258555'],[50,140,80,'#4cc9f055'],[290,30,70,'#4cc9f044'])]
};
/* the parts that slide past while the hero runs (480 long, the end meets the start) */
const STRIP={
  park:q=>{for(let i=0;i<4;i++) q.tree(40+i*120,150,58+(i%2)*8,i%2?'#3a9a58':'#2f8f4e');for(let i=0;i<4;i++){q.dt(100+i*120,150,10,'#2f7a43');q.dt(97+i*120,147,6,'#55b06a')}q.rc(216,140,4,14,'#7a4a26');q.rc(204,130,28,12,'#c9a06a');q.rc(208,134,20,2,'#7a4a26');q.rc(336,136,32,3,'#a0673a');q.rc(336,144,32,3,'#8a5a33');q.rc(340,146,3,9,'#5c3a1e');q.rc(361,146,3,9,'#5c3a1e');q.tufts(150,178,44,['#4f9a45','#9adf83']);q.flowers(150,177,30)},
  city:q=>{for(let i=0;i<8;i++){const x=i*60,h=62+q.R(i+2)*48,c=['#5b4a7a','#7a4a5e','#46567f','#6b5a48'][i%4];q.rc(x,136-h,52,h,c);q.rc(x+40,136-h,12,h,shd(c,.78));q.rc(x-2,134-h,56,4,shd(c,1.3));for(let a=0;a<4;a++) for(let b=0;b<Math.floor(h/18)-1;b++) q.rc(x+5+a*9,144-h+b*17,5,9,q.R(i*9+a+b*5)>.4?'#ffe8a3':shd(c,.6));q.rc(x+4,118,32,18,shd(c,.5));q.pt(`M${x+2} 118h36l4 6h-44Z`,['#e03131','#2f9e44','#1c7ed6','#f08c00'][i%4])}for(let i=0;i<4;i++){q.rc(54+i*120,84,3,52,'#2b2f3d');q.rc(54+i*120,82,14,3,'#2b2f3d');q.rc(64+i*120,85,6,4,'#fff3bf')}},
  sea:q=>{for(const [x,c] of [[60,'#fff'],[300,'#ffd8a8']]){q.pt(`M${x} 130h46l-8 10h-30Z`,'#8a5a33');q.pt(`M${x+22} 126V92l22 32Z`,c);q.pt(`M${x+19} 126V98l-15 26Z`,'#ffa8a8');q.ln(`M${x+20} 130V88`,'#5c3a1e',2.4)}q.rc(186,122,11,18,'#e03131');q.rc(186,128,11,5,'#fff');q.pt('M183 122h17l-4-8h-9Z','#e03131');q.rock(396,140,50,22,'#7d8a96');for(const [x,y] of [[150,60],[168,70],[410,52]]) q.ln(`M${x} ${y}q4-5 7 0q4-5 7 0`,'#33475b',1.8)}
};
/* one frame. g = 2d context on a 320×180 stage, t = seconds, pw = effort (1 idle … 2.4 while the bar runs), hit = 1 → 0 flash after stopping */
function scene(g,c,k,lvl,t,hit){
  const lk=window.pixLook&&!(c.look&&c.look.color)?pixLook(rKeys(c)):{},lc=lk.bare?lk.s:lk.c,seen=lc&&parseInt(lc.slice(1,3),16)+parseInt(lc.slice(3,5),16)+parseInt(lc.slice(5),16)>200;   /* the race's clothes, unless too dark for the night scenes */
  const W=320,H=180,hp=headImg(c),R=n=>{const x=Math.sin(n*127.1)*43758.5;return x-Math.floor(x)},S=Math.sin,TA=Math.PI*2;
  const line=(p,w,cl)=>{g.strokeStyle=cl;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
  const dot=(x,y,r,cl)=>{g.fillStyle=cl;g.beginPath();g.arc(x,y,Math.max(0,r),0,TA);g.fill()},em=(e,x,y,s,a=0)=>{g.save();g.translate(x,y);g.rotate(a);if(PROP[e]){g.scale(s/40,s/40);PROP[e](g,t);g.restore();return}g.font=s+'px FWI,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(e,0,0);g.restore()};
  const sky=(a,b)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,W,H)},floor=(y,cl)=>{g.fillStyle=cl;g.fillRect(0,y,W,H-y)};
  const starry=(v=0)=>{for(let i=0;i<60;i++){const x=((R(i)*W-t*v*(20+60*R(i+9)))%W+W)%W;dot(x,R(i+99)*H,.5+R(i+7)*1.2,`rgba(255,255,255,${.35+.5*Math.abs(S(t+i))})`)}};
  /* the hero: hip position + joints relative to it, a = see-through, cl = a shadow of them in one colour. The whole body is pixel art, like their head */
  const man=(x,y,j,a=1,cl,z=1)=>{const M=g.getTransform(),p=new DOMPoint(x,y).matrixTransform(M);
    const pic=pixMan(rKeys(c),j,{col:c.look&&c.look.color||!seen?colOf(c):null,face:c.look&&(c.look.face||c.look.hat)&&hp&&hp.complete&&hp.naturalWidth?hp:null,flat:cl});
    g.save();g.globalAlpha*=a;g.setTransform(z,0,0,z,Math.round(p.x),Math.round(p.y));g.imageSmoothingEnabled=false;g.drawImage(pic,-48,-60);g.restore()};
  const stand=(o={})=>({n:[0,-28],h:[0,-43],l1:[-5,14],l2:[-7,28],r1:[5,14],r2:[7,28],a1:[-10,-16],a2:[-12,-4],b1:[10,-16],b2:[12,-4],...o});
  const run=f=>{const s=S(f),q=S(f+Math.PI);return {n:[5,-27],h:[9,-42],l1:[8*s,12],l2:[14*s-(s<0?8:0),26-(s<0?9:0)],r1:[8*q,12],r2:[14*q-(q<0?8:0),26-(q<0?9:0)],a1:[5+9*q,-18],a2:[13+11*q,-14],b1:[5+9*s,-18],b2:[13+11*s,-14]}};
  const lotus={n:[0,-26],h:[0,-41],l1:[-17,3],l2:[4,9],r1:[17,3],r2:[-4,9],a1:[-13,-12],a2:[-16,1],b1:[13,-12],b2:[16,1]};
  const f=t*7;g.save();if(hit>0) g.translate(S(t*90)*4*hit,S(t*70)*3*hit);
  /* back = the still part of a place, drawn once and kept; strip = a long picture that slides past */
  const keep=(id,w,f)=>{if(!BGC[id]){const q=document.createElement('canvas');q.width=Math.ceil(w*2/3);q.height=120;const x=q.getContext('2d');x.scale(2/3,2/3);f(kit(x));BGC[id]=q}return BGC[id]};
  const back=()=>{const q=keep(k+lvl,W+1,BACK[k][lvl]);g.drawImage(q,0,0,q.width*1.5,H)},strip=(n,v)=>{const q=keep(n,480,STRIP[n]),x=-((t*v)%480);for(const d of [0,480]) g.drawImage(q,x+d,0,480,H)};
  const park=()=>{back();em('☁️',(t*8)%380-30,30,30);em('☁️',(t*5+190)%380-30,52,20)},night=()=>{back();starry()};
  if(k==='str'){
    if(lvl===0){park();const q=(S(t*4)+1)/2,y=9*q;man(140,150,{n:[34,-7+y],h:[48,-12+y],l1:[-18,2],l2:[-36,5],r1:[-18,2],r2:[-36,6],a1:[30,3+y*.4],a2:[36,8],b1:[38,3+y*.4],b2:[42,8]})}
    else if(lvl===1){back();const q=(S(t*3)+1)/2,y=-54-q*10+10;man(160,120,stand({a1:[-13,-34+4*(1-q)],a2:[-15,y+4],b1:[13,-34+4*(1-q)],b2:[15,y+4]}));line([[95,124+y],[225,124+y]],4,'#ced4da');for(const x of [100,112,208,220]){g.fillStyle='#343a40';g.fillRect(x-4,104+y,8,40)}}
    else if(lvl===2){back();const q=Math.max(0,S(t*6));dot(230,115,46,'#4a4a56');dot(228,112,44,'#8d8d99');dot(216,98,24,'#a3a3b0');dot(210,90,9,'#babac6');dot(248,128,13,'#777784');dot(236,82,6,'#777784');for(let i=0;i<5;i++) line([[190,112],[200+i*14,88+R(i)*50]],2,'#4d4d57');man(150,120,stand({n:[4+4*q,-28],h:[8+5*q,-43],b1:[14+8*q,-27],b2:[14+24*q,-28],r2:[14,28]}));if(q>.9) for(let i=0;i<9;i++) dot(190+R(i+t)*24-12,112+R(i*3+t)*44-22,2+R(i)*3,'#cfcfd8')}
    else if(lvl===3){back();const y=S(t*4)*2;g.fillStyle='#5d6470';g.beginPath();g.moveTo(40,72+y);g.lineTo(115,10+y);g.lineTo(150,34+y);g.lineTo(190,-4+y);g.lineTo(285,72+y);g.closePath();g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(172,12+y);g.lineTo(190,-4+y);g.lineTo(210,13+y);g.lineTo(200,10+y);g.lineTo(192,16+y);g.lineTo(183,9+y);g.closePath();g.fill();
      {const q=kit(g);q.pt(`M190 ${-4+y}L285 ${72+y}H205L214 ${40+y}Z`,'#444a55');q.pt(`M115 ${10+y}L150 ${34+y}L132 ${72+y}L120 ${44+y}Z`,'#4b515c');q.pt(`M108 ${16+y}L115 ${10+y}L124 ${17+y}L116 ${21+y}Z`,'#fff');for(let i=0;i<9;i++) q.pine(58+i*25,71+y,9+i%3*3,'#2f5d43');q.ln(`M40 ${72+y}H285`,'#3a3f49',4)}
      man(160,124,stand({l1:[-11,12],l2:[-10,28],r1:[11,12],r2:[10,28],a1:[-15,-34],a2:[-17,-50+y],b1:[15,-34],b2:[17,-50+y]}));for(let i=0;i<4;i++) line([[140-i*5,152],[128-i*13,158+i*4]],2,'#3a2a14')}
    else if(lvl===4){night();const p=S(t*3)*3;dot(248+p,90,70,'#3b82c4');{const q=kit(g);q.pt(`M${206+p} 62q14-20 34-12q8 10-4 18q6 12-10 16q-18-2-20-22Z M${244+p} 98q22-10 38 4q-2 26-20 34q-16-8-18-38Z M${280+p} 44q14 6 20 22q-12 4-20-6Z`,'#58a05a');q.pt(`M${212+p} 62q12-14 24-8q-2 10-24 8Z M${250+p} 102q14-6 24 2q-10 8-24-2Z`,'#7cc46a');q.pt(`M${190+p} 86q30-8 60 0q-30 8-60 0Z M${230+p} 34q24-4 40 4q-24 6-40-4Z M${226+p} 142q26-6 50 0q-24 8-50 0Z`,'#ffffffcc')}g.strokeStyle='#a5d8ff88';g.lineWidth=5;g.beginPath();g.arc(248+p,90,75,0,TA);g.stroke();man(140,100,{n:[18,-18],h:[28,-31],l1:[-14,8],l2:[-30,15],r1:[-6,14],r2:[-22,26],a1:[28,-12],a2:[40+p,-10],b1:[30,-20],b2:[41+p,-22]});for(let i=0;i<5;i++) line([[100-i*13-(t*40%13),116+i*3],[90-i*13-(t*40%13),117+i*3]],3,'#ffd43b')}
    else{back();starry(.3);for(let i=0;i<4;i++){g.strokeStyle=`hsla(${265+i*20},90%,70%,${.5-i*.1})`;g.lineWidth=3;g.beginPath();g.ellipse(232,72,34+i*9+S(t*2+i)*3,46+i*9,t*.4+i,0,TA);g.stroke()}
      const y=S(t*1.6)*4;g.fillStyle='rgba(177,151,252,.25)';g.beginPath();g.ellipse(95,154,46,9,0,0,TA);g.fill();man(95,136+y,lotus);g.strokeStyle='#b197fc99';g.lineWidth=1.5;g.setLineDash([4,5]);g.beginPath();g.moveTo(95,96+y);g.quadraticCurveTo(150,20,205,70);g.stroke();g.setLineDash([]);
      const q=Math.max(0,S(t*8));man(228,86,stand({b1:[14,-27],b2:[14+18*q,-28],a1:[-10,-25],a2:[4,-24]}),.65,'#d0bfff');if(q>.85) dot(256,64,9*q,'#ffffffcc');dot(278,58,15,'#cc5de8');dot(273,54,3,'#fff');dot(283,54,3,'#fff')}}
  else if(k==='spd'){
    if(lvl===0){back();em('☁️',(t*8)%380-30,28,28);strip('park',60);man(160,120,run(f))}
    else if(lvl===1){back();strip('city',150);floor(134,'#4a4a55');line([[0,136],[W,136]],3,'#8d8d99');line([[0,175],[W,175]],3,'#6c6c78');for(let i=0;i<7;i++) line([[((i*60-t*260)%420+420)%420-40,160],[((i*60-t*260)%420+420)%420-14,160]],3,'#ffd43b');em('🏎️',96+S(t)*22,126,46);man(210,116,run(f*1.7))}
    else if(lvl===2){back();strip('sea',70);floor(138,'#1971c2');for(let i=0;i<10;i++) line([[((i*42-t*200)%420+420)%420-40,146+i%3*10],[((i*42-t*200)%420+420)%420-22,146+i%3*10]],2,'#a5d8ff');for(let i=0;i<8;i++){const q=(t*3+i/8)%1;dot(152-q*52,142-S(q*Math.PI)*26*R(i),3*(1-q),'#fff')}man(170,116,run(f*2))}
    else if(lvl===3||lvl===4){night();if(lvl===3){dot(160,250,150,'#1c6fb5');g.save();g.translate(160,250);g.rotate(-t*1.6);for(let i=0;i<5;i++) dot(Math.cos(i*1.26)*120,S(i*1.26)*120,28,'#4f9d52');for(let i=0;i<9;i++){const q=kit(g);g.save();g.rotate(i*.698);i%2?q.pine(0,-146,16,'#2f7a43'):q.pt('M-9 -146V-160L0 -168L9 -160V-146Z','#d9b36c');g.restore()}g.restore();for(let i=1;i<7;i++) man(168-i*13,72+i*i*.5,run(f*2-i),.3-i*.04);man(172,72,run(f*2.4))}
      else{for(let i=0;i<22;i++){const y=R(i)*H,x=((R(i+5)*W-t*(500+R(i)*500))%420+420)%420-50;line([[x,y],[x+45,y]],1.5,'rgba(255,255,255,.55)')}line([[0,70],[300,70]],9,'#ffe066');line([[0,70],[300,70]],3,'#fff');for(let i=1;i<6;i++) man(195-i*16,125,run(f*2-i),.28);man(205+S(t*3)*24,125,run(f*3))}}
    else{back();for(let i=0;i<12;i++){const q=(i/12+t*.35)%1;g.strokeStyle=`hsla(${200+q*120},90%,65%,${q})`;g.lineWidth=2+4*q;g.beginPath();g.ellipse(160,88,q*210,q*130,0,0,TA);g.stroke()}for(let i=0;i<6;i++){const a=t*1.4+i*1.05,d=60+25*S(t+i);em(['🕐','🕓','🕖','⏳','🕘','⌛'][i],160+Math.cos(a)*d*1.7,88+S(a)*d,20,a*2)}man(160,105,run(f*3))}}
  else if(k==='dur'){
    if(lvl===0){back();g.fillStyle='#bfe6ff';g.fillRect(116,0,88,150);g.fillStyle='#8fcdf2';for(const x of [122,146,170,192]) g.fillRect(x,0,5,150);for(let i=0;i<14;i++){const x=120+R(i)*80,y=(R(i+4)*160+t*260)%170;line([[x,y],[x,y+18]],2,'#fff')}floor(150,'#2f7fae');for(let i=0;i<9;i++) line([[((i*41+t*14)%360)-30,158+i%3*8],[((i*41+t*14)%360)-14,158+i%3*8]],2,'#7cc3e8');for(let i=0;i<7;i++) dot(112+i*16,150+S(t*5+i)*2,7,'#eaf7ffcc');man(160,126,stand({a1:[-12,-20],a2:[-1,-22],b1:[12,-20],b2:[1,-22]}));for(let i=0;i<8;i++) dot(160+(R(i+Math.floor(t*12))-.5)*40,76,2.5,'#fff')}
    else if(lvl===1){back();const a=Math.abs(S(t*3)),x=70+a*56;g.strokeStyle='#8d6e4a';g.lineWidth=2;g.beginPath();g.moveTo(x-18,0);g.lineTo(x-18,96);g.moveTo(x+18,0);g.lineTo(x+18,96);g.stroke();line([[x-32,102],[x+28,102]],22,'#7a4a21');line([[x-30,97],[x+22,97]],3,'#9a6535');line([[x-24,107],[x+20,107]],2,'#5a3416');dot(x+32,102,11,'#d3a36b');dot(x+32,102,6,'#b98550');dot(x+32,102,2.5,'#8a5a2e');man(178,120,stand({a1:[-13,-26],a2:[-11,-14],b1:[12,-20],b2:[8,-8]}));if(a>.93) em('💥',160,98,30)}
    else if(lvl===2){back();line([[20,128],[62,108]],22,'#111418');line([[20,126],[60,107]],9,'#343a40');line([[58,102],[64,116]],5,'#495057');dot(28,138,13,'#5c3a1e');dot(28,138,9,'#7a4a26');dot(28,138,3,'#212529');const q=(t*1.6)%1;if(q<.6) dot(66+q/.6*76,106-S(q/.6*Math.PI)*8,9,'#111');else em('💥',150,100,24+40*(q-.6));man(178,120,stand({a1:[-12,-26],a2:[-4,-16],b1:[10,-24],b2:[-2,-14]}))}
    else if(lvl===3){back();man(160,136,lotus);floor(142,'#ff6b00');for(let i=0;i<9;i++) dot(20+i*36+S(t+i)*6,146+R(i)*20,8+4*S(t*2+i),i%2?'#ffd43b':'#e8590c');for(let i=0;i<10;i++){const q=(t*.6+R(i))%1;dot(R(i+3)*W,142-q*90,2.5*(1-q),'#ffa94d')}em('🌋',282,108,50)}
    else if(lvl===4){night();dot(160,300,160,'#8d99ae');for(const [x,y,r] of [[96,164,11],[222,160,9],[132,172,6],[190,174,8],[252,174,6]]){g.fillStyle='#6f7a8f';g.beginPath();g.ellipse(x,y,r,r*.4,0,0,TA);g.fill();g.fillStyle='#a9b4c8';g.beginPath();g.ellipse(x,y+r*.34,r*.8,r*.14,0,0,TA);g.fill()}const q=(t*1.1)%1;if(q<.55){const x=290-q/.55*118,y=-14+q/.55*92;for(let i=0;i<8;i++) dot(x+i*8,y-i*7,13-i*1.4,i<3?'#ffd43b':'#ff6b00aa');dot(x,y,14,'#7d5a44')}else{g.strokeStyle='#ffd43b';g.lineWidth=6*(1-q)*2;g.beginPath();g.arc(165,86,(q-.55)*210,0,TA);g.stroke()}man(160,112,stand({l1:[-9,13],l2:[-14,28],r1:[9,13],r2:[14,28],a1:[-10,-36],a2:[2,-58],b1:[12,-36],b2:[10,-58]}))}
    else{back();starry();for(let i=0;i<70;i++){const q=(R(i)+t*.12)%1,a=R(i+20)*TA+t*(1+2*(1-q)),d=125*(1-q)+24;dot(160+Math.cos(a)*d*1.25,92+S(a)*d*.55,1.8,`hsl(${20+R(i)*40},100%,${50+q*30}%)`)}dot(160,92,36,'#000');g.strokeStyle='#ffd8a8';g.lineWidth=3;g.stroke();man(160,104,lotus)}}
  else if(k==='sta'){
    if(lvl===0){park();const q=t*6,j=Math.max(0,S(q))*12;man(160,120-j,stand({a1:[-13,-18],a2:[-20,-10],b1:[13,-18],b2:[20,-10]}));g.strokeStyle='#e03131';g.lineWidth=2.5;g.beginPath();g.moveTo(140,110-j);g.quadraticCurveTo(160,110-j-S(q-1.2)*-92,180,110-j);g.stroke()}
    else if(lvl===1){back();const o=(t*30)%60;for(let i=-1;i<14;i++){const x=i*30-o,y=178-i*14+o*.467;g.fillStyle=i%2?'#8d7f74':'#9c8f83';g.fillRect(x,y,34,140);g.fillStyle='#cfc4b6';g.fillRect(x,y,34,4);g.fillStyle='#6d6158';g.fillRect(x,y+4,34,2);if(i%2){g.fillStyle='#7cae6a';g.fillRect(x+5,y-1,9,3)}if(i%4===0){em('🏮',x+17,y-15,24)}}man(160,82,run(f))}
    else if(lvl===2){back();em('☀️',270,34,34);man(150,104,{n:[24,-6],h:[38,-10],l1:[-16,2],l2:[-34,2+6*S(f*1.5)],r1:[-16,4],r2:[-34,5-6*S(f*1.5)],a1:[24+16*Math.cos(f*.8),-8+14*S(f*.8)],a2:[26+30*Math.cos(f*.8),-6+22*S(f*.8)],b1:[24-16*Math.cos(f*.8),-6-14*S(f*.8)],b2:[24-26*Math.cos(f*.8),-6-18*S(f*.8)]});g.fillStyle='#1c7ed6d9';g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=10) g.lineTo(x,108+S(x*.05+t*3)*4);g.lineTo(W,H);g.fill();for(let i=0;i<7;i++) line([[((i*53+t*16)%370)-30,122+i%3*7],[((i*53+t*16)%370)-12,122+i%3*7]],2,'#74c0fc99');{const q=kit(g);q.pt('M0 180V172Q40 160 90 170T190 168T320 164V180Z','#c9a86b');for(let i=0;i<6;i++) q.ln(`M${20+i*56} 172q${S(t*2+i)*5} -9 0 -18`,'#2f9e6a',3);for(let i=0;i<5;i++){const x=((i*71-t*(14+i*4))%360+360)%360-20,y=138+i*7;q.pt(`M${x} ${y}q6-6 13 0l5-4v8l-5-4q-7 6-13 0Z`,['#ff922b','#ffd43b','#f783ac','#69db7c','#ffa94d'][i])}}em('🦈',60+S(t)*20,140,30)}
    else if(lvl===3){back();const q=S(t*3);man(128,102,{n:[13,-24],h:[21,-37],l1:[4,12+4*q],l2:[-10,24+3*q],r1:[12,6-4*q],r2:[6,20-3*q],a1:[25,-28-5*q],a2:[36,-34-6*q],b1:[24,-18+5*q],b2:[30,-26+6*q]});for(let i=0;i<60;i++) dot(((R(i)*W-t*160)%W+W)%W,(R(i+8)*H+t*90)%H,1.6,'#fff')}
    else if(lvl===4){night();em('🌍',262,42,46);{const q=kit(g);q.pt('M30 150l6-22h26l6 22Z','#adb5bd');q.pt('M36 128l5-14h16l5 14Z','#dee2e6');q.ln('M30 150l-6 12M68 150l6 12M49 128V104','#868e96',3);q.pt('M49 104h15v9H49Z','#e03131')}dot(160,420,275,'#b9bec9');for(let i=0;i<8;i++) dot(((i*52-t*46)%400+400)%400-40,160+R(i)*14,6+R(i)*5,'#9499a6');const j=Math.abs(S(t*2.4))*20;man(150,118-j,run(t*4))}
    else{back();em('⏳',58,62,36,S(t)*.3);em('⌛',262,62,36,-S(t)*.3);for(let i=1;i<5;i++) man(160+(i%2?1:-1)*(18+i*13),120,run(f*1.4+i),.16,'#868e96');man(160,120,run(f*2));g.font='700 13px FWI,Prompt,sans-serif';g.textAlign='center';g.fillStyle='#495057';g.fillText(`ผ่านไป ${Math.floor(t*37)} วัน`,160,24)}}
  else{
    if(lvl===0){back();for(let i=0;i<5;i++){g.fillStyle=['#e03131','#1c7ed6','#2f9e44','#f08c00','#9c36b5'][i];g.fillRect(222+S(i*2)*4,140-i*10,52,9)}man(150,140,{...lotus,a1:[-12,-14],a2:[-6,-9],b1:[12,-14],b2:[6,-9]});em('📖',150,126+S(t*2),22)}
    else if(lvl===1||lvl===3){back();if(lvl===3) starry();const bd=(x,y,s,n)=>{for(let i=0;i<4;i++) for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#f1f3f5':'#343a40';g.fillRect(x+i*s,y+j*s*.6,s,s*.6)}em('♞',x+(1+Math.floor(t*1.5+n)%3)*s,y+s*.9,s*1.5)};if(lvl===1){man(106,138,lotus);{const q=kit(g);q.rc(146,150,74,5,'#5c3a1e');q.rc(152,155,6,22,'#4a2d16');q.rc(208,155,6,22,'#4a2d16')}bd(151,110,16,0)}else{for(let i=0;i<12;i++){const a=i/12*TA+t*.35;bd(150+Math.cos(a)*118,78+S(a)*60,7,i)}man(160,112+S(t*2)*4,lotus)}}
    else if(lvl===2){back();g.fillStyle='#1b4332';g.fillRect(24,14,206,118);g.strokeStyle='#a98467';g.lineWidth=5;g.strokeRect(24,14,206,118);g.font='15px FWI,Prompt,sans-serif';g.textAlign='left';g.fillStyle='#e9f5db';const L=['∫ x² dx = x³/3','E = mc²','Σ 1/n² = π²/6','∇·E = ρ/ε','e^(iπ) + 1 = 0'],n=Math.floor(t*14)%95;let m=n;L.forEach((s,i)=>{g.fillText(s.slice(0,Math.max(0,m)),38,38+i*21);m-=s.length});man(254,122,stand({a1:[-13,-26],a2:[-26,-32+S(t*12)*5]}))}
    else if(lvl===4){night();const P=[...Array(9)].map((_,i)=>[30+i*32,30+R(i+2)*62]);line(P,1.2,'#74c0fc');P.forEach(([x,y],i)=>{dot(x,y,3+2*S(t*3+i),'#fff');g.font='12px FWI,serif';g.fillStyle='#a5d8ff';g.fillText('⌖⟁⌬⟡⍟'[i%5],x+6,y-8)});man(160,150,lotus);dot(160,126,0,'#fff')}
    else{back();starry(1);for(let i=0;i<26;i++){const q=(t*.5+R(i))%1,a=R(i+40)*TA,d=170*(1-q);em(['📚','🔢','🧬','⚛️','🌌','💡','📜'][i%7],160+Math.cos(a)*d,84+S(a)*d*.7,16*(1-q)+4)}g.strokeStyle='#ffe066';g.lineWidth=2.5;g.beginPath();g.arc(160,84,24+S(t*4)*4,0,TA);g.stroke();man(160,126+S(t*2)*3,lotus)}}
  g.restore();if(hit>0){g.fillStyle=`rgba(255,255,255,${hit*.45})`;g.fillRect(0,0,W,H)}
}

/* training: stop the marker near the middle. Every session moves the chosen stat's bar; a full bar = +1 ขั้น */
const tNeed=(c,k)=>100+60*(c.tr[k]||0);
/* 📜 race powers: a race scroll shows up to 2 powers your own race can grow into, each with a goal (train a stat, eat, live through events).
   The rarer the power, the bigger the goal. Progress counts from the moment the scroll is read */
/* each race's own food (food tab) and own event: [food, event title, what happens, stat it tests, the choice, how it ends] */
const RX={
  human:['ข้าวกล่องคุณแม่','ลานซ้อมของคนธรรมดา','ชายชราที่เคยเป็นวีรบุรุษชวนคุณซ้อม “มนุษย์ไม่มีเขี้ยวเล็บ แต่มีใจที่ไม่ยอมแพ้”','sta','ซ้อมกับเขาจนหมดแรง','เขายิ้ม “นั่นแหละความแข็งแกร่งของมนุษย์”'],
  plant:['ปุ๋ยหมักสูตรลับ','ต้นไม้ที่กระซิบ','ต้นไม้ใหญ่กลางป่าโน้มกิ่งลงมาแตะไหล่คุณ เหมือนอยากเล่าอะไรให้ฟัง','sta','ยืนนิ่งๆ หยั่งรากฟังเขาทั้งคืน','รากของคุณแผ่ลึกลงไปอีกหนึ่งชั้น'],
  insect:['น้ำหวานหยดแรกของเช้า','เสียงเรียกจากรัง','รังเก่าใต้ดินส่งคลื่นเสียงที่มีแต่แมลงได้ยิน','spd','ไต่ลงไปตามเสียงนั้น','สัญชาตญาณของทั้งฝูงไหลเข้ามาในตัว'],
  fish:['สาหร่ายทะเลลึก','กระแสน้ำวน','กระแสน้ำวนลึกลับก่อตัวกลางทะเล ไม่มีเรือลำไหนกล้าเข้าใกล้','str','ดำลงไปว่ายต้านกระแสน้ำ','น้ำทั้งวังวนหมุนตามคุณแทน'],
  animal:['เนื้อสดชิ้นใหญ่','รอยเท้าของจ่าฝูง','คุณเจอรอยเท้าที่ใหญ่กว่าของคุณสองเท่า กลิ่นมันบอกว่ากำลังรออยู่','str','ตามรอยไปท้าชิงตำแหน่ง','จ่าฝูงก้มหัวให้คุณ'],
  monster:['ซุปหม้อไฟปริศนา','งานเลี้ยงใต้สะพาน','พวกมอนส์เตอร์แอบจัดงานเลี้ยงใต้สะพาน กติกาข้อเดียวคือห้ามกลัว','dur','นั่งลงแล้วกินให้หมดหม้อ','ทุกตนโห่ร้อง คุณเป็นพวกเดียวกันแล้ว'],
  dino:['ไข่ดาวยักษ์','ฟอสซิลที่ยังอุ่น','ก้อนหินบนหน้าผามีรูปร่างเหมือนบรรพบุรุษของคุณ และมันยังอุ่นอยู่','str','คำรามใส่มันสุดเสียง','เสียงคำรามตอบกลับมาจากใต้ดิน'],
  robot:['แบตเตอรี่ความจุสูง','ชิปอัปเกรดตกหล่น','ชิปทหารรุ่นใหม่ตกอยู่ในซากโดรน ไฟสถานะยังกะพริบ','iq','ติดตั้งชิปด้วยตัวเอง','ระบบในตัวคุณอัปเดตสำเร็จ'],
  giant:['เนื้อวัวทั้งตัว','งานประลองเผ่ายักษ์','ยักษ์จากหมู่บ้านใกล้ๆ ท้าประลองแรงแบบดั้งเดิม','str','ประลองแรงกับเขา','เสียงหัวเราะของยักษ์ดังไปทั้งหุบเขา'],
  angel:['ขนมปังแสงจันทร์','ระฆังที่ไม่มีใครตี','ระฆังบนยอดเขาดังขึ้นเองสามครั้ง คนที่ได้ยินมีแค่คุณ','iq','ภาวนาจนระฆังเงียบลง','ปีกของคุณสว่างขึ้นกว่าเดิม'],
  demon:['พริกจากนรกชั้นเจ็ด','สัญญาที่ยังไม่ได้เซ็น','กระดาษไหม้ไฟลอยลงมาตรงหน้า มีชื่อคุณเขียนรอไว้แล้ว','dur','เซ็นด้วยเลือดของตัวเอง','ไฟในตัวคุณร้อนแรงขึ้น'],
  demigod:['องุ่นจากสวนสวรรค์','จดหมายจากเบื้องบน','จดหมายที่ผนึกด้วยแสงมีข้อความสั้นๆ ว่า “พิสูจน์ตัวเอง”','sta','ปีนยอดเขาที่สูงที่สุดในคืนเดียว','เลือดอีกครึ่งหนึ่งในตัวคุณตอบรับ'],
  demonking:['ไวน์แดงร้อยปี','บัลลังก์ที่ว่างเปล่า','ปราสาทร้างเปิดประตูเองเมื่อคุณเดินผ่าน บัลลังก์ข้างในมีฝุ่นหนา','iq','นั่งลง แล้วเรียกบริวารเก่ากลับมา','เงานับร้อยคุกเข่าให้คุณ'],
  star:['ฝุ่นดาวคั่วน้ำตาล','เพลงของกลุ่มดาว','ดาวบนฟ้าเรียงตัวเป็นรูปหน้าคุณอยู่ชั่วครู่','dur','เปล่งแสงตอบพวกมันสุดตัว','แสงในตัวคุณนิ่งและลึกขึ้น'],
  god:['เครื่องบูชาชุดใหญ่','คำอธิษฐานจากคนแปลกหน้า','เด็กคนหนึ่งอธิษฐานถึงใครก็ได้ที่ฟังอยู่ คุณบังเอิญได้ยินพอดี','iq','ตอบคำอธิษฐานนั้น','มีคนเชื่อในตัวคุณเพิ่มขึ้นอีกหนึ่งคน']
};
const raceKey=c=>{const r=raceS(c)[0];return r?r.race.k:null};
const RF_P=50,RF_EN=30;
const dishSvg=(n,px)=>{const h=hash(n)%360;return `<svg class="stArt" viewBox="0 0 64 64" width="${px}" height="${px}" role="img" aria-label="${n}"><ellipse cx="32" cy="46" rx="29" ry="10" fill="#e9ecef" stroke="#10121c"/><ellipse cx="32" cy="44" rx="23" ry="6.5" fill="#ced4da"/><path d="M13 43Q15 19 32 17Q49 19 51 43Z" fill="hsl(${h},60%,48%)" stroke="#10121c"/><path d="M20 34Q24 24 33 23" stroke="#ffffff88" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="40" cy="30" r="3" fill="hsl(${(h+150)%360},70%,60%)" stroke="#10121c" stroke-width=".8"/><path d="M24 14q-3-4 0-8 M32 13q-3-4 0-8 M40 14q-3-4 0-8" stroke="#ced4da" stroke-width="1.6" fill="none"/></svg>`};
const raceFood=c=>{const k=raceKey(c);if(!k) return '';const n=RX[k][0];return `<div class="stCard"><h3>อาหารประจำเผ่า</h3><div class="stWare" style="--rc:#cc5de8"><span class="stModel">${dishSvg(n,84)}</span><div class="ds"><b>${esc(n)}</b>⚡ พลังงาน +${RF_EN}</div><button class="btn sm" data-rf ${c.gold<RF_P||c.en>=enMax(c)?'disabled':''}>${c.en>=enMax(c)?'อิ่มแล้ว':`กิน 🪙 ${RF_P}`}</button></div></div>`};
const eatRace=c=>{if(energy(c)>=enMax(c)) return toast('อิ่มแล้ว! พลังงานเต็ม',2000);if(c.gold<RF_P) return toast('🪙 ทองไม่พอ',2000);c.gold-=RF_P;c.en=Math.min(enMax(c),c.en+RF_EN);c.ate=(c.ate||0)+1;c.rf=(c.rf||0)+1;save();SFX.sparkle();toast(`${esc(RX[raceKey(c)][0])}... รสชาติแห่งบ้านเกิด! พลังงาน +${RF_EN}`,2200);act(c,tab)||hub()};
EV.kin={k:'f',e:'📜',t:'อีเวนต์ประจำเผ่า',d:c=>{const r=RX[raceKey(c)];return `${r[1]} — ${r[2]}`},o:c=>{const r=RX[raceKey(c)];return [byStat(c,r[3],Math.max(0,lvOf(c).lv[r[3]]-1),r[4],say(r[5],{m:1,rev:1}),say('ยังไม่สำเร็จ... ไว้ลองใหม่คราวหน้า',{exp:10})),say('ไว้ก่อน',{t:'คุณเดินจากมา'})]}};
EVNPC.kin='ผู้อาวุโสประจำเผ่า';
const SCROLL_P=20,RG={tr:['ฝึกให้ได้',[2,4,7,12],'ขั้น'],ev:['ผ่านเหตุการณ์สุ่ม',[2,4,7,12],'ครั้ง'],rf:['กินอาหารประจำเผ่า',[2,4,7,10],'ครั้ง'],rev:['ผ่านอีเวนต์ประจำเผ่า',[1,2,3,5],'ครั้ง'],kill:['กำจัดผู้ตามล่า',[1,2,3,5],'คน']};
/* rarer powers need more goals at once: ⚪/🔵 one, 🟣 two, 🟡 three — and a 🟡 always asks you to beat hunters */
const RG_N=[1,1,2,3];
const raceList=c=>{const r=raceS(c)[0];return r?LISTS[r.pw].list:[]};   /* the kind of power this race can grow into */
const rgNow=(c,g)=>g.k==='tr'?c.tr[g.s]||0:g.k==='rf'?c.rf||0:g.k==='rev'?c.rev||0:g.k==='kill'?c.kills||0:c.evC||0;
function goalsFor(c,p){
  const K=Object.keys(RG).filter(q=>q!=='kill'&&(raceKey(c)||!q.startsWith('r'))).sort(()=>Math.random()-.5),ks=p.r===3?['kill',...K.slice(0,RG_N[3]-1)]:K.slice(0,RG_N[p.r]);
  return ks.map(k=>{const g={k,s:k==='tr'?pickOf(['str','spd','dur','sta']):null,n:RG[k][1][p.r]};g.from=rgNow(c,g);return g});
}
const rgDone=(c,g)=>g.req.every(q=>rgNow(c,q)-q.from>=q.n);
function readScroll(c){
  const L=raceList(c).filter(p=>!c.src.some(s=>s.name===p.n)&&!(c.rp||[]).some(g=>g.p===p.n)).sort(()=>Math.random()-.5).slice(0,2);
  if(!c.scroll) return;if(!L.length) return toast('เผ่าของคุณไม่มีอะไรให้เรียนเพิ่มแล้ว',2500);
  c.scroll--;c.rp=c.rp||[];L.forEach(p=>c.rp.push({p:p.n,req:goalsFor(c,p)}));save();rankSFX('A');hub();
}
function raceCard(c){
  const L=raceList(c),G=(c.rp||[]).map(g=>({g,p:L.find(p=>p.n===g.p)})).filter(x=>x.p);
  G.forEach(({g,p})=>{if(!g.req){g.req=goalsFor(c,p);delete g.k;delete g.s;delete g.n;delete g.from;save()}});   /* goals from before v2 (one goal, eating counted) are drawn again */
  return `<div class="stCard"><h3>📜 วิชาประจำเผ่า</h3>${!L.length?'<p class="muted">เผ่าของคุณไม่มีพลังให้ฝึก</p>':`
    ${G.map(({g,p})=>{const ok=rgDone(c,g);return `<div class="stQ"><h4>${RAR[p.r].e} ${esc(p.n)}</h4><p class="muted" style="margin:4px 0;font-size:13px">${p.d}</p>${g.req.map(q=>{const d=clamp(rgNow(c,q)-q.from,0,q.n);return `<div style="font-size:13px;margin-top:4px">${d>=q.n?'✅':'▫️'} ${RG[q.k][0]}${q.s?STATS[q.s].n:''} ${d}/${q.n} ${RG[q.k][2]}</div><div class="stBar"><i style="width:${d/q.n*100}%"></i></div>`}).join('')}<div class="row" style="margin-top:6px"><span></span><button class="btn sm gold" data-rp="${esc(g.p)}" ${ok?'':'disabled'}>${ok?'🔥 ตื่นพลัง!':'ยังไม่ครบ'}</button></div></div>`}).join('')}
    <div class="stRowB"><button class="btn" id="stScroll" ${c.scroll?'':'disabled'}>📜 เปิดอ่านคัมภีร์เผ่า (มี ${c.scroll||0} เล่ม)</button></div>`}</div>`;
}
function wireRace(c){
  if($('#stScroll')) $('#stScroll').onclick=()=>readScroll(c);
  on('[data-rp]',b=>{const g=(c.rp||[]).find(g=>g.p===b.dataset.rp),p=g&&raceList(c).find(p=>p.n===g.p);if(!p||!g.req||!rgDone(c,g)) return;
    c.rp=c.rp.filter(x=>x!==g);c.src.push({kind:'power',name:p.n,fx:p.fx});(c.disp.pw=c.disp.pw||[]).push(`${RAR[p.r].e} ${p.n}`);save();rankSFX('S');toast(`🔥 ตื่นพลังเผ่า: <b>${esc(p.n)}</b>`,3500);hub()});
}
let scT=0,scSp=1,scHit=0;
/* ---------- sound ---------- */
/* short clips: [seconds, volume] */
const CLIP={coin:[1.7,.55],equip:[.7,.9],paper:[.75,.6],stamp:[.8,.8]};
for(const k in CLIP) SFX_FILES['s_'+k]=`sfx/story/${k}.mp3`;
function clip(k,v=1){const [d,vol]=CLIP[k];playFileSeg('s_'+k,0,d,vol*v)||muted||SFX.sparkle()}
/* background sound: bgm(file name) = what should be heard now, bgm() = nothing. Files are all 40 s long (not read from the file: some servers hide it); the next copy fades in over the end of the last one */

let bgWant='',bgL=[],bgT=0;const bgBad=new Set();
/* iPhones ignore <audio>.volume (always full blast), so online the file is decoded and played through a volume knob of our own. Same handles as an <audio> element */
const bgBuf=new Map();
function bgLoad(n){if(!bgBuf.has(n)){if(bgBuf.size>2) bgBuf.delete(bgBuf.keys().next().value);
  bgBuf.set(n,fetch(`sfx/story/${n}.mp3`).then(r=>{if(!r.ok) throw r.status;return r.arrayBuffer()}).then(b=>ac().decodeAudioData(b)).catch(()=>{bgBuf.delete(n);bgBad.add(n)}))}return bgBuf.get(n)}
function bgEl(n){
  if(FILE_MODE){const el=new Audio(`sfx/story/${n}.mp3`);el.volume=0;el.onerror=()=>bgBad.add(n);return el}
  let s=null,g=null,T=0,v=0,dead=false;
  return {paused:true,ended:false,get currentTime(){return s?actx.currentTime-T:0},set volume(x){v=x;if(g) g.gain.setTargetAtTime(x,actx.currentTime,.03)},
    async play(){const b=await bgLoad(n),a=ac();if(!b||dead||s||a.state!=='running') return;s=a.createBufferSource();g=a.createGain();s.buffer=b;g.gain.value=v;s.connect(g);_connect.call(g,a.destination);s.onended=()=>this.ended=true;s.start();T=a.currentTime;this.paused=false},
    pause(){dead=true;if(s){s.stop();g.disconnect()}},removeAttribute(){},load(){}};
}
function bgm(n){bgWant=n||'';if(bgWant&&!bgT) bgT=setInterval(bgTick,80)}
function bgTick(){
  const on=bgWant&&!muted&&vol('b')>0&&!document.hidden&&$('#scrStory').classList.contains('on')&&!bgBad.has(bgWant),now=Date.now();let cur=bgL.find(x=>x.n===bgWant&&!x.end);
  if(cur&&(cur.el.ended||cur.el.currentTime>37.8)){cur.end=true;cur=null}
  if(on&&!cur){const n=bgWant;bgL.push(cur={n,el:bgEl(n),v:0,at:0})}
  bgL=bgL.filter(x=>{const up=on&&x===cur;
    if(up&&x.el.paused&&now>x.at){x.at=now+1000;x.el.play().catch(()=>{})}   /* the browser may refuse before the first tap: try again later */
    if(!up||!x.el.paused) x.v=clamp(x.v+(up?.04:document.hidden?-1:-.04),0,1);x.el.volume=Math.sin(x.v*Math.PI/2)*vol('b')*(x.n.startsWith('train')?.4:.6);
    if(!up&&x.v<=0){x.el.pause();x.el.removeAttribute('src');x.el.load();return false}return true});
  if(!bgL.length&&!bgWant){clearInterval(bgT);bgT=0}
}
/* which background each exercise has, stat by stat, level 1-6 */
const AMB={};for(const [k,L] of Object.entries({str:'park gym wind wind space mystic',spd:'park city sea space space mystic',dur:'waterfall park war lava space blackhole',sta:'park wind sea blizzard space mystic',iq:'library library library library space mystic'})) L.split(' ').forEach((n,i)=>AMB[k+i]='train-'+n);
/* movement sounds, made here from noise and tones. v = loudness */
const puff=(t,dur,f0,f1,q,vol)=>{if(muted) return;try{const a=ac(),s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain(),T=a.currentTime+t;s.buffer=noise();b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f0,T);b.frequency.exponentialRampToValueAtTime(f1,T+dur);
    g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(vol,T+dur*.35);g.gain.linearRampToValueAtTime(0,T+dur);s.connect(b).connect(g).connect(a.destination);s.start(T,Math.random());s.stop(T+dur+.05)}catch(e){}};   /* a breath: swells, then fades */
const voice=(dur,f0,f1,vol)=>{if(muted) return;try{const a=ac(),o=a.createOscillator(),g=a.createGain(),T=a.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(f1,T+dur);
    g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(vol,T+dur*.2);g.gain.linearRampToValueAtTime(0,T+dur);for(const [f,q] of [[560,5],[980,7]]){const b=a.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;o.connect(b).connect(g)}g.connect(a.destination);o.start(T);o.stop(T+dur+.05)}catch(e){}};
const MV={
  step:v=>{const r=.85+Math.random()*.3;nz({f0:480*r,f1:120,dur:.08,vol:.3*v});nz({type:'bandpass',f0:2400*r,q:1,dur:.04,vol:.07*v})},
  hard:v=>{const r=.9+Math.random()*.2;tn({f0:180*r,f1:80,dur:.06,vol:.16*v});nz({type:'bandpass',f0:2700*r,q:1.2,dur:.035,vol:.14*v})},
  snow:v=>{nz({type:'bandpass',f0:2000,f1:800,q:.8,dur:.16,vol:.2*v});nz({t:.05,type:'bandpass',f0:3200,q:2,dur:.07,vol:.1*v})},
  splash:v=>{nz({type:'bandpass',f0:700,f1:2600,q:.7,dur:.26,vol:.26*v});for(let i=0;i<2;i++){const f=700+Math.random()*700;tn({t:.06+Math.random()*.12,f0:f,f1:f*1.5,dur:.05,vol:.03*v})}},
  swim:v=>{puff(0,.55,420,1300,.8,.34*v);nz({t:.22,type:'bandpass',f0:1500,f1:600,q:.7,dur:.4,vol:.16*v})},
  rope:v=>{puff(0,.16,700,1700,1.2,.12*v);nz({t:.13,type:'bandpass',f0:3200,f1:1100,q:.9,dur:.05,vol:.36*v});tn({t:.13,f0:210,f1:90,dur:.05,vol:.1*v})},
  pant:v=>{puff(0,.28,1500,2100,1.3,.13*v);puff(.32,.36,950,600,1.1,.18*v)},
  effort:v=>{const r=.94+Math.random()*.12;puff(0,.36,750,420,1.1,.26*v);voice(.26,138*r,96*r,.2*v)},
  rock:v=>{nz({f0:1500,f1:300,dur:.25,vol:.28*v});tn({f0:105,f1:50,dur:.18,vol:.22*v})},
  log:v=>{tn({f0:165,f1:60,dur:.17,vol:.3*v});nz({f0:900,f1:200,dur:.1,vol:.22*v})},
  boom:v=>{nz({f0:700,f1:50,dur:.8,vol:.34*v});tn({f0:85,f1:30,dur:.6,vol:.28*v})},
  air:v=>puff(0,.22,1300,420,1,.16*v),
  chess:v=>{nz({type:'bandpass',f0:2400,q:3,dur:.03,vol:.22*v});tn({type:'triangle',f0:620,f1:400,dur:.04,vol:.08*v})},
  chalk:v=>nz({type:'bandpass',f0:3800+Math.random()*900,q:2,dur:.045,vol:.12*v}),
  page:v=>clip('paper',.7*v)
};
/* when each exercise makes its sounds: [beat count at time t of the drawing, sound], in step with scene() */
const RUN=(m,s)=>[[t=>7*m*t/Math.PI,s],[t=>t/1.9,'pant']],SW=(w,s)=>[t=>(w*t-Math.PI/2)/(Math.PI*2),s];   /* SW: once at the top of every sin(w·t) */
const ACT={str0:[SW(4,'effort')],str1:[SW(3,'effort')],str2:[SW(6,'rock'),[t=>t/2.1,'effort']],str3:[SW(2,'effort')],str4:[SW(3,'effort')],str5:[SW(8,'air')],
  spd0:RUN(1,'step'),spd1:RUN(1.7,'hard'),spd2:RUN(2,'splash'),spd3:RUN(2.4,'step'),spd4:RUN(3,'air'),spd5:RUN(3,'air'),
  dur1:[[t=>(3*t-Math.PI/2)/Math.PI,'log']],dur2:[[t=>1.6*t,'boom'],[t=>1.6*t-.6,'log']],dur3:[[t=>t/2.2,'pant']],dur4:[[t=>1.1*t-.55,'boom']],
  sta0:[SW(6,'rope'),[t=>(6*t-Math.PI)/(Math.PI*2),'step'],[t=>t/2.4,'pant']],sta1:RUN(1,'hard'),sta2:[[t=>5.6*t/Math.PI,'swim'],[t=>t/2.4,'pant']],sta3:[[t=>3*t/Math.PI,'snow'],[t=>t/2,'pant']],sta4:[[t=>2.4*t/Math.PI,'step'],[t=>t/2,'pant']],sta5:RUN(2,'step'),
  iq0:[[t=>t/7,'page']],iq1:[[t=>t*1.5/2,'chess']],iq2:[[t=>t*14%95<75?Math.floor(t*14/3):-1,'chalk']],iq3:[[t=>t*1.5/2,'chess']]};
const beat={},LOUD={step:3.6,snow:2,splash:2.6,pant:2.3,effort:1.7,air:2,chalk:2.6};   /* the quiet ones, lifted over the background */
function moveSnd(id,t,v){
  if(muted||!$('#scrStory').classList.contains('on')) return;
  (ACT[id]||[]).forEach(([f,s],i)=>{const n=Math.floor(f(t)),k=id+i,o=beat[k];beat[k]=n;if(n>=0&&n-o>0&&n-o<3) MV[s](v*.4*(LOUD[s]||1))});   /* a bigger jump = the scene was away */
}
function tabTrain(c){
  if(c.stkT&&Date.now()-c.stkT>300e3) c.stk=0;   /* five idle minutes: the rhythm is gone */
  const stk=c.stk||0,cd=(c.cdT||0)-Date.now(),rest=cd>0,low=c.en<EN_TRAIN,lvl=exTier(lvOf(c).lv[selK]);if(!c.col) c.col=pickOf(PLAYER_COLS);
  put(raceCard(c)+`<div class="stCard"><h3>ลานฝึก</h3>
    <div class="stRowB" style="margin-bottom:10px">${Object.keys(FOOD).map(k=>`<button class="btn ghost sm" data-eat="${k}" style="display:flex;align-items:center;gap:5px" ${c.gold<FOOD[k].p||c.en>=enMax(c)?'disabled':''}>${foodSvg(k,26)} +${FOOD[k].en} (🪙 ${FOOD[k].p})</button>`).join('')}</div>
    <div class="stPick">${STATK.map(k=>`<button data-k="${k}" class="${k===selK?'on':''}"><span>${STATS[k].e}</span>${STATS[k].n}<br><span style="font-size:11px" class="muted">+${c.tr[k]||0}</span></button>`).join('')}</div>
    <div style="margin-top:12px;font-size:14px">${STATS[selK].e} ${STATS[selK].n}: ${c.tp[selK]||0}/${tNeed(c,selK)}<div class="stBar"><i style="width:${(c.tp[selK]||0)/tNeed(c,selK)*100}%"></i></div></div>
    <canvas id="stScene" width="214" height="120" role="img" aria-label="${EX[selK][lvl]}"></canvas><p class="stEx">${EX[selK][lvl]}<small>ความหนักระดับ ${lvl+1}/6</small></p>
    <div class="stTB" aria-hidden="true"><i id="stMk" style="left:0"></i></div><p class="muted" id="stTr" style="text-align:center">${rest?'กำลังพักกล้ามเนื้อ...':low?'พลังงานไม่พอ':stk?`🔥 ต่อเนื่อง x${stk} • แถบเร็วขึ้น ${(1150/sweep(stk)).toFixed(1)} เท่า`:'&nbsp;'}</p><div class="stRowB"><button class="btn" id="stGoT" ${rest||low?'disabled':''}>${rest?`😮‍💨 พักอีก <span data-until="${c.cdT}">${mmss(cd)}</span>`:`▶ เริ่มฝึก (⚡ ${EN_TRAIN} • พลาด ⚡ ${EN_MISS})`}</button></div></div>`);
  on('[data-eat]',b=>eat(c,b.dataset.eat));
  wireRace(c);on('[data-k]',b=>{selK=b.dataset.k;hub()});
  const btn=$('#stGoT'),mk=$('#stMk'),cvs=$('#stScene'),g=cvs.getContext('2d',{willReadFrequently:true});let last=performance.now();scSp=1;
  g.scale(2/3,2/3);const fr=now=>{if(!cvs.isConnected) return;if(SET.g<2&&now-last<[45,30][SET.g]){requestAnimationFrame(fr);return}const dt=clamp((now-last)/1000,0,.05);last=now;scT+=dt*scSp;scHit=Math.max(0,scHit-dt*2);try{scene(g,c,selK,lvl,scT,scHit);moveSnd(selK+lvl,scT,scSp>1?1:.35);if(window.pix8) pix8(g)}catch(e){console.error(e);return}if(!reducedMotion()) requestAnimationFrame(fr)};requestAnimationFrame(fr);
  btn.onclick=()=>{if(energy(c)<EN_TRAIN||(c.cdT||0)>Date.now()) return hub();busy=true;clearInterval(clock);const t0=performance.now(),sp=sweep(c.stk||0)*(.85+Math.random()*.3),ph=Math.random()*2;   /* each rep: a little faster or slower and a random start, so the rhythm can't be learned */let x=0;document.querySelectorAll('#stBody .stPick button,#stBody [data-eat]').forEach(b=>b.disabled=true);
    const f=now=>{if(!mk.isConnected) return;const q=((now-t0)/sp+ph)%2;x=q<1?q:2-q;mk.style.left=x*100+'%';tAnim=requestAnimationFrame(f)};tAnim=requestAnimationFrame(f);scSp=2.2;btn.textContent='✋ หยุด!';btn.className='btn red';
    btn.onclick=()=>{cancelAnimationFrame(tAnim);btn.disabled=true;const d=Math.abs(x-.5),[n0,t]=d<=.08?[30,'🔥 สมบูรณ์แบบ!']:d<=.2?[20,'👍 ดีมาก']:[5,'💢 พลาด! ต้องพักก่อน'],miss=n0===5,n=Math.round(n0*trGain());
      scSp=.35;scHit=n0===30?1:n0===20?.5:.2;spend(c,miss?EN_MISS:EN_TRAIN);c.stkT=Date.now();if(miss){c.stk=0;c.cdT=Date.now()+trainCd(c)}else c.stk=(c.stk||0)+1;c.tp[selK]=(c.tp[selK]||0)+n;let up=false;if(c.tp[selK]>=tNeed(c,selK)){c.tp[selK]-=tNeed(c,selK);c.tr[selK]=(c.tr[selK]||0)+1;up=true}save();
      $('#stTr').innerHTML=`<b>${t}</b> +${n}${up?` — <span class="syn">${STATS[selK].n} +1 ขั้น!</span>`:''}`;up?(rankSFX('A'),burst(btn,['💪','✨'],10)):d<=.08?SFX.sparkle():SFX.thud();if(miss) MV.pant(1.1);
      setTimeout(()=>{if(tab==='train'&&btn.isConnected) act(c,'train')||hub()},miss?1100:650)}};
}

function equip(c,id){const i=C().bag.findIndex(x=>x.id===id);if(i<0) return;const it=C().bag.splice(i,1)[0],s=GEAR[it.b].s;if(c.eq[s]) C().bag.push(c.eq[s]);c.eq[s]=it;save()}
function tabBag(c){
  const L=C().bag.slice().sort((a,b)=>b.r-a.r||b.c-a.c),cp0=heroCp(c),low=L.filter(x=>x.r===0);
  const diff=it=>{const s=GEAR[it.b].s,d=heroCp({...c,eq:{...c.eq,[s]:it}})-cp0;return `<br><span style="color:${d>0?'var(--good)':d<0?'var(--bad)':'var(--muted)'}">พลังรบ ${d>0?'▲ +':d<0?'▼ ':'= '}${d||'เท่าเดิม'}</span>`};
  put(`${dollCard(c)}<div class="stCard"><h3>กระเป๋า ${L.length}/${BAG_MAX}</h3>${low.length?`<div class="stRowB"><button class="btn sm sell" id="stLow">💰 ขายของระดับธรรมดาทั้งหมด (${low.length} ชิ้น = 🪙 ${low.reduce((a,x)=>a+sellP(x),0)})</button></div>`:''}${L.length?L.map(it=>itemRow(it,`<button class="btn sm" data-eq="${it.id}">ใส่</button><button class="btn sm sell" data-sell="${it.id}">ขาย 🪙 ${sellP(it)}</button>`,diff(it))).join(''):'<p class="muted">ยังไม่มีไอเทม</p>'}</div>`);
  wireOff();on('[data-eq]',b=>{equip(c,b.dataset.eq);clip('equip');act(c,'bag')||hub()});
  const sell=f=>{let g=0;C().bag=C().bag.filter(x=>{if(!f(x)) return true;g+=Math.round(gPrice(x)*.3);return false});C().gold+=g;save();clip('coin');hub()};
  on('[data-sell]',b=>{const it=C().bag.find(x=>x.id===b.dataset.sell);if(!it||it.r>=2&&!confirm(`ขาย ${GEAR[it.b].n} (${RR[it.r].n})?`)) return;sell(x=>x.id===it.id)});
  if($('#stLow')) $('#stLow').onclick=()=>{if(confirm(`ขายของระดับธรรมดา ${low.length} ชิ้น?`)) sell(x=>x.r===0)};
}
function tabShop(c){
  if(!c.shop||c.shop.d!==c.day||c.shop.v!==2){const of=(s,n)=>{const K=Object.keys(GEAR).filter(b=>GEAR[b].s===s).sort(()=>Math.random()-.5);return Array.from({length:n},(_,i)=>({...newItem(curCh(c),i===0?1:0),b:K[i%K.length]}))};
    c.shop={v:2,d:c.day,l:[...of('w',4),...of('a',2),...of('r',2)]};save()}
  const cp0=heroCp(c),ware=(it,i)=>{const s=GEAR[it.b].s,d=heroCp({...c,eq:{...c.eq,[s]:it}})-cp0,p=gPrice(it);
    return `<div class="stWare${it.sold?' sold':''}" style="--rc:${RR[it.r].c}"><span class="stModel">${gearSvg(it,88)}</span><div class="ds"><b>${GEAR[it.b].n}</b><span class="muted">${RR[it.r].n}</span><br>${gDesc(it)}<br><span style="color:${d>0?'var(--good)':d<0?'var(--bad)':'var(--muted)'}">พลังรบ ${d>0?'▲ +'+d:d<0?'▼ '+d:'เท่าเดิม'}</span></div>${it.sold?'<span class="muted">ขายแล้ว</span>':`<button class="btn sm" data-buy="${i}" ${c.gold<p?'disabled':''}>ซื้อ 🪙 ${p}</button>`}</div>`};
  const L=c.shop.l,sect=(t,s)=>`<h3 style="margin-top:14px">${t}</h3><div class="stGrid">${L.map((it,i)=>s.includes(GEAR[it.b].s)?ware(it,i):'').join('')}</div>`;
  put(`<div class="stCard">${smithy()}<div class="stSay"><b>ช่างบัลโด:</b> “${pickOf(['อาวุธดีๆ ช่วยชีวิตได้นะ เลือกให้เหมาะมือล่ะ!','เหล็กชุดนี้เพิ่งออกจากเตาเมื่อเช้า ยังอุ่นอยู่เลย','มีชีวิตเดียว อย่าประหยัดผิดที่ล่ะเพื่อน'])}”</div>${sect('อาวุธ','w')}${sect('ชุดเกราะและเครื่องประดับ','ar')}</div>`);
  on('[data-buy]',b=>{const it=C().shop.l[+b.dataset.buy],p=gPrice(it);if(it.sold||C().gold<p) return;if(C().bag.length>=BAG_MAX) return toast('🎒 กระเป๋าเต็ม',2000);C().gold-=p;C().bag.push({...it});it.sold=true;save();clip('coin');act(c,'shop')||hub()});
}
/* ---------- 🏠 the hideout: three buildings with three levels each. D.base belongs to the account, so it outlives every hero ---------- */
const BASE_P=[[150,5],[400,15],[900,30]],UP_P=[[80,3],[200,6],[450,12]],MERGE_P=[40,80,200];   /* [gold, shards] for each level / each ตีบวก; gold for a merge, by the rarity that goes in */
const trGain=()=>1+[0,.1,.15,.2][D.base.tr];
const BASE={
  tr:{e:'🏋️',n:'ลานฝึก',d:l=>`ฝึกได้เพิ่ม ${[0,10,15,20][l]}% • พักหลังพลาดสั้นลง ${15*l}%`},
  fg:{e:'🔨',n:'โรงตีดาบ',d:l=>`ตีบวกได้ถึง +${l} • หลอมได้ถึงระดับ <b style="color:${RR[l].c}">${RR[l].n}</b>`},
  rm:{e:'😴',n:'บ้านพัก',d:l=>`พลังงานต่อวัน +${10*l}`}};
const upCost=it=>{const [g,s]=UP_P[it.u||0];return [Math.round(g*(1+.25*it.r)),s]};
const pay=(c,g,s)=>{if(c.gold<g||D.shard<s) return false;c.gold-=g;D.shard-=s;return true};
const cost=(g,s)=>`🪙 ${g}${s?' '+shards(s):''}`;
function tabBase(c){
  const F=D.base.fg,own=[...Object.values(c.eq).filter(Boolean),...c.bag].sort((a,b)=>b.r-a.r),worn=new Set(Object.values(c.eq)),
    pairs=Object.values(c.bag.reduce((o,it)=>{if(it.r<F) (o[it.b+it.r]=o[it.b+it.r]||[]).push(it);return o},{})).filter(p=>p.length>1);
  put(`<div class="stCard"><h3>ที่ซ่อนของเรา</h3>${basePic(c)}<p class="muted">ตัวละครตาย ที่ซ่อนก็ยังอยู่ ตัวถัดไปย้ายเข้ามาใช้ต่อได้เลย</p>${threat(c)?`<div class="stItem" style="--rc:var(--bad)"><span class="ie">🪝</span><div class="in"><b>กับดัก</b> <span class="muted">ผู้ตามล่ามาในอีก ${daysLeft(c.th)} วัน</span><br>จุดละ: ${trapFx(1)}</div><div class="ac">${trapBtn(c)}</div></div>`:''}${Object.keys(BASE).map(k=>{const B=BASE[k],l=D.base[k],p=BASE_P[l];
      return `<div class="stItem" style="--rc:var(--accent)"><span class="ie">${B.e}</span><div class="in"><b>${B.n}</b> <span class="muted">${l?`ระดับ ${l}/3`:'ยังไม่ได้สร้าง'}</span>${l?`<br>${B.d(l)}`:''}${p?`<br><span class="muted">${l?'ระดับถัดไป':'สร้างแล้วได้'}: ${B.d(l+1)}</span>`:''}</div><div class="ac">${p?`<button class="btn sm" data-base="${k}" ${c.gold<p[0]||D.shard<p[1]?'disabled':''}>${l?'อัปเกรด':'สร้าง'}<br>${cost(...p)}</button>`:'<span class="syn">สูงสุดแล้ว</span>'}</div></div>`}).join('')}</div>
    ${F?`<div class="stCard"><h3>🔨 หลอมของซ้ำ</h3><p class="muted">ใช้ของชนิดและระดับเดียวกัน 2 ชิ้นในกระเป๋า</p>${pairs.map((p,i)=>{const it=fuse(p);return itemRow(it,`<button class="btn sm" data-fuse="${i}" ${c.gold<MERGE_P[p[0].r]?'disabled':''}>หลอม<br>${cost(MERGE_P[p[0].r])}</button>`,`<br><span class="muted">จาก ${RR[p[0].r].n} 2 ชิ้น (มี ${p.length})</span>`)}).join('')||'<p>ยังไม่มีของซ้ำที่หลอมได้</p>'}</div>
    <div class="stCard"><h3>🔨 ตีบวก</h3><p class="muted">% หลักของไอเทมเพิ่มขึ้นทุกครั้ง ไม่มีพลาด</p>${own.map(it=>{const u=it.u||0,p=u<F&&upCost(it);return itemRow(it,p?`<button class="btn sm" data-plus="${it.id}" ${c.gold<p[0]||D.shard<p[1]?'disabled':''}>ตีบวก +${u+1}<br>${cost(...p)}</button>`:`<span class="syn">${u<3?`ต้องมีโรงตีดาบ<br>ระดับ ${u+1}`:'สูงสุดแล้ว'}</span>`,worn.has(it)?'<br><span class="stTag ok">ใส่อยู่</span>':'')}).join('')||'<p>ยังไม่มีไอเทม</p>'}</div>`:''}`);
  wireTrap(c);const done=(m,s)=>{save();rankSFX(s);toast(m,2800);hub()};
  on('[data-base]',b=>{const k=b.dataset.base,l=D.base[k];if(l>2||!pay(c,...BASE_P[l])) return;D.base[k]++;if(k==='rm') c.en+=10;done(`${BASE[k].e} <b>${BASE[k].n}</b> ${l?`ระดับ ${l+1} แล้ว!`:'สร้างเสร็จแล้ว!'}`,'S')});
  on('[data-plus]',b=>{const it=own.find(x=>x.id===b.dataset.plus);if((it.u||0)>=F||!pay(c,...upCost(it))) return;it.u=(it.u||0)+1;MV.log(1);done(`🔨 ${GEAR[it.b].n} <b>+${it.u}</b>`,'A')});
  on('[data-fuse]',b=>{const p=pairs[+b.dataset.fuse].slice(0,2),it=fuse(p);if(!pay(c,MERGE_P[p[0].r],0)) return;c.bag=c.bag.filter(x=>!p.includes(x));c.bag.push(it);MV.log(1);done(`${gearSvg(it,56)} ได้ <b style="color:${RR[it.r].c}">${GEAR[it.b].n} (${RR[it.r].n})</b>`,'S')});
}
/* two of a kind → one of the next rarity; it keeps the better chapter and ตีบวก of the two */
const fuse=([a,b])=>({...newItem(Math.max(a.c,b.c)),b:a.b,r:a.r+1,u:Math.max(a.u||0,b.u||0)});
/* the hideout itself: a clearing at night; every building is drawn for its level, an empty lot is four pegs and a rope */
function basePic(c){
  const o='stroke="#10121c" stroke-width="1.6" stroke-linejoin="round"',R=(x,y,w,h,f,e=o)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`,P=(d,f,e=o)=>`<path d="${d}" fill="${f}" ${e}/>`,L=(d,s,w)=>`<path d="${d}" stroke="${s}" stroke-width="${w}" fill="none"/>`,
    glow=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffb35c" opacity=".16"/>`,win=(x,y)=>glow(x+6,y+6,13)+R(x,y,12,12,'#ffd43b')+L(`M${x+6} ${y}v12M${x} ${y+6}h12`,'#5c3a1e',1.4),
    lamp=(x,y)=>glow(x,y,14)+L(`M${x} ${y-9}v5`,'#10121c',1.6)+R(x-4,y-5,8,10,'#ffc72e'),smoke=(x,y)=>`<path d="M${x} ${y}q-6-6 0-12t0-12" stroke="#ced4da" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"><animate attributeName="opacity" values=".1;.6;.1" dur="2.4s" repeatCount="indefinite"/></path>`,
    fire=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle r="26" cy="-8" fill="#ff922b" opacity=".18"/><path d="M-10 0q-2-12 5-16q0-8 5-13q2 8 6 12q7 6 4 17Z" fill="#ff6b00"><animate attributeName="d" dur=".7s" repeatCount="indefinite" values="M-10 0q-2-12 5-16q0-8 5-13q2 8 6 12q7 6 4 17Z;M-10 0q0-14 7-18q2-4 1-9q5 6 7 10q6 7 5 17Z;M-10 0q-2-12 5-16q0-8 5-13q2 8 6 12q7 6 4 17Z"/></path><path d="M-5 0q0-10 5-14q5 6 5 14Z" fill="#ffd43b"/></g>`,
    lot=(x,y,w)=>P(`M${x} ${y}h${w}l8 14h-${w+16}Z`,'#5b4630','')+[[x,y],[x+w,y],[x-8,y+14],[x+w+8,y+14]].map(([a,b])=>R(a-2,b-12,4,13,'#a0764a')).join('')+L(`M${x} ${y-8}H${x+w}L${x+w+8} ${y+6}H${x-8}Z`,'#e9d8a6',1.4),
    wall=(x,y,w,h,f,l)=>R(x,y,w,h,f)+Array.from({length:Math.floor(h/8)},(_,i)=>L(`M${x+1} ${y+8+i*8}h${w-2}`,l,1.2)).join(''),door=(x,y)=>R(x,y,14,24,'#4a2f1a')+`<circle cx="${x+11}" cy="${y+13}" r="1.6" fill="#ffd43b"/>`,
    hang=(b,r,x,y,s,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${gearArt(b,r)}</g>`,
    dummy=(x,y)=>L(`M${x} ${y}v-34M${x-13} ${y-24}h26`,'#10121c',6)+L(`M${x} ${y}v-34M${x-13} ${y-24}h26`,'#8a5a33',3.4)+R(x-7,y-30,14,17,'#d9b45a')+`<circle cx="${x}" cy="${y-37}" r="6.5" fill="#e8c777" ${o}/>`+L(`M${x-7} ${y-22}h14`,'#c92a2a',2.4),
    anvil=(x,y)=>R(x-9,y-9,18,10,'#6b4024')+P(`M${x-14} ${y-20}h28v5q-8 0-9 6h-10q0-5-9-6Z`,'#868e96')+L(`M${x-8} ${y-21}h14`,'#ff922b',3);
  const rm=[lot(24,128,62),
    P('M14 142L54 88L94 142Z','#a3693c')+P('M54 88L44 142H66Z','#2a1a12')+L('M54 88L66 142','#d9a066',2)+L('M54 88v-8','#6b4024',3)+lamp(54,108),
    wall(20,100,68,42,'#8a5a33','#6b4024')+P('M10 102L54 70L98 102Z','#7d2f1e')+L('M22 94L54 71L86 94','#a8483a',2)+R(74,70,9,18,'#6c757d')+smoke(78,66)+door(47,118)+win(27,112)+win(69,112),
    R(82,46,10,28,'#6c757d')+smoke(87,42)+wall(14,104,82,38,'#868e96','#6c757d')+wall(20,72,70,32,'#a0673a','#7a4a26')+P('M8 74L55 38L102 74Z','#364fc7')+L('M22 66L55 40L88 66','#748ffc',2)+win(30,82)+win(68,82)+R(10,102,90,5,'#5c3a1e')+door(48,118)+win(22,116)+win(76,116)+lamp(42,122)+lamp(68,122)][D.base.rm];
  const fg=[lot(234,128,62),
    L('M238 142V104M298 142V104','#6b4024',5)+P('M228 106L240 92H296L308 106Z','#7a5a3a')+anvil(262,142)+R(280,128,14,14,'#495057')+fire(287,130,.5),
    wall(232,102,74,40,'#6b4a33','#4f3423')+P('M222 104L236 80H302L316 104Z','#4a4e69')+R(290,62,12,24,'#565661')+smoke(296,58)+P('M282 142v-22q9-9 18 0v22Z','#1a0a05')+fire(291,141,.6)+hang('sword',1,234,103,.34)+hang('hammer',1,254,103,.34)+anvil(256,146),
    wall(226,94,84,48,'#6c757d','#495057')+P('M216 96L232 66H304L320 96Z','#7d2f1e')+L('M233 68H303','#a8483a',2.4)+R(284,38,18,34,'#565661')+R(281,34,24,6,'#868e96')+smoke(293,30)+P('M276 142v-28q13-13 26 0v28Z','#1a0a05')+glow(289,130,24)+fire(289,141,.85)+R(230,100,42,20,'#4a2f1a')+hang('sword',3,231,100,.3)+hang('hammer',2,244,100,.3)+hang('spear',3,256,100,.3)+lamp(273,92)+anvil(248,146)][D.base.fg];
  const pole=(x,f)=>L(`M${x} 126V74`,'#10121c',4)+L(`M${x} 126V74`,'#a0764a',2)+P(`M${x+1} 76h15v24l-7-6-8 6Z`,f);
  const tr=[lot(132,112,56),
    `<ellipse cx="160" cy="122" rx="38" ry="8" fill="#8a7350"/>`+dummy(160,122),
    `<ellipse cx="160" cy="122" rx="48" ry="10" fill="#b8975f" ${o}/>`+dummy(146,122)+dummy(176,122)+L('M118 122V96M136 122V96M118 102h18','#6b4024',3)+hang('spear',1,114,92,.36)+pole(198,'#c92a2a'),
    R(114,116,92,10,'#868e96')+R(120,110,80,7,'#a0673a')+wall(130,80,60,30,'#d9c9a3','#c4b08a')+L('M126 110V74M194 110V74M148 110V80M172 110V80','#c92a2a',4)+P('M108 78Q124 72 130 58H190Q196 72 212 78Z','#2b3a67')+P('M132 60L140 46H180L188 60Z','#364fc7')+L('M112 77H208','#ffd43b',2)+dummy(140,122)+dummy(180,122)+`<circle cx="160" cy="97" r="9" fill="#ffd43b" ${o}/><circle cx="160" cy="97" r="3" fill="#a0764a"/>`+pole(102,'#c92a2a')+pole(210,'#c92a2a')][D.base.tr];
  const sum=D.base.tr+D.base.fg+D.base.rm;
  return `<svg class="stFront" viewBox="0 0 320 200" role="img" aria-label="ที่ซ่อนของเรากลางป่าตอนกลางคืน: ${Object.keys(BASE).map(k=>`${BASE[k].n} ${D.base[k]?`ระดับ ${D.base[k]}`:'ยังไม่ได้สร้าง'}`).join(', ')}"><rect width="320" height="200" fill="#150f2e"/><rect y="50" width="320" height="50" fill="#221847"/>${[[20,14],[60,30],[96,10],[140,24],[188,12],[214,34],[262,18],[304,28],[120,44],[36,48]].map(([x,y])=>R(x,y,2,2,'#e5dbff','')).join('')}<circle cx="272" cy="24" r="13" fill="#fff3bf"/><circle cx="267" cy="21" r="11" fill="#150f2e"/>
    <path d="M0 96L44 56L84 92L130 50L182 94L232 58L276 92L320 64V120H0Z" fill="#2d2156"/>${Array.from({length:17},(_,i)=>P(`M${i*20-4} 116l12-${34+i*7%15}l12 ${34+i*7%15}Z`,i%2?'#16352b':'#1c4234','')).join('')}<path d="M0 112Q160 98 320 112V200H0Z" fill="#2f5a34"/><path d="M0 148Q160 134 320 148V200H0Z" fill="#274d2d"/><path d="M140 200Q150 160 156 126H166Q172 160 190 200Z" fill="#6b5638"/><path d="M160 152Q100 156 56 143M160 152Q220 156 262 144" stroke="#6b5638" stroke-width="8" fill="none"/>
    ${sum>=3?[104,216].map(x=>L(`M${x} 176v-26`,'#5c3a1e',4)+lamp(x,152)).join(''):''}${sum>=6?Array.from({length:21},(_,i)=>i>8&&i<12?'':R(i*16-3,184,7,16,'#a0764a')).join('')+L('M0 190H141M193 190H320','#7a5230',3):''}${sum>=9?L('M54 38Q108 66 160 46Q214 66 268 64','#e9d8a6',1.4)+[80,106,134,186,214,242].map((x,i)=>P(`M${x-4} ${[50,54,53,52,57,63][i]}h8l-4 9Z`,['#ff6b6b','#ffd43b','#4dabf7'][i%3])).join(''):''}
    ${tr}${rm}${fg}${[[48,172],[262,172]].slice(0,traps(c)).map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="20" ry="6" fill="#10121c" opacity=".6"/>`+P(`M${x-18} ${y}l3-11 4 7 4-11 5 9 2-12 2 12 5-9 4 11 4-7 3 11q-18 7-36 0Z`,'#adb5bd')+L(`M${x-18} ${y}q18 7 36 0`,'#e03131',2.4)).join('')}<path d="M146 182l28-8M146 174l28 8" stroke="#5c3a1e" stroke-width="5"/>${fire(160,177,.95)}<g transform="translate(91 113) scale(.34)">${doll(c).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g></svg>`;
}
/* the weapon shop's front: forge, anvil, the smith and his wall of weapons */
function smithy(){
  const hang=(b,r,x,y,s,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${gearArt(b,r)}</g>`;
  return `<svg class="stFront" viewBox="0 0 320 200" role="img" aria-label="ร้านอาวุธของช่างบัลโด"><rect width="320" height="200" fill="#2a1a12"/>${Array.from({length:13},(_,r)=>Array.from({length:10},(_,c)=>`<rect x="${c*36-(r%2)*18}" y="${r*11}" width="34.4" height="9.6" fill="${['#4a3a36','#54433d','#403230'][(r*7+c*5)%3]}"/>`).join('')).join('')}
    <path d="M0 8H320M0 138H320" stroke="#3a2416" stroke-width="9"/><path d="M0 5H320" stroke="#7a4a21" stroke-width="2"/><path d="M76 4V140M250 4V140" stroke="#3a2416" stroke-width="8"/><path d="M74 4V140M248 4V140" stroke="#6b4024" stroke-width="2"/>
    <rect y="142" width="320" height="58" fill="#4a2f1c"/>${Array.from({length:9},(_,i)=>`<path d="M${i*46} 142L${i*46-30} 200" stroke="#2a180c" stroke-width="2"/>`).join('')}<path d="M0 143H320" stroke="#7a5230" stroke-width="2"/>
    <rect x="84" y="36" width="158" height="96" rx="3" fill="#5c3a1e" stroke="#2a1608" stroke-width="3"/><path d="M84 68H242M84 100H242" stroke="#3f2612" stroke-width="2"/>${Array.from({length:8},(_,i)=>`<circle cx="${95+i*19.5}" cy="42" r="1.8" fill="#adb5bd"/>`).join('')}
    ${hang('sword',2,84,38,.72)}${hang('hammer',1,122,38,.72)}${hang('spear',3,160,38,.72)}${hang('twin',2,198,40,.66)}
    ${[[104,110,'#a8323a'],[222,110,'#2f5fa4']].map(([x,y,c])=>`<path d="M${x-14} ${y-15}q14-7 28 0v13q-3 13-14 19q-11-6-14-19Z" fill="${c}" stroke="#15151b" stroke-width="2"/><path d="M${x} ${y-18}v34M${x-13} ${y-3}h26" stroke="#ffd43b" stroke-width="3"/><circle cx="${x}" cy="${y-3}" r="4" fill="#dee2e6" stroke="#15151b"/>`).join('')}
    <g transform="translate(163 111)"><path d="M-22 14L20-14M-20-14L22 14" stroke="#15151b" stroke-width="5.4"/><path d="M-22 14L20-14M-20-14L22 14" stroke="#ced4da" stroke-width="3"/><path d="M-18 5l8 10M18 5l-8 10" stroke="#c9a227" stroke-width="3.4"/><circle r="6" fill="#c92a2a" stroke="#ffd43b" stroke-width="2"/></g>
    <path d="M106 0V8M214 0V8" stroke="#15151b" stroke-width="2"/><rect x="88" y="7" width="150" height="27" rx="5" fill="#7a4a21" stroke="#2a1608" stroke-width="2.4"/><rect x="92" y="11" width="142" height="19" rx="3" fill="none" stroke="#c9a227" stroke-width="1.2"/><text x="163" y="26" font-size="16" font-weight="800" fill="#ffe8a3" text-anchor="middle" font-family="Prompt,sans-serif">ร้านอาวุธ</text>
    <path d="M18 0H56V34L66 50H8L18 34Z" fill="#3b3b45" stroke="#15151b" stroke-width="2"/><path d="M6 142V76q31-32 62 0v66Z" fill="#565661" stroke="#15151b" stroke-width="2"/>${[[10,120],[52,120],[10,100],[54,100],[18,78],[44,76]].map(([x,y])=>`<path d="M${x} ${y}h12v8h-12Z" fill="#6b6b78"/>`).join('')}<path d="M16 138V92q21-20 42 0v46Z" fill="#1a0a05"/><circle cx="37" cy="122" r="46" fill="#ff6b00" opacity=".13"><animate attributeName="opacity" values=".08;.2;.08" dur="1.1s" repeatCount="indefinite"/></circle>
    <path d="M20 138q3-32 12-23q3-22 11-3q8-8 11 26Z" fill="#ff6b00"><animate attributeName="d" dur=".7s" repeatCount="indefinite" values="M20 138q3-32 12-23q3-22 11-3q8-8 11 26Z;M20 138q6-22 10-33q7 5 10 3q9 3 14 30Z;M20 138q3-32 12-23q3-22 11-3q8-8 11 26Z"/></path><path d="M28 138q4-17 8-12q4-8 9 12Z" fill="#ffd43b"/>${[20,28,36,44,52].map((x,i)=>`<circle cx="${x}" cy="137" r="4.6" fill="${i%2?'#7a1f0a':'#2b1a16'}"/>`).join('')}<path d="M40 134L82 122" stroke="#868e96" stroke-width="4"/><path d="M36 135l12-3" stroke="#ffb35c" stroke-width="4"/>
    <g><path d="M8 162h34v26q-17 6-34 0Z" fill="#7a4a26" stroke="#15151b" stroke-width="2"/><ellipse cx="25" cy="162" rx="17" ry="5" fill="#4dabf7" stroke="#15151b" stroke-width="2"/><path d="M8 170q17 6 34 0M8 182q17 6 34 0" stroke="#adb5bd" stroke-width="2.4" fill="none"/><path d="M16 162L10 132M33 162l7-26" stroke="#ced4da" stroke-width="4"/><path d="M6 144l9-2M33 146l9 2" stroke="#c9a227" stroke-width="3"/><path d="M20 157q-4-6 0-11M29 157q4-5 0-10" stroke="#e9ecef" stroke-width="1.6" fill="none" opacity=".7"><animate attributeName="opacity" values=".1;.8;.1" dur="1.8s" repeatCount="indefinite"/></path></g>
    <g><path d="M286 178V130" stroke="#5c3a1e" stroke-width="5"/><path d="M272 180h28" stroke="#5c3a1e" stroke-width="5"/>${hang('plate',0,262,78,.76)}<path d="M286 48q-14 0-14 16v13l8 5v-13h12v13l8-5V64q0-16-14-16Z" fill="#adb5bd" stroke="#15151b" stroke-width="2"/><path d="M286 48V68" stroke="#6c757d" stroke-width="2"/><path d="M286 48q-2-14 12-14q-6 6-6 15Z" fill="#c92a2a" stroke="#15151b"/></g>
    <g transform="translate(-68 22)"><circle cx="276" cy="80" r="16" fill="#e0a983" stroke="#10121c" stroke-width="1.6"/><path d="M260 82q-2 34 16 36q18-2 16-36q-3 9-16 8q-13 1-16-8Z" fill="#8a4a1e" stroke="#10121c" stroke-width="1.4"/><path d="M259 76q2-20 17-19q15-1 17 19q-6-9-17-9t-17 9Z" fill="#5c3317" stroke="#10121c" stroke-width="1.4"/><circle cx="270" cy="79" r="2"/><circle cx="282" cy="79" r="2"/><path d="M266 73l7 2M286 73l-7 2" stroke="#5c3317" stroke-width="2.4"/><path d="M272 92h8" stroke="#3b1c0a" stroke-width="2"/>
      <path d="M246 156q-2-46 30-48q32 2 30 48Z" fill="#7d2f1e" stroke="#10121c" stroke-width="1.6"/><path d="M260 156v-32h32v32Z" fill="#5b3a1e" stroke="#10121c"/><path d="M264 124l4-14M288 124l-4-14" stroke="#5b3a1e" stroke-width="4"/><rect x="268" y="136" width="16" height="10" fill="#4a2d16"/><path d="M300 120l6 26" stroke="#e0a983" stroke-width="10" stroke-linecap="round"/>
      <g><animateTransform attributeName="transform" type="rotate" values="0 254 118;-46 254 118;0 254 118" keyTimes="0;.6;1" dur="1.3s" repeatCount="indefinite"/><path d="M254 118L226 124" stroke="#10121c" stroke-width="12" stroke-linecap="round"/><path d="M254 118L226 124" stroke="#e0a983" stroke-width="9" stroke-linecap="round"/><path d="M225 132V104" stroke="#5c3a21" stroke-width="5"/><rect x="212" y="96" width="26" height="14" rx="2" fill="#adb5bd" stroke="#15151b" stroke-width="1.6"/></g></g>
    <path d="M116 152h62v9q-18 0-21 11h8v9h-40v-9h8q0-11-17-20Z" fill="#6c757d" stroke="#15151b" stroke-width="2"/><path d="M118 154h58" stroke="#ced4da" stroke-width="2"/><path d="M118 181h56v14h-56Z" fill="#6b4024" stroke="#15151b" stroke-width="2"/><path d="M118 187h56" stroke="#4a2a12" stroke-width="2"/><path d="M128 149h34" stroke="#ff922b" stroke-width="5" stroke-linecap="round"/><path d="M134 148h20" stroke="#ffe066" stroke-width="2"/>
    <g fill="#ffd43b">${[[138,140],[150,134],[162,142],[130,132],[158,126]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="2"><animate attributeName="opacity" values="1;0;0" dur="1.3s" begin="${i*.05}s" repeatCount="indefinite"/></circle>`).join('')}</g>
    <path d="M244 166h76v34h-76Z" fill="#6b4024" stroke="#15151b" stroke-width="2"/><path d="M238 160h82v8h-82Z" fill="#a0673a" stroke="#15151b" stroke-width="2"/><path d="M258 176h50v16h-50Z" fill="#5a3318"/>${[[252,158],[258,158],[255,154]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="2.4" fill="#ffd43b" stroke="#8a6a1a"/>`).join('')}<path d="M272 160l24-7 3 4-22 6Z" fill="#dee2e6" stroke="#15151b"/><path d="M294 150l5 10" stroke="#c9a227" stroke-width="3"/>
    ${[[72,16],[254,16]].map(([x,y])=>`<circle cx="${x}" cy="${y+10}" r="20" fill="#ffb35c" opacity=".13"/><path d="M${x} ${y-10}v8" stroke="#15151b" stroke-width="2"/><rect x="${x-6}" y="${y-2}" width="12" height="16" rx="2" fill="#ffc72e" stroke="#15151b" stroke-width="1.8"/>`).join('')}</svg>`;
}
/* the restaurant: ป้าศรี at her stove, the counter full of dishes, guests eating */
function eatery(){
  const bowl=(x,y,c,top,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0H14Q12 12 5 13H-5Q-12 12 -14 0Z" fill="${c}" stroke="#10121c" stroke-width="1.4"/><ellipse rx="14" ry="4.4" fill="#f8e3b5" stroke="#10121c" stroke-width="1.2"/>${top}</g>`;
  const noodle='<path d="M-9 0q3-3 6 0t6 0t6 0" stroke="#e0a33d" stroke-width="1.8" fill="none"/><circle cx="-4" cy="-1.6" r="3" fill="#fff" stroke="#10121c" stroke-width=".7"/><circle cx="-4" cy="-1.6" r="1.4" fill="#ffa94d"/><path d="M3-3l6-1 1 3-6 1Z" fill="#a8483a"/>',rice='<path d="M-9-1Q0-13 9-1Z" fill="#fff" stroke="#10121c" stroke-width=".8"/><path d="M-2-6l8 1-2 4-7-1Z" fill="#c0673c"/><circle cx="-5" cy="-3" r="1.6" fill="#51cf66"/>',curry='<ellipse rx="11" ry="3.2" fill="#e8590c"/><circle cx="-4" cy="-.6" r="2.2" fill="#51cf66"/><circle cx="4" cy=".4" r="2.4" fill="#f8d7a0"/><circle cx="1" cy="-1.6" r="1.4" fill="#e03131"/>';
  const steam=(x,y)=>[0,1,2].map(i=>`<path d="M${x-7+i*7} ${y}q-5-7 0-13t0-13" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".5"><animate attributeName="opacity" values="0;.7;0" dur="${1.8+i*.3}s" begin="${i*.4}s" repeatCount="indefinite"/></path>`).join('');
  const lamp=x=>`<path d="M${x} 38V48" stroke="#10121c" stroke-width="2"/><circle cx="${x}" cy="60" r="20" fill="#ff8787" opacity=".16"/><path d="M${x-9} 50Q${x-14} 60 ${x-9} 70H${x+9}Q${x+14} 60 ${x+9} 50Z" fill="#e03131" stroke="#10121c" stroke-width="1.6"/><path d="M${x-7} 47h14v4h-14Z M${x-7} 69h14v4h-14Z" fill="#c9a227"/><path d="M${x} 73v8" stroke="#ffd43b" stroke-width="2.4"/>`;
  const guest=(x,y,o,f)=>`<g transform="translate(${x} ${y}) scale(${f?-.46:.46} .46)">${human(o)}</g>`;
  return `<svg class="stFront" viewBox="0 0 320 220" role="img" aria-label="ร้านอาหารป้าศรี ป้าศรียืนทำอาหารหลังเคาน์เตอร์ มีลูกค้านั่งกินอยู่"><rect width="320" height="220" fill="#8a5a3c"/><rect y="34" width="320" height="112" fill="#e8c793"/>${Array.from({length:20},(_,i)=>`<path d="M${i*17} 34V146" stroke="#d9b377" stroke-width="1.4"/>`).join('')}
    ${Array.from({length:5},(_,r)=>Array.from({length:7},(_,c)=>`<rect x="${88+c*21}" y="${84+r*13}" width="19.6" height="11.6" fill="${(r+c)%2?'#e7f5ff':'#a5d8ff'}"/>`).join('')).join('')}
    <rect x="94" y="80" width="142" height="4" fill="#7a4a26" stroke="#10121c"/>${[[104,'#e03131'],[116,'#ffd43b'],[128,'#2f9e44'],[140,'#8a5a33']].map(([x,c])=>`<path d="M${x-4} 80V68h8v12Z" fill="${c}" stroke="#10121c"/><path d="M${x-3} 65h6v3h-6Z" fill="#f8f9fa" stroke="#10121c" stroke-width=".8"/>`).join('')}${[176,192,208].map((x,i)=>`<path d="M${x-7} 80q0-7 7-7t7 7Z" fill="${['#74c0fc','#fff','#ffa8a8'][i]}" stroke="#10121c"/><path d="M${x-7} 77q0-7 7-7t7 7" fill="none" stroke="#10121c"/>`).join('')}
    ${[[222,'#c0483a'],[229,'#c0483a'],[236,'#a83a2e']].map(([x,c],i)=>`<path d="M${x} 84v${8+i*3}" stroke="#10121c" stroke-width="1"/><path d="M${x-3} ${92+i*3}q-2 8 1 16h4q3-8 1-16Z" fill="${c}" stroke="#10121c"/>`).join('')}${[0,1,2,3].map(i=>`<circle cx="${95+(i%2)*4}" cy="${92+i*6}" r="3.8" fill="#fff8e1" stroke="#b9a06a"/>`).join('')}
    <rect x="8" y="50" width="70" height="66" rx="3" fill="#2f3e34" stroke="#7a4a26" stroke-width="5"/><text x="43" y="66" text-anchor="middle" font-size="10" font-weight="800" fill="#ffe8a3">เมนูวันนี้</text><g transform="translate(26 84) scale(.72)">${bowl(0,0,'#e03131',noodle)}</g><g transform="translate(26 103) scale(.72)">${bowl(0,0,'#1c7ed6',rice)}</g><path d="M42 82h26M42 87h18M42 101h26M42 106h14" stroke="#e9f5db" stroke-width="2"/>
    <rect x="248" y="52" width="60" height="60" fill="#8fd3ff" stroke="#7a4a26" stroke-width="5"/><path d="M250 110V96q14-12 28-4t28-6v24Z" fill="#7cc46a"/><circle cx="294" cy="66" r="6" fill="#fff3bf"/><path d="M278 52V112M248 82H308" stroke="#7a4a26" stroke-width="3"/><path d="M246 112h64v6h-64Z" fill="#a0673a" stroke="#10121c"/><path d="M256 112v-9h12v9Z" fill="#c0673c" stroke="#10121c"/><path d="M262 103q-8-3-7-10q7 1 7 10q0-10 8-11q1 8-8 11Z" fill="#2f9e44" stroke="#10121c" stroke-width=".8"/>
    <g transform="translate(150 118) scale(.86)">${human({s:'#f0c29a',h:'#4a2f1d',hs:'bun',c:'#c2255c',x:`<path d="M-18 24H18L22 52H-22Z" fill="#fff8f0" ${OL}/><path d="M-14 24L-10 14M14 24L10 14" stroke="#fff8f0" stroke-width="5"/><path d="M-26 -22Q-34 -46 -14 -46Q0 -58 14 -46Q34 -46 26 -22Q0 -32 -26 -22Z" fill="#fff" ${OL}/><path d="M-26 -23Q0 -33 26 -23L25 -17Q0 -27 -25 -17Z" fill="#e9ecef" ${OL}/><circle cx="-16" cy="5" r="4" fill="#ff8787" opacity=".6"/><circle cx="16" cy="5" r="4" fill="#ff8787" opacity=".6"/>`})}</g>
    <path d="M184 142q16-4 20-22" stroke="#10121c" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M184 142q16-4 20-22" stroke="#f0c29a" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M203 126L212 92" stroke="#8a5a33" stroke-width="3.4"/>
    <g><path d="M190 116h50v28h-50Z" fill="#adb5bd" stroke="#10121c" stroke-width="2"/><ellipse cx="215" cy="116" rx="25" ry="6" fill="#e8590c" stroke="#10121c" stroke-width="2"/><circle cx="206" cy="116" r="2.6" fill="#ffd43b"/><circle cx="222" cy="115" r="3" fill="#51cf66"/><path d="M184 124h6M240 124h6" stroke="#10121c" stroke-width="5"/><path d="M194 122v18" stroke="#fff" stroke-width="3" opacity=".6"/></g>${steam(215,106)}
    <rect y="150" width="320" height="70" fill="#7a4a2c"/>${Array.from({length:8},(_,i)=>`<path d="M${i*46} 176L${i*46-20} 220" stroke="#5c3520" stroke-width="2"/>`).join('')}
    <rect x="76" y="146" width="176" height="36" fill="#a8323a" stroke="#10121c" stroke-width="2"/>${[84,118,152,186,220].map(x=>`<rect x="${x}" y="153" width="26" height="24" fill="#8a2430" stroke="#c9a227" stroke-width="1.4"/><circle cx="${x+13}" cy="165" r="5" fill="none" stroke="#c9a227" stroke-width="1.6"/>`).join('')}<rect x="70" y="140" width="188" height="9" rx="2" fill="#c98a4f" stroke="#10121c" stroke-width="2"/>
    ${bowl(94,130,'#e03131',noodle,.9)}${bowl(126,131,'#1c7ed6',rice,.8)}<g><path d="M232 140h22l-3-4h-16Z" fill="#f8f9fa" stroke="#10121c"/><path d="M236 136q7-10 14 0Z" fill="#c0673c" stroke="#10121c"/><path d="M249 131l7-5" stroke="#f8e3b5" stroke-width="3"/></g>${steam(94,122)}
    ${guest(34,176,{s:'#e0a983',hs:'short',h:'#3b2314',c:'#2f6b8a'})}${guest(290,176,{s:'#f7d3b5',hs:'long',h:'#a0522d',c:'#5b8c3a'},1)}
    ${[[46,198],[276,198]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="42" ry="9" fill="#c98a4f" stroke="#10121c" stroke-width="2"/><path d="M${x-6} ${y+8}h12v16h-12Z" fill="#7a4a26" stroke="#10121c"/>${bowl(x+(i?8:-8),y-8,i?'#2f9e44':'#e8a33d',i?curry:noodle,.92)}<path d="M${x+(i?-24:12)} ${y-12}h9v11h-9Z" fill="#a5d8ffcc" stroke="#10121c"/>`).join('')}
    <path d="M0 0H320V20H0Z" fill="#5c2f1a"/>${Array.from({length:10},(_,i)=>`<path d="M${i*32} 18h32v14q-16 14-32 0Z" fill="${i%2?'#fff5e6':'#e03131'}" stroke="#10121c" stroke-width="1.4"/>`).join('')}${lamp(84)}${lamp(242)}
    <rect x="84" y="2" width="152" height="28" rx="5" fill="#7a2e1a" stroke="#ffd43b" stroke-width="2.4"/><text x="160" y="21.5" text-anchor="middle" font-size="15" font-weight="800" fill="#ffe8a3" font-family="Prompt,sans-serif">ร้านอาหารป้าศรี</text></svg>`;
}
function tabFood(c){
  put(`<div class="stCard">${eatery()}<div style="font-size:14px;margin-top:10px">⚡ พลังงาน ${c.en}/${enMax(c)}<div class="stBar en" style="height:14px"><i style="width:${c.en/enMax(c)*100}%"></i></div></div>
    <div class="stGrid">${Object.keys(FOOD).map(k=>{const f=FOOD[k];return `<div class="stWare" style="--rc:#ff922b"><span class="stModel">${foodSvg(k,84)}</span><div class="ds"><b>${f.n}</b>⚡ พลังงาน +${f.en}</div><button class="btn sm" data-eat="${k}" ${c.gold<f.p||c.en>=enMax(c)?'disabled':''}>${c.en>=enMax(c)?'อิ่มแล้ว':`กิน 🪙 ${f.p}`}</button></div>`}).join('')}</div></div>`+raceFood(c));
  on('[data-eat]',b=>eat(c,b.dataset.eat));on('[data-rf]',()=>eatRace(c));
}
/* 🎡 ร้านค้าโชคชะตา (พ่อค้าข้ามมิติ): a travelling merchant. He turns up now and then, stays DG_STAY days with new stock, then is gone for 4–7 days. Shards buy a power wish or relics from other worlds */
const WISH={pw:['🔮 สุ่มพลังพิเศษ',40]},WISH_UP=30,DG_STAY=2,DG_N=5,EXG=200,EXS=5;
const wishP=c=>WISH.pw[1]+WISH_UP*(c.wishN||0);   /* each wish this hero makes costs 30 more than the last */
const wishPw=c=>Object.entries(LISTS).map(([k,L])=>[k,L,L.list.filter(p=>k!=='all'&&p.r<=1&&!c.src.some(s=>baseName(s.name)===p.n))]).filter(x=>x[2].length>=2);
const dgPool=()=>[...ITEMLISTS.relic.list,...ITEMLISTS.fantasy.list].filter(t=>!t.fx.deathNote&&!t.fx.oneShot);
const dgPrice=t=>Math.round(8+65/t.w+((t.fx||{}).all?20:0));
/* the visit going on or coming up; saved at once, so reloading can't change the day or the stock */
function dgVisit(c){
  while(!c.dg||c.dg.at==null||c.day>=c.dg.at+DG_STAY){const at=c.dg&&c.dg.at!=null?c.dg.at+DG_STAY+4+Math.floor(Math.random()*4):c.day+1+Math.floor(Math.random()*2);   /* the first visit comes within 2 days */
    c.dg={at,l:dgPool().sort(()=>Math.random()-.5).slice(0,DG_N).map(t=>t.n)};save()}
  return c.dg}
const dgHere=c=>c.day>=dgVisit(c).at;
/* พ่อค้าข้ามมิติ, the merchant between worlds (a black shadow with violet eyes; he gives no name): a fiercely ambitious, misanthropic, calculating rival. Someone once dragged him out of a parallel world to use him as a pawn and throw him away,
   so he struck first and took the power to cross worlds for himself: nobody will ever drag him anywhere again.
   Why he helps: there is no "you" in any other world (an error of the wheel exists only once), so you are the one key he can't copy — he needs you to reach
   the heart of the Destiny Wheel, and means to take it for himself when you get there */
const DG='🗝️|พ่อค้าข้ามมิติ';
FOLK['พ่อค้าข้ามมิติ']=()=>`<ellipse cy="4" rx="50" ry="52" fill="#7048e8" opacity=".22"><animate attributeName="opacity" values=".12;.3;.12" dur="3s" repeatCount="indefinite"/></ellipse>
  ${[[-40,30],[-30,8],[32,6],[41,28]].map(([x,y],i)=>`<path d="M${x-7} ${y+16}Q${x-12} ${y-4} ${x} ${y-20}Q${x+3} ${y-4} ${x+8} ${y+16}Z" fill="#1a1230" stroke="#4c2f9e" stroke-width="1"><animateTransform attributeName="transform" type="translate" values="0 6;${i%2?3:-3} -7;0 6" dur="${2.2+i*.4}s" repeatCount="indefinite"/></path>`).join('')}
  <path d="M0 -51Q-29 -47 -31 -15Q-32 2 -43 16Q-52 32 -49 52H49Q52 32 43 16Q32 2 31 -15Q29 -47 0 -51Z" fill="#0c0815" stroke="#6741d9" stroke-width="2.2"/>
  <path d="M0 -51Q-29 -47 -31 -15Q-31 -4 -35 5Q-24 -8 -23 -20Q-21 -40 0 -43Z" fill="#251a42"/><path d="M-27 24Q-31 38 -29 52 M-10 26Q-13 40 -11 52 M14 26Q16 40 13 52 M30 24Q34 38 31 52" stroke="#251a42" stroke-width="2.6" fill="none"/>
  <path d="M0 -42Q-21 -39 -21 -14Q-20 9 0 17Q20 9 21 -14Q21 -39 0 -42Z" fill="#020105"/>
  <ellipse cx="-9.5" cy="-13" rx="11" ry="8" fill="#7a1fd0" opacity=".35"/><ellipse cx="9.5" cy="-13" rx="11" ry="8" fill="#7a1fd0" opacity=".35"/>
  <path d="M-18 -18Q-9 -19 -2 -9Q-13 -6 -18 -18Z M18 -18Q9 -19 2 -9Q13 -6 18 -18Z" fill="#a832ff"><animate attributeName="fill" values="#a832ff;#c26bff;#a832ff" dur="2.4s" repeatCount="indefinite"/></path><circle cx="-9" cy="-12.6" r="1.7" fill="#ecc9ff"/><circle cx="9" cy="-12.6" r="1.7" fill="#ecc9ff"/>
  <path d="M-34 18Q0 34 34 18" stroke="#c9a227" stroke-width="3" fill="none"/><path d="M0 22l7 8-7 11-7-11Z" fill="#b14fff" stroke="#ffd43b" stroke-width="1.8"/>`;
const DG_LORE=[[DG,'หึ... เจ้าน่ะเหรอ "ความผิดพลาด" ที่ทุกจักรวาลแห่กันมาลบทิ้ง ตัวเล็กกว่าที่ข้าคิดไว้เยอะ'],[DG,'ชื่อเดิมข้าทิ้งไปพร้อมกับร่างแล้ว เหลือแต่เงาที่ใครๆ เรียกว่า "พ่อค้าข้ามมิติ" พ่อค้าที่ไม่มีโลกไหนเป็นบ้าน... กุญแจที่ไขได้ทุกมิติดอกนี้ไม่ใช่ของข้ามาแต่แรก'],
  [DG,'เจ้าของเดิมเคยใช้มันลากข้ามาจากโลกคู่ขนาน ใช้ข้าเป็นแค่หมากตัวหนึ่ง แล้วตั้งใจจะทิ้งข้าเหมือนขยะเมื่อหมดประโยชน์'],
  [DG,'ข้าเลยลงมือก่อน แล้วเอากุญแจของมันมา... จะได้ไม่มีใครหน้าไหนลากข้าไปไหนได้อีก ต่อไปข้าจะเป็นคนลากพวกมันเอง'],
  [DG,'ตั้งแต่นั้น ข้าไขประตูไปโลกไหนก็ได้ หยิบของจากจักรวาลไหนก็ได้ ของที่เจ้าเห็นในร้านนี่ ล้วนขโมยมาจากโลกอื่นทั้งนั้น'],
  [DG,'แต่มีอย่างเดียวที่ข้าหาไม่เจอในโลกคู่ขนานไหนเลย... ตัวเจ้า ไม่มี "เจ้า" คนที่สองอยู่ที่ไหนทั้งนั้น เจ้าคือกุญแจที่ก๊อปไม่ได้'],
  [DG,'อย่าเข้าใจผิด ข้าไม่ได้ช่วยเพราะสงสาร มนุษย์ทุกจักรวาลมันโง่ โลภ และอ่อนแอ ข้ารังเกียจพวกมันทุกคน รวมถึงเจ้าด้วย'],
  [DG,'ข้าแค่ต้องการให้เจ้ารอดไปจนถึงใจกลางวงล้อ... ส่วนเหตุผลน่ะ ไว้ถึงวันนั้นเจ้าก็รู้เอง'],[DG,'ทีนี้ จ่ายมา แล้วเอาของไป ข้าไม่ชอบคุยเล่น']];
/* his stall between two worlds: the open door behind him, the key of a thousand doors, and shelves of other people's things */
const dgArt=()=>`<svg class="stFront" viewBox="0 0 320 200" role="img" aria-label="พ่อค้าข้ามมิติ เงาดำตาสีม่วง ยืนอยู่หลังแผงร้านค้าโชคชะตา"><rect width="320" height="200" fill="#0b0718"/><ellipse cx="60" cy="40" rx="90" ry="40" fill="#2a1650" opacity=".5"/><ellipse cx="270" cy="70" rx="80" ry="50" fill="#3b1a5e" opacity=".45"/>${[[20,30],[60,14],[270,22],[300,60],[24,84],[240,12],[96,30],[222,46],[44,52],[284,96],[8,112],[312,16]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?1.4:2.2}" fill="${i%2?'#d0bfff':'#fff3bf'}"><animate attributeName="opacity" values=".2;1;.2" dur="${1.6+i*.2}s" repeatCount="indefinite"/></circle>`).join('')}
  <ellipse cx="160" cy="88" rx="70" ry="86" fill="#24104f"/><ellipse cx="160" cy="88" rx="58" ry="74" fill="#4527a0"/><ellipse cx="160" cy="88" rx="44" ry="60" fill="#7e57ff"/><ellipse cx="160" cy="88" rx="30" ry="46" fill="#c4b0ff"/>${[[62,79,14],[50,66,-10]].map(([a,b,d],i)=>`<ellipse cx="160" cy="88" rx="${a}" ry="${b}" fill="none" stroke="#e5dbff" stroke-width="${3-i}" stroke-dasharray="${i?'4 16':'14 10'}"><animateTransform attributeName="transform" type="rotate" values="${d<0?'360 160 88;0 160 88':'0 160 88;360 160 88'}" dur="${Math.abs(d)}s" repeatCount="indefinite"/></ellipse>`).join('')}
  <path d="M0 0H70L62 150H0Z M320 0H250L258 150H320Z" fill="#120b24"/><path d="M70 0L62 150 M250 0L258 150" stroke="#4c2f9e" stroke-width="3"/>
  ${[[34,44],[286,44],[34,92],[286,92]].map(([x,y],i)=>`<rect x="${x-28}" y="${y+16}" width="56" height="5" fill="#3a2358" stroke="#0b0718"/>`+[
    `<path d="M${x-20} ${y+16}l4-24 4 24Z" fill="#dee2e6" stroke="#10121c"/><path d="M${x-25} ${y+8}h18" stroke="#c9a227" stroke-width="3"/><path d="M${x+2} ${y+16}q-4-20 9-22q13 2 9 22Z" fill="#ffc72e" stroke="#10121c"/><circle cx="${x+11}" cy="${y+2}" r="3" fill="#b14fff"/>`,
    `<path d="M${x-22} ${y+16}v-12l5-7h6l5 7v12Z" fill="#38d9a9" stroke="#10121c"/><path d="M${x-2} ${y+16}v-9l4-6h5l4 6v9Z" fill="#ff6bd6" stroke="#10121c"/><circle cx="${x+19}" cy="${y+8}" r="8" fill="#74c0fc" stroke="#10121c"/><circle cx="${x+16}" cy="${y+5}" r="2" fill="#fff"/>`,
    `<path d="M${x-24} ${y+4}h20v12h-20Z" fill="#8a2a3a" stroke="#10121c"/><path d="M${x-24} ${y}h17v5h-17Z" fill="#2f6b8a" stroke="#10121c"/><path d="M${x+4} ${y+16}l-3-13 9-8 9 8-3 13Z" fill="#e9ecef" stroke="#10121c"/><circle cx="${x+7}" cy="${y+6}" r="2.2"/><circle cx="${x+13}" cy="${y+6}" r="2.2"/>`,
    `<path d="M${x-22} ${y-6}h14l-5 11 5 11h-14l5-11Z" fill="#d0ebff" stroke="#c9a227" stroke-width="2"/><path d="M${x+2} ${y+16}q-3-16 8-16t8 16Z" fill="#5f3dc4" stroke="#10121c"/><path d="M${x+10} ${y}v-7" stroke="#ffd43b" stroke-width="3"/>`][i]).join('')}
  <g transform="translate(160 96) scale(1.16)">${FOLK['พ่อค้าข้ามมิติ']()}</g>
  ${[[84,22],[236,22]].map(([x,y],i)=>`<path d="M${x} 0V${y}" stroke="#4c2f9e" stroke-width="2"/><circle cx="${x}" cy="${y+10}" r="18" fill="#b14fff" opacity=".18"/><path d="M${x-7} ${y}h14l3 16h-20Z" fill="#c266ff" stroke="#10121c" stroke-width="1.6"><animate attributeName="fill" values="#c266ff;#8f3fe0;#c266ff" dur="${1.8+i*.5}s" repeatCount="indefinite"/></path>`).join('')}
  <rect y="150" width="320" height="50" fill="#1c1133"/><rect y="146" width="320" height="10" fill="#3a2358" stroke="#0b0718"/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${i*40} 156h40v8q-20 16 -40 0Z" fill="${i%2?'#6741d9':'#150d28'}" stroke="#0b0718"/><circle cx="${i*40+20}" cy="184" r="3" fill="#c9a227"/>`).join('')}
  ${[-1,1].map(s=>`<path d="M${160+s*62} 152q${s*-2}-14 ${s*-16}-13q${s*-12} 1 ${s*-13} 13Z" fill="#0c0815" stroke="#6741d9" stroke-width="1.6"/><path d="M${160+s*55} 152v-7M${160+s*48} 152v-8M${160+s*41} 152v-7" stroke="#6741d9" stroke-width="1.4"/>`).join('')}
  <ellipse cx="66" cy="146" rx="16" ry="4" fill="#0b0718"/><circle cx="66" cy="132" r="14" fill="#9775fa" stroke="#e5dbff" stroke-width="1.6"/><path d="M58 128q6-8 12-2q-2 8-8 6" stroke="#fff" stroke-width="2" fill="none"/><path d="M54 146h24l-4-5H58Z" fill="#c9a227" stroke="#10121c"/>
  <g transform="translate(236 128)"><circle r="10" fill="none" stroke="#ffd43b" stroke-width="5"/><path d="M10 0H40M32 0v9M39 0v7" stroke="#ffd43b" stroke-width="5"/><animateTransform attributeName="transform" type="translate" values="236 128;236 122;236 128" dur="2.2s" repeatCount="indefinite"/></g></svg>`;
const DG_SAY=['มาอีกแล้วเหรอ รีบเลือกแล้วไปซะ','ของทุกชิ้นที่นี่มาจากโลกที่เจ้าไม่มีวันได้ไป ราคาจึงไม่ใช่เรื่องที่ต่อรองได้','ผู้ตามล่าพวกนั้นเหรอ... ปล่อยให้พวกมันไล่ล่าไปเถอะ ยิ่งเจ้าแกร่ง ยิ่งดีกับข้า',
  'อย่าตายง่ายๆ ล่ะ ข้าลงทุนกับเจ้าไปเยอะแล้ว','ข้าเห็นจุดจบของเจ้ามาแล้วนับพันโลก... ในโลกนี้ อย่าทำให้ข้าผิดหวัง','ข้าไม่ไว้ใจใคร และเจ้าก็ไม่ควรไว้ใจข้าเหมือนกัน'];
const DG_BUY=['ใช้มันให้คุ้ม อย่าทำให้ข้าเสียของ','ต้นฉบับของมันในอีกโลกหนึ่งตอนนี้คงหายไปแล้ว','อย่าถามว่าข้าเอามาจากใคร','หึ ตัดสินใจเร็วดี'];
function tabLuck(c){
  if(!dgHere(c)) return put('<div class="stCard" style="text-align:center"><h3>🎡 ร้านค้าโชคชะตา</h3><p>ร้านปิดอยู่</p><p class="muted">พ่อค้าข้ามมิติออกไปโลกคู่ขนานอื่น ไม่มีใครรู้ว่าเขาจะกลับมาวันไหน</p></div>');
  if(!c.dgMet){c.dgMet=1;save();talk(DG_LORE)}
  const st=dgVisit(c),L=st.l.map(n=>dgPool().find(t=>t.n===n)).filter(Boolean),left=st.at+DG_STAY-c.day,own=t=>c.src.some(s=>s.name===t.n);
  put(`<div class="stCard" style="text-align:center">${dgArt()}<h3>🎡 ร้านค้าโชคชะตา</h3><p class="syn">⏳ ${left>1?`พ่อค้าข้ามมิติอยู่อีก ${left} วัน`:'วันนี้วันสุดท้าย พรุ่งนี้พ่อค้าข้ามมิติจะไปแล้ว'}</p><p class="muted">“${esc(pickOf(DG_SAY))}”</p><button class="btn ghost sm" id="dgLore">📜 ฟังเรื่องของพ่อค้าข้ามมิติ</button><p>คุณมี ${shards(D.shard)}</p>
    <div class="stRowB" style="justify-content:center">${Object.entries(WISH).map(([k,[n]])=>{const p=wishP(c);return `<button class="btn gold" data-wish="${k}" ${D.shard<p?'disabled':''}>${n} ${shards(p)}</button>`}).join('')}</div>
    <div class="stRowB" style="justify-content:center;margin-top:6px"><button class="btn" data-scroll ${D.shard<SCROLL_P?'disabled':''}>📜 คัมภีร์เผ่า ${shards(SCROLL_P)}</button><button class="btn sm sell" id="dgEx" ${c.gold<EXG?'disabled':''}>แลก 🪙 ${EXG} เป็น ${shardI(15)} ${EXS}</button></div></div>
    <div class="stCard"><h3>🗝️ ของหายากจากโลกอื่น</h3>${L.map((t,i)=>`<div class="stQ"><div style="display:flex;gap:10px;align-items:center">${relSvg(t.n,64)}<div style="flex:1;min-width:0"><h4>${esc(t.n)}</h4><p class="muted" style="margin:4px 0">${t.d}</p></div></div><div class="row"><span>${shards(dgPrice(t))}</span><button class="btn sm" data-dg="${i}" ${own(t)||D.shard<dgPrice(t)?'disabled':''}>${own(t)?'มีแล้ว':D.shard<dgPrice(t)?'เศษมิติไม่พอ':'ซื้อ'}</button></div></div>`).join('')}</div>`);
  on('[data-wish]',b=>wish(c,b.dataset.wish));$('#dgLore').onclick=()=>talk(DG_LORE);$('#dgEx').onclick=()=>{if(c.gold<EXG) return;c.gold-=EXG;D.shard+=EXS;save();clip('coin');hub()};
  on('[data-scroll]',()=>{if(D.shard<SCROLL_P) return;D.shard-=SCROLL_P;c.scroll=(c.scroll||0)+1;save();rankSFX('A');toast('📜 ได้คัมภีร์เผ่า! ไปเปิดอ่านที่หน้าฝึกฝน',3000);hub()});
  on('[data-dg]',b=>{const t=L[+b.dataset.dg],p=dgPrice(t);if(own(t)||D.shard<p) return;D.shard-=p;c.src.push({kind:'item',name:t.n,fx:t.fx});(c.disp.it=c.disp.it||[]).push(`${t.e} ${t.n}`);save();rankSFX('S');toast(`${relSvg(t.n,56)} ได้ <b>${esc(t.n)}</b><br><span class="muted">พ่อค้าข้ามมิติ: “${esc(pickOf(DG_BUY))}”</span>`,3500);hub()});
}
async function wish(c,k){
  const p=wishP(c),P=wishPw(c);if(D.shard<p||busy) return;if(!P.length) return toast('ไม่เหลืออะไรให้สุ่มแล้ว',2000);
  busy=true;D.shard-=p;save();const r0=rec;rec=null;let got;
  try{
    const x=await wheel({cat:'ร้านค้าโชคชะตา — พลัง',emoji:'🔮',items:P.flatMap(([key,L,ps],i)=>{const t=ps.reduce((a,q)=>a+q.w,0);return ps.map((q,j)=>({label:`${RAR[q.r].e} ${q.n}`,w:q.w/t,data:q,color:q.r?RCOL[q.r]:hsl(L.hue,30,30+(j%2)*9),desc:powerDesc(q)}))})});
    got=x.data;c.wishN=(c.wishN||0)+1;c.src.push({kind:'power',name:got.n,fx:got.fx});(c.disp.pw=c.disp.pw||[]).push(`${RAR[got.r].e} ${got.n}`);
  }finally{rec=r0;busy=false;save()}
  view('Story Mode','📖');hub('luck');rankSFX('S');toast(`🎡 พ่อค้าข้ามมิติหมุนให้แล้ว: ได้ <b>${esc(got.n)}</b>`,4000);
}

window.startStory=()=>{if(!replay) home()};
})();
