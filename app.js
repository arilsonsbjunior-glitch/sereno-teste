'use strict';
/* ===== Inicialização, login, navegação e sala de vídeo ===== */
const ICON = {
  painel: '<path d="M4 13h6V4H4zm10 7h6V11h-6zM4 20h6v-4H4zm10-11h6V4h-6z"/>',
  agenda: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4"/>',
  pacientes: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6m1-12a3 3 0 0 1 0 6m3 6c0-3-1-5-3-5.5"/>',
  financeiro: '<path d="M12 3v18m4-14h-6a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6H7"/>',
  ajustes: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/>',
  inicio: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  sessoes: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4M9 15l2 2 4-4"/>',
  pagamentos: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
  humor: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  formularios: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  documentos: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'
};
const NAV = {
  psicologo: [['painel', 'Painel'], ['agenda', 'Agenda'], ['pacientes', 'Pacientes'], ['financeiro', 'Financeiro'], ['ajustes', 'Ajustes']],
  secretaria: [['painel', 'Painel'], ['agenda', 'Agenda'], ['pacientes', 'Pacientes'], ['financeiro', 'Financeiro'], ['ajustes', 'Conta']],
  paciente: [['inicio', 'Início'], ['sessoes', 'Sessões'], ['pagamentos', 'Pagamentos', 'Pagar'], ['humor', 'Humor'], ['formularios', 'Formulários', 'Fichas'], ['documentos', 'Documentos', 'Docs']]
};
const ALLOW = {
  psicologo: ['painel', 'agenda', 'pacientes', 'paciente', 'financeiro', 'ajustes', 'sala'],
  secretaria: ['painel', 'agenda', 'pacientes', 'paciente', 'financeiro', 'ajustes'],
  paciente: ['inicio', 'sessoes', 'pagamentos', 'humor', 'formularios', 'documentos', 'sala']
};

/* ---------- login ---------- */
function showLogin(msg) {
  ME = null;
  $('#root').innerHTML = `<div class="login"><div class="card glass">
   <div class="mut" style="font-weight:700;color:var(--ac2)">${esc(INFO.app_nome || 'Consultório')}</div>
   <h1>Entrar</h1><p class="mut" style="margin:0 0 18px">Digite seu e-mail. Enviaremos um link de acesso — sem senha.</p>
   ${msg ? `<div class="banner warn" style="margin-bottom:14px">${esc(msg)}</div>` : ''}
   <form data-f="login" class="list"><label>E-mail<input type="email" name="email" autocomplete="email" required></label><button class="pri">Receber link de acesso</button></form>
   <p class="sm mut" style="margin:18px 0 0">Pacientes: use o e-mail cadastrado pela sua psicóloga. <a href="privacidade.html">Privacidade</a></p></div></div>`;
}
FORM.login = async (d, f) => {
  const email = d.email.trim().toLowerCase();
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: appBase(), shouldCreateUser: true } });
  if (error) throw new Error(traduz(error.message));
  f.outerHTML = `<div class="banner">Enviamos um link para <b>${esc(email)}</b>. Abra o e-mail neste aparelho e toque em “Entrar”. O link vale por pouco tempo.</div>`;
};
ACT.logout = async () => { await sb.auth.signOut(); location.hash = ''; showLogin(); };

