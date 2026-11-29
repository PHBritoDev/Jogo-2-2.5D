/** Painel ADM da Mod 350: apenas para ?adm=1. Não é sistema de autenticação.
 * UI responsiva, isolada do HUD, e um único painel também no laboratório de dimensões. */
export function createAdmPanel({onTeleport,onDimension,onUltimate,onPhase,onKill,onPause,getState,onTech,onSound378}){
 if(document.getElementById('adm-panel'))return null;
 const style=document.createElement('style');style.id='adm-panel-styles';style.textContent=`
 #adm-panel{position:fixed;right:max(8px,env(safe-area-inset-right));top:calc(env(safe-area-inset-top) + 105px);z-index:82;display:flex;flex-direction:column;align-items:flex-end;gap:6px;width:min(420px,calc(100vw - 16px));max-width:calc(100vw - 16px);font:500 12px/1.4 system-ui,sans-serif;pointer-events:none}
 body.usura-cine #adm-panel{visibility:hidden}
 #adm-panel *{box-sizing:border-box}
 #adm-panel button{font:inherit;color:inherit;touch-action:manipulation;cursor:pointer;-webkit-tap-highlight-color:transparent}
 #adm-panel button:focus-visible{outline:2px solid #ffd08d;outline-offset:2px}
 #adm-toggle{pointer-events:auto;min-height:39px;padding:7px 12px;border:1px solid #dab16e;border-radius:12px;background:linear-gradient(145deg,#342116,#140f16);color:#ffe5ad!important;font-weight:800!important;box-shadow:0 4px 20px #0009}
 #adm-content{box-sizing:border-box;pointer-events:auto;display:flex;flex-direction:column;width:min(350px,calc(100vw - 20px));max-height:min(70dvh,520px);overflow:hidden;border:1px solid #a97b52;border-radius:14px;background:linear-gradient(160deg,#20151e,#100f18 70%);box-shadow:0 14px 48px #000b;color:#f7eaf2}
 #adm-content[hidden]{display:none!important}
 .adm-heading{display:flex;align-items:center;justify-content:space-between;padding:12px 14px 8px;gap:10px}
 .adm-heading strong{font-size:15px;color:#ffda99;letter-spacing:.02em}
 .adm-heading small{display:block;font-size:10px;color:#d5bbab;font-weight:500}
 .adm-close{border:1px solid #66515b;border-radius:8px;background:#2a202c;min-width:44px;min-height:44px}
 .adm-groups{display:grid;grid-template-columns:1fr;gap:8px}
 .adm-group{border:1px solid #4d3a47;border-radius:11px;background:#1e1720;overflow:hidden}
 .adm-group-head{display:grid;grid-template-columns:18px 1fr;align-items:center;gap:2px 6px;width:100%;min-height:44px;padding:8px 10px;border:0;background:#2b2230;text-align:left}
 .adm-group-head i{font-style:normal;color:#e9ba7b;grid-row:span 2}
 .adm-group-head span{font-weight:800;color:#ffda99;font-size:13px}
 .adm-group-head small{font-size:10px;color:#cdb3a4}
 .adm-group-head[aria-expanded="true"]{background:#3a2a34}
 .adm-page{padding:8px}
 .adm-action.danger{border-color:#b8574d}
 @media(min-width:1100px) and (min-height:600px){#adm-content{width:min(760px,calc(100vw - 40px))}.adm-groups{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}}
 .adm-scroll{padding:4px 12px 12px;overflow-y:auto;overscroll-behavior:contain;min-height:0}
 .adm-page[hidden]{display:none!important}
 .adm-caption{font-size:11px;font-weight:650;color:#e9ba7b;margin:4px 0 9px}
 .adm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 .adm-action{padding:10px 9px;min-height:45px;border:1px solid #795d64;border-radius:10px;background:#342431;text-align:left;font-weight:700!important;line-height:1.25!important;overflow-wrap:anywhere}
 .adm-action:active{background:#67404a}
 .adm-action.primary{background:linear-gradient(135deg,#8b3d36,#613044);border-color:#e09b78;color:white}
 .adm-action.wide{grid-column:1/-1}
 .adm-status{border-top:1px solid #493541;padding:9px 12px 11px;color:#f0d3bd;min-height:36px;font-size:11px;line-height:1.4}
 #adm-panel [data-adm-hidden="true"]{display:none}
 @media(max-width:680px){#adm-panel{top:calc(env(safe-area-inset-top) + 60px);left:7px;right:7px;width:auto;max-width:none;align-items:stretch}#adm-toggle{align-self:flex-end;min-width:104px;min-height:44px}#adm-content{width:100%;max-height:min(66dvh,560px);border-radius:16px}.adm-heading{padding:10px 12px 7px}.adm-tabs{padding:5px 10px 8px;gap:6px}.adm-tab{min-height:43px;padding:6px 3px;font-size:11px}.adm-scroll{padding:4px 10px 10px}.adm-grid{gap:7px}.adm-action{min-height:48px;padding:10px}.adm-status{padding-bottom:calc(10px + env(safe-area-inset-bottom))}}
 @media(max-height:510px){#adm-panel{top:calc(env(safe-area-inset-top) + 64px);left:7px;right:7px;width:auto;align-items:stretch}#adm-toggle{align-self:flex-end}#adm-content{width:100%;max-height:calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 144px)}.adm-scroll{padding-bottom:8px}}
 @media(max-width:355px){.adm-grid{grid-template-columns:1fr}.adm-action.wide{grid-column:auto}.adm-heading strong{font-size:13px}}
 `;document.head.append(style);
 const panel=document.createElement('div');panel.id='adm-panel';panel.setAttribute('aria-label','Ferramentas ADM de teste');
 const toggle=document.createElement('button');toggle.id='adm-toggle';toggle.type='button';toggle.textContent='⚙ ADM';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','adm-content');
 const box=document.createElement('section');box.id='adm-content';box.hidden=true;box.setAttribute('aria-label','Painel de testes');
 const header=document.createElement('div');header.className='adm-heading';header.innerHTML='<div><strong>⚔ Painel ADM</strong><small>Ferramentas de teste · celular e PC</small></div>';
 const close=document.createElement('button');close.className='adm-close';close.type='button';close.textContent='✕';close.setAttribute('aria-label','Fechar painel');header.append(close);
 // MOD 377: grupos por DOMÍNIO, recolhíveis (cabeçalho com aria-expanded), uma coluna no celular e colunas no PC.
 const groups=document.createElement('div');groups.className='adm-groups';
 const scroll=document.createElement('div');scroll.className='adm-scroll';scroll.append(groups);
 const status=document.createElement('div');status.className='adm-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.textContent='Escolha uma ferramenta. Os testes de dimensão não alteram o progresso salvo.';
 const defs=[['ganancia','⚔ Ganância e fases','Ultimate, fases e ataques — combate real'],['combate','🛡 Combate','Inimigos próximos (ações protegidas)'],['cinematicas','🎬 Cinemáticas','Abertura, execução e rito do olho'],['ondas','👥 NPCs e ondas','Batalha em ondas do Campo da Última Guerra'],['diagnostico','📊 Diagnóstico','Carregamento e travadas (p50/p95/p99)'],['som','🔊 Som · Mod 378','Protótipos sonoros em teste (reversível)'],['dimensoes','🌀 Dimensões','Testes isolados · não salvam o progresso'],['viagem','🧭 Viagem','Teleportes seguros fora de combate']];
 const pages=new Map(),heads=new Map();let pauseButton=null;let STORE={};try{STORE=JSON.parse(localStorage.getItem('adm-groups')||'{}');}catch(_){}
 const message=text=>{status.textContent=String(text||'Ação enviada ao jogo.');};
 function open(yes){box.hidden=!yes;toggle.setAttribute('aria-expanded',String(yes));toggle.textContent=yes?'⚙ ADM ▴':'⚙ ADM';if(yes)refresh();}
 function fold(id,yes){const g=pages.get(id),h=heads.get(id);if(!g)return;g.hidden=!yes;h.setAttribute('aria-expanded',String(yes));h.querySelector('i').textContent=yes?'▾':'▸';STORE[id]=yes;try{localStorage.setItem('adm-groups',JSON.stringify(STORE));}catch(_){}}
 function select(id){fold(id,true);heads.get(id)?.scrollIntoView?.({block:'nearest'});refresh();}
 function action(page,title,callback,{primary=false,wide=false,confirm=false}={}){
  const b=document.createElement('button');b.className='adm-action'+(primary?' primary':'')+(wide?' wide':'')+(confirm?' danger':'');b.type='button';b.textContent=title;let armed=0;
  b.addEventListener('click',e=>{e.stopPropagation();if(confirm&&performance.now()-armed>2500){armed=performance.now();message('⚠ Toque de novo em “'+title+'” para confirmar.');return;}armed=0;
   try{const result=callback();message(typeof result==='string'?result:result===false?'Ação indisponível neste momento.':'Ação executada.');refresh();}catch(err){message('Erro ao executar ação: '+err.message);}});
  pages.get(page).querySelector('.adm-grid').append(b);return b;
 }
 for(const [id,label,caption] of defs){
  const sec=document.createElement('section');sec.className='adm-group';
  const h=document.createElement('button');h.type='button';h.className='adm-group-head';h.innerHTML='<i>▾</i><span></span><small></small>';h.querySelector('span').textContent=label;h.querySelector('small').textContent=caption;h.setAttribute('aria-controls','adm-g-'+id);
  const page=document.createElement('div');page.className='adm-page';page.id='adm-g-'+id;const grid=document.createElement('div');grid.className='adm-grid';page.append(grid);
  h.addEventListener('click',e=>{e.stopPropagation();fold(id,page.hidden);});sec.append(h,page);groups.append(sec);pages.set(id,page);heads.set(id,h);
 }
 const ultimateButton=action('ganancia','💥 ULTIMATE · CHEFES PRÓXIMOS',onUltimate,{primary:true,wide:true});
 action('ganancia','⏭ Próxima fase da Ganância',onPhase);
 action('ganancia','☄ Mergulho Balístico',()=>onTech?onTech('ruptura'):false);
 action('ganancia','☀ Quatro sóis (apoio)',()=>onTech?onTech('sois'):false);
 action('ganancia','🎮 Abrir teste da Ganância',()=>onDimension('greed'));
 pauseButton=action('combate','⏸ PAUSAR INIMIGOS',()=>onPause?.(),{wide:true});
 action('combate','☠ Eliminar inimigos próximos',onKill,{wide:true,confirm:true});
 action('cinematicas','▶ Abertura (marcha + batalha)',()=>{location.href='tools/visual-lab/loading-cinematic-qa.html';return 'Abrindo a abertura.';});
 action('cinematicas','↺ Rever abertura após Deus',()=>{try{localStorage.removeItem('seven-sins-3d-abertura-vista');}catch(_){}return 'A abertura volta a tocar depois do próximo diálogo com Deus.';});
 action('cinematicas','👁 Rito do Olho (fase III)',()=>{location.href='tools/visual-lab/ganancia-olho-rito-qa.html?play=1';return 'Abrindo o Rito do Olho.';},{wide:true});
 action('ondas','⚔ Batalha em ondas (do início)',()=>{location.href='tools/visual-lab/loading-cinematic-qa.html?b=0';return 'Abrindo o Campo da Última Guerra.';},{wide:true});
 action('diagnostico','📊 Relatório de carregamento',()=>{const r=window.__sinsPerf?.report?.();if(!r)return 'Sem medição nesta sessão (abra pelo jogo, sem automação).';const a=r.pre90,b=r.post90;return `< 90 %: p50 ${a.p50} · p95 ${a.p95} · p99 ${a.p99} ms (${a.over50} > 50 ms) | ≥ 90 %: p50 ${b.p50} · p95 ${b.p95} · p99 ${b.p99} ms (${b.over50} > 50 ms, maior tarefa ${b.longestTask} ms)${r.heapMB?' · heap '+r.heapMB+' MB':''}`;},{wide:true});
 const soundButton=onSound378?action('som','🔊 Sons Mod 378 (protótipo)',()=>onSound378(),{wide:true}):null; // Mod 378: liga/desliga os protótipos; desligado = sons atuais
 action('dimensoes','I · VHAZRAEL',()=>onDimension('bishop1'));
 action('dimensoes','II · VORGAZHEK',()=>onDimension('bishop2'));
 action('dimensoes',"III · ZAR’KHAEL",()=>onDimension('bishop3'));
 action('dimensoes','IV · VÉRAXION',()=>onDimension('bishop4'));
 action('dimensoes','V · GANÂNCIA',()=>onDimension('greed'),{primary:true,wide:true});
 action('viagem','🏘 Cidade 1 · Eldória',()=>onTeleport('eldoria'),{confirm:true});
 action('viagem','🌄 Vale do Entardecer',()=>onTeleport('vale'),{confirm:true});
 action('viagem','🌋 Cidade 2 · Cinzária',()=>onTeleport('cinzaria'),{confirm:true});
 action('viagem','🌿 Começar jornada',()=>{location.href='mundo-3d-prototype.html?adm=1&debug3d=1&jornadaInicio=1';return 'Abrindo jornada.'});
 action('viagem','↩ Laboratório de inimigos',()=>{location.href='laboratorio-inimigos.html';return 'Abrindo laboratório.'},{wide:true});
 const small=()=>globalThis.innerWidth<700;for(const [id] of defs)fold(id,id in STORE?!!STORE[id]:(id==='ganancia'||(!small()&&id!=='diagnostico')));
 function refresh(){const s=getState?.()||{};ultimateButton.title='Ativa a Ultimate original de cada chefe ativo a até 20 metros. Chefes fora do alcance são ignorados.';ultimateButton.disabled=!!s.ultimateBusy;if(pauseButton){pauseButton.textContent=s.paused?'▶ RETOMAR INIMIGOS':'⏸ PAUSAR INIMIGOS';pauseButton.setAttribute('aria-pressed',String(!!s.paused));pauseButton.title=s.paused?'Retomar movimento dos inimigos e chefes':'Congelar inimigos e chefes do encontro';}if(soundButton){soundButton.textContent=s.som378?'🔊 Sons Mod 378: LIGADOS':'🔈 Sons Mod 378: DESLIGADOS';soundButton.setAttribute('aria-pressed',String(!!s.som378));}}
 toggle.addEventListener('click',e=>{e.stopPropagation();open(box.hidden);});close.addEventListener('click',()=>open(false));
 panel.append(toggle,box);box.append(header,scroll,status);document.body.append(panel);
 panel.addEventListener('pointerdown',e=>e.stopPropagation());
 panel.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)open(false);});
 return {message,refresh,open,select,destroy(){panel.remove();style.remove();}};
}