/* ---------- casca e rotas ---------- */
function shell() {
  const nav = NAV[ME.role];
  const papel = { psicologo: INFO.crp || 'Psicóloga', secretaria: 'Secretária', paciente: 'Paciente' }[ME.role];
  const nm = INFO.app_nome || 'Consultório';
  $('#root').innerHTML = `<div class="app"><aside class="rail"><div class="rtop"><div class="brand"><span class="lf">${esc(nm)}</span><span class="bmini" aria-hidden="true">${esc(nm[0] || 'S')}</span><small>${ME.role === 'paciente' ? 'Portal do paciente' : 'Gestão clínica'}</small></div><button class="railtg" data-a="railToggle" aria-label="Recolher ou abrir o menu"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button></div>
  <nav class="nav" aria-label="Principal">${nav.map(([k, l, s]) => `<a href="#${k}" data-k="${k}" aria-label="${l}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg><span class="lf">${l}</span><span class="ls">${s || l}</span></a>`).join('')}</nav>
  <button class="instalar" data-a="install" hidden><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14"/></svg><span class="lf">Instalar o app</span></button>
  <div class="who"><span class="av wav" aria-hidden="true">${esc(ini(ME.role === 'psicologo' ? (INFO.nome || ME.email) : (ME.nome || ME.email)))}</span><div class="wtx"><b>${esc(ME.role === 'psicologo' ? (INFO.nome || ME.email) : (ME.nome || ME.email))}</b><span class="mut">${esc(papel)}</span><br><button class="sm" style="margin-top:10px" data-a="logout">Sair</button></div></div></aside>
  <main class="main" id="main"></main></div>`;
  document.title = INFO.app_nome || 'Consultório';
  syncInstall();
}
/* ---------- app instalável ---------- */
let INSTALL = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function installBanner() {
  let off = false; try { off = localStorage.getItem('install-off') === '1'; } catch (_) { /* */ }
  if (off || standalone() || !(INSTALL || isIOS()) || innerWidth > 760) return '';
  return `<div class="banner row between" id="instBan" style="flex-wrap:nowrap"><span>Instale o app no seu celular para abrir com um toque.</span><span class="row" style="flex-wrap:nowrap"><button class="sm pri" data-a="install">Instalar</button><button class="sm" data-a="installOff" aria-label="Dispensar">✕</button></span></div>`;
}
ACT.installOff = () => { try { localStorage.setItem('install-off', '1'); } catch (_) { /* */ } const b = $('#instBan'); if (b) b.remove(); };
function syncInstall() { const b = $('.instalar'); if (b) b.hidden = standalone() || !(INSTALL || isIOS()); }
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); INSTALL = e; syncInstall(); if (innerWidth <= 760 && $('#main') && !$('#instBan')) $('#main').insertAdjacentHTML('afterbegin', installBanner()); });
window.addEventListener('appinstalled', () => { INSTALL = null; syncInstall(); toast('App instalado'); });
ACT.install = async () => {
  if (INSTALL) { INSTALL.prompt(); try { await INSTALL.userChoice; } catch (_) { /* */ } INSTALL = null; syncInstall(); return; }
  openModal(`<h2>Instalar no iPhone</h2><ol style="padding-left:20px;line-height:1.8;margin:0"><li>Abra este endereço no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> (o quadrado com a seta para cima).</li><li>Escolha <b>Adicionar à Tela de Início</b> e toque em <b>Adicionar</b>.</li></ol><p class="mut">O ícone aparece junto com seus outros apps e abre em tela cheia.</p><div class="row end"><button class="pri" data-a="close">Entendi</button></div>`);
};
if ('serviceWorker' in navigator && location.protocol === 'https:') { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (_) { /* moldura sem suporte */ } }
try { if (localStorage.getItem('rail-min') === '1') document.documentElement.classList.add('rail-min'); } catch (_) { /* sem armazenamento */ }
ACT.railToggle = () => { const on = document.documentElement.classList.toggle('rail-min'); try { localStorage.setItem('rail-min', on ? '1' : '0'); } catch (_) { /* sem armazenamento */ } };
function route() {
  let h = decodeURIComponent(location.hash.slice(1));
  if (/access_token|error=|type=/.test(h)) h = '';
  h = h.split('?')[0].split('&')[0];
  return h || (isStaff() ? 'painel' : 'inicio');
}
let renderN = 0;
async function render() {
  if (!ME || !$('#main')) return;
  const n = ++renderN;
  const r = route(), i = r.indexOf('-'), name = i > 0 ? r.slice(0, i) : r, arg = i > 0 ? r.slice(i + 1) : '';
  const view = ALLOW[ME.role].includes(name) && VIEWS[name] ? name : (isStaff() ? 'painel' : 'inicio');
  const navBase = view === 'paciente' ? 'pacientes' : view === 'sala' ? (isStaff() ? 'agenda' : 'sessoes') : view;
  $$('.nav a').forEach(a => a.classList.toggle('on', a.dataset.k === navBase));
  if (/status=approved|collection_status=approved/.test(location.hash)) toast('Pagamento recebido! A confirmação aparece em instantes.');
  AFTER = [];
  try {
    const html = await VIEWS[view](arg);
    if (n !== renderN) return;
    $('#main').innerHTML = installBanner() + html;
    AFTER.forEach(f => { try { f(); } catch (e) { console.error(e); } });
  } catch (e) {
    console.error(e);
    if (n === renderN) $('#main').innerHTML = `<div class="banner warn">${esc(e.message)}</div><div class="row"><button data-a="reload">Tentar de novo</button></div>`;
  }
}
ACT.reload = () => render();
window.addEventListener('hashchange', () => { closeModal(); render(); window.scrollTo(0, 0); });

/* ---------- sala de vídeo ---------- */
VIEWS.sala = async sid => {
  const back = isStaff() ? '#agenda' : '#inicio';
  const [r, s] = await Promise.all([fn('sala', { session_id: sid }), q(sb.from('sessions').select('id,patient_id,inicio,dur,modo,valor, patients(nome)').eq('id', sid).single())]);
  const titulo = isStaff() ? `Sessão com ${esc(first(s.patients?.nome))}` : 'Sua sessão';
  if (r.bloqueado) {
    return `<div class="top"><h1>${titulo}</h1><a class="btn" href="${back}">Voltar</a></div><section class="glass sec"><div class="big">${r.motivo === 'cedo' ? 'Quase lá' : 'Sala fechada'}<small>${esc(r.texto)}</small></div>
    <p class="mut">${fDiaLongo(s.inicio)} às ${fHora(s.inicio)}${r.abre ? ` · a sala abre às ${fHora(r.abre)}` : ''}</p>
    <div class="row">${r.motivo === 'pagamento' && !isStaff() ? `<button class="pri" data-a="pay" data-ids="${s.id}">Pagar agora · ${brl(s.valor)}</button>` : ''}${r.motivo === 'cedo' ? '<button data-a="reload">Atualizar</button>' : ''}</div></section>`;
  }
  const video = r.provedor === 'daily'
    ? `<iframe class="frame" src="${esc(r.url)}" allow="camera; microphone; fullscreen; display-capture; autoplay" title="Sala de vídeo"></iframe>`
    : `<section class="glass sec"><div class="big">Sala pronta<small>A chamada abre em uma nova aba (Jitsi Meet).</small></div><div class="row" style="margin-top:16px"><a class="btn pri" href="${esc(r.url)}" target="_blank" rel="noopener">Abrir sala de vídeo</a>${isStaff() ? `<button data-a="copy" data-t="${esc(r.url)}">Copiar link</button>` : ''}</div>${isStaff() ? '<p class="sm mut" style="margin-top:12px">Configure o Daily.co para ter a sala dentro do app, privada e liberada só após o pagamento.</p>' : ''}</section>`;
  return `<div class="top"><h1>${titulo}</h1><a class="btn" href="${back}">Sair da sala</a></div>
  <div class="${isPsi() ? 'room' : ''}">${video}${isPsi() ? `<section class="glass sec"><h2>Notas da sessão</h2><form data-f="endSession" data-id="${s.id}" data-p="${s.patient_id}" class="list"><textarea name="texto" style="min-height:300px" placeholder="Vão para a evolução do prontuário ao encerrar."></textarea><button class="pri">Encerrar e salvar no prontuário</button></form></section>` : ''}</div>`;
};
FORM.endSession = async (d, f) => {
  if (d.texto.trim()) await q(sb.from('notes').insert({ patient_id: f.dataset.p, session_id: f.dataset.id, data: ymd(new Date()), texto: d.texto.trim() }));
  await q(sb.from('sessions').update({ status: 'realizada' }).eq('id', f.dataset.id));
  toast('Sessão encerrada'); ptab = d.texto.trim() ? 'evolucao' : 'geral'; location.hash = 'paciente-' + f.dataset.p;
};

/* ---------- boot ---------- */
let booting = false;
async function boot() {
  if (booting) return; booting = true;
  try {
    if (!C.SUPABASE_URL || /SEU-PROJETO/.test(C.SUPABASE_URL)) { $('#root').innerHTML = '<div class="login"><div class="card glass"><h1>Quase pronto</h1><p>Preencha o arquivo <b>config.js</b> com o endereço e a chave do seu projeto Supabase.</p></div></div>'; return; }
    const err = new URLSearchParams(location.hash.slice(1)).get('error_description');
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { showLogin(err ? 'O link de acesso expirou ou já foi usado. Peça um novo.' : ''); return; }
    const p = await q(sb.from('profiles').select('*').eq('id', session.user.id).maybeSingle());
    if (!p) { await sb.auth.signOut(); showLogin('Seu acesso ainda não foi liberado. Fale com a sua psicóloga.'); return; }
    ME = p;
    INFO = (await q(sb.rpc('public_info'))) || {};
    if (isStaff()) ST = await q(sb.from('settings').select('*').eq('id', 1).single());
    if (ME.role === 'paciente' && ME.patient_id) { const pt = await q(sb.from('patients').select('nome,nome_social').eq('id', ME.patient_id).maybeSingle()); ME.nome = pt?.nome_social || pt?.nome || ''; }
    if (/access_token|error=/.test(location.hash)) history.replaceState(null, '', location.pathname);
    shell(); await render();
  } catch (e) { console.error(e); showLogin(e.message); }
  finally { booting = false; }
}
sb.auth.onAuthStateChange(ev => {
  if (ev === 'SIGNED_IN' && !ME) setTimeout(boot, 0);
  if (ev === 'SIGNED_OUT') { ME = null; showLogin(); }
});
boot();
