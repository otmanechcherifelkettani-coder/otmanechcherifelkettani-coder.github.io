// Builds the EN and FR Admi brag compositions from one source.
// Usage: node build.mjs            (writes en/composition and fr/composition)
import { execFileSync } from "node:child_process";
import { mkdirSync, copyFileSync, writeFileSync, readFileSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILL = join(HERE, "..", ".claude", "skills", "brag");
const TRACK = "happy-beats-business-moves-vol-12-by-ende-dot-app";
const LEAD = 0.25, TAIL = 0.3, END_HOLD = 1.3;

const r2 = (n) => Math.round(n * 100) / 100;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const dur = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());
// WhatsApp-style *bold* → <b>
const rich = (s) => esc(s).replace(/\*([^*\n]+)\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
// Split a line into word spans for per-word entrances.
const nb = (s) => s.replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
const words = (s, cls, prefix) => nb(s).split(" ").map((w, i) => `<span class="w ${cls}" id="${prefix}-${i}">${esc(w)}</span>`).join(" ");

const LANG = {
  en: {
    s1: { eyebrow: "A prospective student · WhatsApp", head: "“Ina master 3andkoum ?”", gloss: "Darija for “Do you have master’s programmes?”" },
    s2: { eyebrow: "Admi · programmes live from Odoo", head: "Any language in.", accent: "French out." },
    s3: { eyebrow: "Hand-over · admissions", head: "Ready to apply?", accent: "Straight to a person." },
    s4: { eyebrow: "Admi console · for HESTIM staff", head: "Your team takes control.", accent: "Admi steps back." },
    s5: { head: "Admi answers prospects.", accent: "You take over when it matters." },
  },
  fr: {
    s1: { eyebrow: "Un futur étudiant · WhatsApp", head: "« Ina master 3andkoum ? »", gloss: "En darija : « Vous avez des masters ? »" },
    s2: { eyebrow: "Admi · programmes en direct d’Odoo", head: "Darija, arabe, anglais…", accent: "Réponse en français." },
    s3: { eyebrow: "Transmission · admissions", head: "Prêt à s’inscrire ?", accent: "Direct vers un conseiller." },
    s4: { eyebrow: "Console Admi · pour l’équipe HESTIM", head: "L’équipe reprend la main.", accent: "Admi se met en retrait." },
    s5: { head: "Admi répond aux prospects ;", accent: "vous reprenez la main quand il le faut." },
  },
};

// Product copy (French in both cuts: Admi always replies in French). Names and numbers are fictional.
const CHAT = {
  u1: "Ina master 3andkoum ?",
  a1: "Bonjour ! Voici nos masters :\n\n• *Master QHSE*\n• *Master Supply Chain*\n\nLequel vous intéresse ? Je vous donne les détails.",
  u2: "Je veux m’inscrire en master supply chain, comment je fais ?",
  a2: "Avec plaisir ! Un membre de l’équipe admissions va vous répondre ici.",
  handover: "Admi a transmis à admissions : souhaite s’inscrire en master Supply Chain",
  took: "Sara a pris le contrôle",
  staff: "Bonjour Salma, je suis Sara des admissions. Je vous explique les étapes.",
};

const ROOT_CSS = `
  :root { --navy:#0b2e4f; --navy-2:#12406b; --teal:#14a38b; --teal-dark:#0d7d6a; --teal-light:#5fd3bd;
          --ink:#14202b; --muted:#667585; --faint:#98a4b0; --line:#e4e9ee; --soft:#f2f5f8; --chat:#edf1f5;
          --admi:#d8f3ee; --admi-ink:#0b5e50; --staff:#e9e7fb; --staff-ink:#3c3489;
          --alert:#fde8e8; --alert-ink:#a32d2d; --note:#fff4cf; --note-ink:#6b4a07; --dot:#ffd166; }`;

function chatScene(L, d1, d2, d3) {
  const D = r2(d1 + d2 + d3);
  const t2 = d1, t3 = d1 + d2;
  return `<template>
  <style>
    #root { position:absolute; inset:0; font-family: Roboto, sans-serif; color: var(--ink); }
    #chat-cols { position:absolute; inset:0; }
    .cap { position:absolute; left:150px; top:0; bottom:0; width:1000px; display:flex; flex-direction:column; justify-content:center; }
    .eyebrow { font-size:26px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color: var(--teal-dark); margin-bottom:26px; opacity:0; }
    .head { font-size:84px; font-weight:700; line-height:1.08; letter-spacing:-.02em; color: var(--navy); }
    .head .w { display:inline-block; opacity:0; }
    .head .acc { color: var(--teal-dark); }
    .gloss { font-size:32px; color: var(--muted); margin-top:26px; opacity:0; }
    .pill { margin-top:34px; align-self:flex-start; display:flex; align-items:center; gap:12px; background: var(--note); color: var(--note-ink);
            font-size:26px; padding:12px 22px; border-radius:14px; box-shadow:0 2px 6px rgba(11,46,79,.08); opacity:0; }
    .pill i { width:12px; height:12px; border-radius:50%; background: var(--teal); display:block; }
    #phone { position:absolute; left:1190px; top:56px; width:480px; height:968px; border-radius:66px; background:#0f1a24; padding:14px;
             box-shadow:0 40px 90px rgba(11,46,79,.28); opacity:0; }
    .screen { width:100%; height:100%; border-radius:53px; overflow:hidden; display:flex; flex-direction:column; background: var(--chat);
              background-image: radial-gradient(rgba(11,46,79,.09) 1.6px, transparent 1.8px); background-size:22px 22px; }
    .ph-head { background: var(--navy); color:#fff; height:112px; padding:34px 20px 0; display:flex; align-items:center; gap:14px; flex:none; }
    .chev { font-size:34px; opacity:.8; margin-right:2px; }
    .mark { width:52px; height:52px; border-radius:17px; background: var(--teal); display:grid; place-items:center; font-weight:700; font-size:25px; position:relative; color:#fff; flex:none; }
    .mark::after { content:""; position:absolute; right:-4px; top:-4px; width:15px; height:15px; border-radius:50%; background: var(--dot); border:3px solid var(--navy); }
    .ph-head b { display:block; font-size:23px; }
    .ph-head span { font-size:17px; opacity:.75; }
    .thread { flex:1; padding:18px 18px; display:flex; flex-direction:column; gap:14px; }
    .day { align-self:center; background:#fff; color: var(--muted); font-size:16px; padding:4px 14px; border-radius:9px; box-shadow:0 1px 1px rgba(0,0,0,.05); opacity:0; }
    .msg { max-width:80%; padding:10px 14px 7px; border-radius:16px; font-size:21px; line-height:1.38; box-shadow:0 1px 1px rgba(0,0,0,.06); opacity:0; }
    .msg.user { align-self:flex-end; background:#fff; border-top-right-radius:4px; transform-origin:100% 100%; }
    .msg.bot { align-self:flex-start; background: var(--admi); border-top-left-radius:4px; transform-origin:0 100%; }
    .msg .by { font-size:16px; font-weight:700; color: var(--admi-ink); margin-bottom:3px; }
    .msg .ln { display:block; } .msg .ln.gap { height:.55em; }
    .msg .at { font-size:14px; color:#56636f; text-align:right; margin-top:2px; }
    .slot { position:relative; align-self:flex-start; max-width:80%; display:flex; }
    .slot .msg { max-width:100%; }
    .typing { position:absolute; left:0; top:0; background: var(--admi); border-radius:16px; border-top-left-radius:4px; padding:14px 16px;
              display:flex; gap:6px; align-items:center; box-shadow:0 1px 1px rgba(0,0,0,.06); opacity:0; white-space:nowrap; }
    .typing span { width:9px; height:9px; border-radius:50%; background: var(--admi-ink); display:block; }
    .typing em { font-size:16px; color: var(--admi-ink); margin-left:6px; font-style:normal; }
    .ph-input { height:84px; flex:none; background:#f7f9fb; display:flex; align-items:center; gap:12px; padding:0 16px 10px; }
    .ph-input div { flex:1; height:50px; border-radius:25px; background:#fff; color:#66727f; font-size:19px; display:flex; align-items:center; padding-left:20px; }
    .ph-input i { width:50px; height:50px; border-radius:50%; background: var(--teal); display:grid; place-items:center; }
  </style>
  <div id="root" data-composition-id="chat" data-width="1920" data-height="1080">
    <div id="chat-cols">
      <div class="cap" id="cap1">
        <div class="eyebrow" id="c1-eb">${esc(L.s1.eyebrow)}</div>
        <div class="head" id="c1-h">${words(L.s1.head, "", "c1w")}</div>
        <div class="gloss" id="c1-g">${esc(nb(L.s1.gloss))}</div>
      </div>
      <div class="cap" id="cap2">
        <div class="eyebrow" id="c2-eb">${esc(L.s2.eyebrow)}</div>
        <div class="head">${words(L.s2.head, "", "c2w")}<br>${words(L.s2.accent, "acc", "c2a")}</div>
      </div>
      <div class="cap" id="cap3">
        <div class="eyebrow" id="c3-eb">${esc(L.s3.eyebrow)}</div>
        <div class="head">${words(L.s3.head, "", "c3w")}<br>${words(L.s3.accent, "acc", "c3a")}</div>
        <div class="pill" id="c3-pill"><i></i>Admi a transmis à admissions</div>
      </div>
      <div id="phone">
        <div class="screen">
          <div class="ph-head"><span class="chev">‹</span><div class="mark">A</div><div><b>HESTIM</b><span>Admi · assistant virtuel</span></div></div>
          <div class="thread">
            <div class="day" id="p-day">Aujourd’hui</div>
            <div class="msg user" id="p-u1">${rich(CHAT.u1)}<div class="at">21:14</div></div>
            <div class="slot">
              <div class="msg bot" id="p-a1"><div class="by">✦ Admi</div>${CHAT.a1.split("\n").map((l) => l ? `<span class="ln">${rich(l)}</span>` : `<span class="ln gap"></span>`).join("")}<div class="at">21:14</div></div>
              <div class="typing" id="p-t1"><span></span><span></span><span></span><em>Admi écrit…</em></div>
            </div>
            <div class="msg user" id="p-u2">${rich(CHAT.u2)}<div class="at">21:15</div></div>
            <div class="slot">
              <div class="msg bot" id="p-a2"><div class="by">✦ Admi</div>${rich(CHAT.a2)}<div class="at">21:15</div></div>
              <div class="typing" id="p-t2"><span></span><span></span><span></span><em>Admi écrit…</em></div>
            </div>
          </div>
          <div class="ph-input"><div>Message</div><i><svg width="24" height="24" viewBox="0 0 24 24" fill="#fff"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg></i></div>
        </div>
      </div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    const blurIn = (sel, at, d = 0.2) => tl.fromTo(sel, { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: d, ease: "power4.out" }, at);
    const blurOut = (sel, at) => tl.to(sel, { opacity: 0, filter: "blur(8px)", duration: 0.18, ease: "power3.in" }, at);
    const wordsIn = (sel, at, gap = 0.07) => document.querySelectorAll(sel).forEach((w, i) =>
      tl.fromTo(w, { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.15, ease: "power4.out" }, at + i * gap));
    const pop = (sel, at) => tl.fromTo(sel, { opacity: 0, scale: 0.9, y: 14 }, { opacity: 1, scale: 1, y: 0, duration: 0.38, ease: "expo.out" }, at);
    const typing = (sel, at, until) => {
      tl.fromTo(sel, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power4.out" }, at);
      // three dots step through, a function of timeline time only
      const dots = document.querySelectorAll(sel + " span");
      for (let k = 0; at + 0.2 + k * 0.15 < until; k++) {
        const d = dots[k % 3];
        tl.fromTo(d, { opacity: 0.25, y: 0 }, { opacity: 0.95, y: -3, duration: 0.15, ease: "sine.inOut", yoyo: true, repeat: 1 }, at + 0.2 + k * 0.15);
      }
      tl.to(sel, { opacity: 0, duration: 0.1, ease: "power2.in" }, until - 0.1);
    };

    // Scene 1: phone arrives, Darija hook
    tl.fromTo("#phone", { opacity: 0, x: 140, filter: "blur(10px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.75, ease: "expo.out" }, 0.05);
    blurIn("#c1-eb", 0.15);
    wordsIn("#c1-h .w", 0.3, 0.09);
    blurIn("#c1-g", 0.85, 0.25);
    blurIn("#p-day", 0.45, 0.2);
    pop("#p-u1", 0.75);
    blurOut("#cap1 > *", ${r2(t2 - 0.22)});

    // Scene 2: Admi types, answers in French
    blurIn("#c2-eb", ${r2(t2 + 0.05)});
    wordsIn("#cap2 .head .w", ${r2(t2 + 0.15)}, 0.08);
    typing("#p-t1", ${r2(t2 + 0.2)}, ${r2(t2 + 1.2)});
    pop("#p-a1", ${r2(t2 + 1.2)});
    // the reply's lines arrive one after another (beyond the first)
    [...document.querySelectorAll("#p-a1 .ln:not(.gap)")].slice(1).forEach((ln, i) =>
      tl.fromTo(ln, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, ease: "expo.out" }, ${r2(t2 + 1.55)} + i * 0.32));
    blurOut("#cap2 > *", ${r2(t3 - 0.22)});

    // Scene 3: wants to apply → hand-over
    blurIn("#c3-eb", ${r2(t3 + 0.05)});
    wordsIn("#cap3 .head .w", ${r2(t3 + 0.15)}, 0.08);
    pop("#p-u2", ${r2(t3 + 0.3)});
    typing("#p-t2", ${r2(t3 + 0.72)}, ${r2(t3 + 1.22)});
    pop("#p-a2", ${r2(t3 + 1.22)});
    tl.fromTo("#c3-pill", { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.45, ease: "expo.out" }, ${r2(t3 + 1.75)});

    // Exit: everything blurs out on the same ground; the console arrives next
    tl.to("#chat-cols", { opacity: 0, filter: "blur(10px)", scale: 0.97, duration: 0.26, ease: "power3.in" }, ${r2(D - 0.3)});
    window.__timelines["chat"] = tl;
  </script>
</template>
`;
}

function consoleScene(L, len) {
  const item = (id, init, bg, fg, name, time, hot, preview, chips) => `
        <div class="item${id === "salma" ? " sel" : ""}" id="it-${id}">
          <div class="avatar" style="background:${bg};color:${fg}">${init}</div>
          <div class="body">
            <div class="line"><span class="name">${name}</span><span class="time${hot ? " hot" : ""}">${time}</span></div>
            <div class="preview">${esc(preview)}</div>
            <div class="chips">${chips}</div>
          </div>
        </div>`;
  return `<template>
  <style>
    #root { position:absolute; inset:0; font-family: Roboto, sans-serif; color: var(--ink); font-size:19px; }
    .cap { position:absolute; left:140px; top:52px; }
    .eyebrow { font-size:24px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color: var(--teal-dark); opacity:0; }
    .head { font-size:60px; font-weight:700; letter-spacing:-.02em; color: var(--navy); margin-top:12px; white-space:nowrap; }
    .head .w { display:inline-block; opacity:0; }
    .head .acc { color: var(--teal-dark); }
    #win { position:absolute; left:140px; top:212px; width:1640px; height:818px; border-radius:22px; overflow:hidden; background:#fff;
           box-shadow:0 34px 90px rgba(11,46,79,.22), 0 0 0 1px rgba(11,46,79,.06); display:grid; grid-template-columns:500px 1fr; opacity:0; }
    aside { display:flex; flex-direction:column; border-right:1px solid var(--line); min-height:0; }
    .top { background: var(--navy); color:#fff; padding:0 22px; height:92px; display:flex; align-items:center; justify-content:space-between; flex:none; }
    .brand { display:flex; align-items:center; gap:14px; }
    .mark { width:46px; height:46px; border-radius:15px; background: var(--teal); display:grid; place-items:center; font-weight:700; font-size:22px; position:relative; color:#fff; }
    .mark::after { content:""; position:absolute; right:-4px; top:-4px; width:13px; height:13px; border-radius:50%; background: var(--dot); border:3px solid var(--navy); }
    .brand b { display:block; font-size:20px; } .brand span { font-size:16px; opacity:.75; }
    .me { text-align:right; font-size:16px; opacity:.92; }
    .me u { display:inline-block; text-decoration:none; margin-top:5px; border:1px solid rgba(255,255,255,.35); border-radius:999px; padding:2px 12px; font-size:14px; }
    .search { padding:14px 16px 8px; } .search div { background: var(--soft); border-radius:12px; padding:12px 16px; color:#66727f; font-size:18px; }
    .filters { display:flex; gap:7px; padding:6px 16px 14px; border-bottom:1px solid var(--line); }
    .f { background: var(--soft); color:#5b6876; border-radius:999px; padding:6px 13px; font-size:16.5px; white-space:nowrap; display:flex; gap:5px; }
    .f.on { background: var(--navy); color:#fff; } .f.alert { background: var(--alert); color: var(--alert-ink); }
    .f .n { font-weight:700; display:inline-grid; } .f .n > * { grid-area:1/1; }
    .item { display:flex; gap:15px; padding:14px 18px; border-bottom:1px solid #f1f4f7; align-items:center; }
    .item.sel { background:#eaf6f3; }
    .avatar { width:56px; height:56px; border-radius:50%; display:grid; place-items:center; font-weight:600; flex:none; font-size:21px; }
    .body { min-width:0; flex:1; }
    .line { display:flex; justify-content:space-between; gap:8px; align-items:baseline; }
    .name { font-weight:600; font-size:19.5px; }
    .time { color:#6b7785; font-size:15px; } .time.hot { color: var(--alert-ink); font-weight:600; }
    .preview { color:#5b6876; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:3px; font-size:17px; }
    .chips { display:flex; gap:6px; margin-top:6px; }
    .chip { font-size:14.5px; padding:2px 10px; border-radius:999px; }
    .chip.admi { background: var(--admi); color: var(--admi-ink); } .chip.person { background: var(--staff); color: var(--staff-ink); }
    .chip.alert { background: var(--alert); color: var(--alert-ink); }
    .swap { display:inline-grid; } .swap > * { grid-area:1/1; }
    section { display:flex; flex-direction:column; min-height:0; background: var(--chat);
              background-image: radial-gradient(rgba(11,46,79,.08) 1.6px, transparent 1.8px); background-size:22px 22px; }
    .dhead { background:#fff; border-bottom:1px solid var(--line); padding:0 22px; height:92px; display:flex; align-items:center; justify-content:space-between; flex:none; }
    .who { display:flex; align-items:center; gap:15px; }
    .who .avatar { width:52px; height:52px; font-size:20px; }
    .who small { display:block; color: var(--muted); font-size:15.5px; margin-top:2px; }
    .crm { display:block; font-size:15px; color: var(--navy-2); margin-top:2px; }
    .actions { display:flex; gap:10px; align-items:center; }
    .btn { font-size:16.5px; height:44px; border-radius:999px; padding:0 18px; border:1px solid #d3dbe3; background:#fff; display:inline-grid; place-items:center; white-space:nowrap; }
    .btn.sel { padding-right:40px; position:relative; } .btn.sel::after { content:"▾"; position:absolute; right:16px; top:9px; color: var(--muted); font-size:15px; }
    .btn.teal { background: var(--teal); border-color: var(--teal); color:#fff; position:relative; min-width:210px; }
    .btn > span, .btn .swap > span { grid-area:1/1; }
    #thread { flex:1; position:relative; overflow:hidden; }
    #inner { position:absolute; left:0; right:0; bottom:0; padding:16px 30px 18px; display:flex; flex-direction:column; gap:10px; }
    .day { align-self:center; background:#fff; color: var(--muted); font-size:15px; padding:4px 13px; border-radius:9px; box-shadow:0 1px 1px rgba(0,0,0,.05); }
    .note { align-self:center; background: var(--note); color: var(--note-ink); font-size:16.5px; padding:7px 16px; border-radius:10px; box-shadow:0 1px 1px rgba(0,0,0,.05); white-space:nowrap; }
    .msg { max-width:70%; padding:9px 14px 6px; border-radius:14px; line-height:1.42; box-shadow:0 1px 1px rgba(0,0,0,.06); font-size:18.5px; }
    .msg.user { align-self:flex-start; background:#fff; border-top-left-radius:4px; }
    .msg.bot, .msg.staff { align-self:flex-end; border-top-right-radius:4px; }
    .msg.bot { background: var(--admi); } .msg.staff { background: var(--staff); transform-origin:100% 100%; }
    .msg .by { font-size:15px; font-weight:700; margin-bottom:2px; }
    .msg.bot .by { color: var(--admi-ink); } .msg.staff .by { color: var(--staff-ink); }
    .msg .at { font-size:13.5px; color:#56636f; text-align:right; margin-top:2px; }
    #n-took { height:38px; } #m-staff { height:94px; }
    .reply { background:#fff; border-top:1px solid var(--line); padding:12px 18px 6px; display:flex; gap:12px; align-items:center; flex:none; }
    .reply div { flex:1; height:50px; border-radius:25px; background: var(--soft); color:#66727f; display:flex; align-items:center; padding-left:20px; font-size:17.5px; }
    .reply i { width:50px; height:50px; border-radius:50%; background: var(--teal); display:grid; place-items:center; flex:none; }
    .hint { background:#fff; color:#66727f; font-size:14.5px; padding:2px 24px 12px; display:grid; flex:none; } .hint > span { grid-area:1/1; }
    #cursor { position:absolute; left:58%; top:52%; width:34px; height:40px; z-index:5; opacity:0; transform-origin:4px 3px; }
  </style>
  <div id="root" data-composition-id="console" data-width="1920" data-height="1080">
    <div class="cap">
      <div class="eyebrow" id="k-eb">${esc(L.s4.eyebrow)}</div>
      <div class="head">${words(L.s4.head, "", "kw")} ${words(L.s4.accent, "acc", "ka")}</div>
    </div>
    <div id="win">
      <aside>
        <div class="top">
          <div class="brand"><div class="mark">A</div><div><b>Admi</b><span>Console HESTIM</span></div></div>
          <div class="me">Sara · admissions<br><u>Se déconnecter</u></div>
        </div>
        <div class="search"><div>Rechercher</div></div>
        <div class="filters">
          <span class="f alert">À traiter <span class="n">1</span></span>
          <span class="f on">Toutes <span class="n">4</span></span>
          <span class="f">Admi <span class="n"><span id="fa-1">3</span><span id="fa-2" style="opacity:0">2</span></span></span>
          <span class="f">Conseiller <span class="n"><span id="fc-1">1</span><span id="fc-2" style="opacity:0">2</span></span></span>
        </div>
        ${item("salma", "S", "#9fe1cb", "#085041", "Salma", "21:16", true, "Admi : Un membre de l’équipe admissions…",
          `<span class="swap"><span class="chip admi" id="sc-admi">Admi</span><span class="chip person" id="sc-sara" style="opacity:0">Sara</span></span><span class="chip alert">À traiter</span>`)}
        ${item("yassine", "Y", "#b5d4f4", "#0c447c", "Yassine", "21:02", false, "Admi : Voici les documents à fournir pour…", `<span class="chip admi">Admi</span>`)}
        ${item("rania", "R", "#f5c4b3", "#712b13", "Rania", "20:47", false, "Merci beaucoup !", `<span class="chip admi">Admi</span>`)}
        ${item("karim", "K", "#cecbf6", "#3c3489", "Karim", "Hier", false, "Vous : Bonjour Karim, je vous envoie la liste…", `<span class="chip person">Sara</span>`)}
      </aside>
      <section>
        <div class="dhead">
          <div class="who"><div class="avatar" style="background:#9fe1cb;color:#085041">S</div>
            <div><div class="name">Salma</div>
              <small>+212 6•• •• •• 01 · <span class="swap"><span id="st-1">Admi répond</span><span id="st-2" style="opacity:0">Sara s’en occupe</span></span></small>
              <span class="crm">Fiche CRM dans Odoo ↗</span></div></div>
          <div class="actions">
            <span class="btn sel"><span class="swap"><span id="as-1">Non assignée</span><span id="as-2" style="opacity:0">Sara</span></span></span>
            <span class="btn">Marquer traité</span>
            <span class="btn teal" id="take"><span id="tk-1">Prendre le contrôle</span><span id="tk-2" style="opacity:0">Rendre à Admi</span>
              <svg id="cursor" viewBox="0 0 34 40"><path d="M3 2 L3 31 L10.5 24.5 L15.5 36 L21 33.6 L16 22.4 L26 22.4 Z" fill="#fff" stroke="#14202b" stroke-width="2.2" stroke-linejoin="round"/></svg></span>
          </div>
        </div>
        <div id="thread" data-layout-allow-overflow><div id="inner">
          <div class="day">Aujourd’hui</div>
          <div class="msg user">${rich(CHAT.u1)}<div class="at">21:14</div></div>
          <div class="msg bot"><div class="by">✦ Admi</div>${rich(CHAT.a1)}<div class="at">21:14</div></div>
          <div class="msg user">${rich(CHAT.u2)}<div class="at">21:15</div></div>
          <div class="msg bot"><div class="by">✦ Admi</div>${rich(CHAT.a2)}<div class="at">21:15</div></div>
          <div class="note">${esc(CHAT.handover)}</div>
          <div class="note" id="n-took" style="opacity:0">${esc(CHAT.took)}</div>
          <div class="msg staff" id="m-staff" style="opacity:0"><div class="by">Sara</div>${rich(CHAT.staff)}<div class="at">21:17</div></div>
        </div></div>
        <div class="reply"><div>Écrire un message en tant que Sara</div><i><svg width="24" height="24" viewBox="0 0 24 24" fill="#fff"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg></i></div>
        <div class="hint"><span id="h-1">Si vous répondez, vous prenez le contrôle : Admi arrête de répondre à cette personne.</span><span id="h-2" style="opacity:0">Entrée pour envoyer · Maj+Entrée pour aller à la ligne</span></div>
      </section>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    const swap = (a, b, at) => { tl.fromTo(a, { opacity: 1 }, { opacity: 0, duration: 0.12, ease: "power2.in" }, at);
                                 tl.fromTo(b, { opacity: 0 }, { opacity: 1, duration: 0.18, ease: "power2.out" }, at + 0.08); };
    tl.fromTo("#win", { opacity: 0, y: 56, scale: 0.975, filter: "blur(10px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.8, ease: "expo.out" }, 0.02);
    tl.fromTo("#k-eb", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "power4.out" }, 0.12);
    document.querySelectorAll(".cap .head .w").forEach((w, i) =>
      tl.fromTo(w, { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.15, ease: "power4.out" }, 0.25 + i * 0.07));

    // The new thread items sit below the fold until Sara takes control.
    const SHIFT = 38 + 94 + 20;
    tl.fromTo("#inner", { y: SHIFT }, { y: SHIFT, duration: 0.01 }, 0);

    // Cursor travels to "Prendre le contrôle" and clicks
    tl.fromTo("#cursor", { opacity: 0, x: -520, y: 300 }, { opacity: 1, x: -470, y: 270, duration: 0.2, ease: "power2.out" }, 1.15);
    tl.to("#cursor", { x: 0, y: 0, duration: 0.85, ease: "power3.inOut" }, 1.35);
    tl.to("#cursor", { scale: 0.84, duration: 0.07, ease: "power2.in" }, 2.25);
    tl.to("#cursor", { scale: 1, duration: 0.16, ease: "power2.out" }, 2.32);
    tl.fromTo("#take", { scale: 1 }, { scale: 0.95, duration: 0.07, ease: "power2.in" }, 2.25);
    tl.to("#take", { scale: 1, duration: 0.2, ease: "power2.out" }, 2.32);
    swap("#tk-1", "#tk-2", 2.32);
    swap("#st-1", "#st-2", 2.36);
    swap("#as-1", "#as-2", 2.4);
    swap("#sc-admi", "#sc-sara", 2.44);
    swap("#fa-1", "#fa-2", 2.48);
    swap("#fc-1", "#fc-2", 2.48);
    swap("#h-1", "#h-2", 2.5);
    tl.to("#cursor", { opacity: 0, x: 60, y: 40, duration: 0.3, ease: "power2.in" }, 2.9);

    // Notice + Sara's reply scroll in
    tl.to("#inner", { y: 94 + 10, duration: 0.4, ease: "power3.out" }, 2.55);
    tl.fromTo("#n-took", { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.3, ease: "expo.out" }, 2.6);
    tl.to("#inner", { y: 0, duration: 0.45, ease: "power3.out" }, 3.35);
    tl.fromTo("#m-staff", { opacity: 0, scale: 0.92, y: 12 }, { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "expo.out" }, 3.4);
    window.__timelines["console"] = tl;
  </script>
</template>
`;
}

function outroScene(L, len, markAt) {
  return `<template>
  <style>
    #root { position:absolute; inset:0; font-family: Roboto, sans-serif; }
    #o-ground { position:absolute; inset:0; background: var(--navy); clip-path: circle(0px at 185px 258px); }
    #o-glow { position:absolute; inset:0; background: radial-gradient(circle at 50% 40%, rgba(20,163,139,.22), rgba(20,163,139,0) 46%); opacity:0; }
    .stack { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; padding-bottom:40px; }
    #o-mark { width:176px; height:176px; border-radius:54px; background: var(--teal); display:grid; place-items:center; color:#fff; font-weight:700; font-size:96px; position:relative; opacity:0; }
    #o-dot { position:absolute; right:-12px; top:-12px; width:44px; height:44px; border-radius:50%; background: var(--dot); border:8px solid var(--navy); }
    #o-word { font-size:132px; font-weight:700; color:#fff; letter-spacing:-.03em; margin-top:34px; line-height:1; opacity:0; }
    #o-tag { font-size:46px; color:#fff; margin-top:36px; text-align:center; max-width:1500px; line-height:1.3; }
    #o-tag .w { display:inline-block; opacity:0; }
    #o-tag .acc { color: var(--teal-light); }
    #o-foot { position:absolute; left:0; right:0; bottom:70px; display:flex; justify-content:center; gap:40px; color:rgba(255,255,255,.62); font-size:24px; letter-spacing:.04em; opacity:0; }
    #o-foot b { color:#fff; font-weight:500; }
  </style>
  <div id="root" data-composition-id="outro" data-width="1920" data-height="1080">
    <div id="o-ground"></div>
    <div id="o-glow"></div>
    <div class="stack">
      <div id="o-mark">A<div id="o-dot"></div></div>
      <div id="o-word">Admi</div>
      <div id="o-tag">${words(L.s5.head, "", "ow")}<br>${words(L.s5.accent, "acc", "oa")}</div>
    </div>
    <div id="o-foot"><span>WhatsApp · Console · Odoo</span><b>FISSA × HESTIM</b></div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    // Navy iris opens from the console's Admi mark
    tl.fromTo("#o-ground", { clipPath: "circle(0px at 185px 258px)" }, { clipPath: "circle(2300px at 185px 258px)", duration: 0.6, ease: "power2.inOut" }, 0);
    tl.fromTo("#o-glow", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" }, 0.3);
    // beat-locked: mark lands on the music (see build.mjs)
    tl.fromTo("#o-mark", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.55, ease: "back.out(1.5)" }, ${markAt});
    tl.fromTo("#o-dot", { scale: 0 }, { scale: 1, duration: 0.35, ease: "back.out(2)" }, ${r2(markAt + 0.22)});
    tl.fromTo("#o-word", { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "power4.out" }, ${r2(markAt + 0.3)});
    document.querySelectorAll("#o-tag .w").forEach((w, i) =>
      tl.fromTo(w, { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.15, ease: "power4.out" }, ${r2(markAt + 0.6)} + i * 0.067));
    tl.fromTo("#o-foot", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, ${r2(markAt + 1.5)});
    window.__timelines["outro"] = tl;
  </script>
</template>
`;
}

function build(lang) {
  const L = LANG[lang];
  const out = join(HERE, lang, "composition");
  if (existsSync(out)) rmSync(out, { recursive: true });
  for (const d of ["compositions", "assets/music", "assets/vo", "assets/sfx", "assets/vendor"]) mkdirSync(join(out, d), { recursive: true });

  const vo = [1, 2, 3, 4, 5].map((i) => dur(join(HERE, "vo", lang, `${i}.wav`)));
  const d = vo.map((v, i) => r2(LEAD + v + (i === 4 ? END_HOLD : TAIL)));
  const starts = d.map((_, i) => r2(d.slice(0, i).reduce((a, b) => a + b, 0)));
  const total = r2(d.reduce((a, b) => a + b, 0));
  if (total > 25) throw new Error(`${lang}: ${total}s is over 25s`);

  // beat-lock the outro mark: strong cue within ±0.15s of the target, else the nearest beat
  const cues = JSON.parse(readFileSync(join(SKILL, "assets/music/cues", `${TRACK}.music-cues.json`)));
  const target = starts[4] + 0.42;
  const near = (list) => list.map((c) => c.time).filter((t) => Math.abs(t - target) <= 0.15).sort((a, b) => Math.abs(a - target) - Math.abs(b - target))[0];
  const lock = near(cues.strongCues) ?? near(cues.beats) ?? target;
  const markAt = r2(lock - starts[4]);

  copyFileSync(join(SKILL, "assets/music", `${TRACK}.mp3`), join(out, "assets/music", `${TRACK}.mp3`));
  for (let i = 1; i <= 5; i++) copyFileSync(join(HERE, "vo", lang, `${i}.wav`), join(out, "assets/vo", `${i}.wav`));
  const sfx = { drop1: "interface/drop_001.ogg", drop2: "interface/drop_002.ogg", drop3: "interface/drop_003.ogg",
                click: "ui/mouseclick1.ogg", bell: "impact/impactBell_heavy_000.ogg" };
  for (const f of Object.values(sfx)) { mkdirSync(join(out, "assets/sfx", dirname(f)), { recursive: true }); copyFileSync(join(SKILL, "assets/sfx", f), join(out, "assets/sfx", f)); }
  copyFileSync(join(HERE, "vendor", "gsap.min.js"), join(out, "assets/vendor/gsap.min.js"));

  writeFileSync(join(out, "compositions/chat.html"), chatScene(L, d[0], d[1], d[2]));
  writeFileSync(join(out, "compositions/console.html"), consoleScene(L, d[3] + 0.6));
  writeFileSync(join(out, "compositions/outro.html"), outroScene(L, d[4], markAt));

  const chatLen = r2(d[0] + d[1] + d[2]);
  const sfxClips = [
    ["sfx-u1", sfx.drop1, r2(0.73), 0.6],
    ["sfx-a1", sfx.drop2, r2(starts[1] + 1.18), 0.55],
    ["sfx-u2", sfx.drop3, r2(starts[2] + 0.28), 0.55],
    ["sfx-a2", sfx.drop1, r2(starts[2] + 1.2), 0.45],
    ["sfx-click", sfx.click, r2(starts[3] + 2.24), 0.7],
    ["sfx-bell", sfx.bell, r2(lock - 0.02), 0.5],
  ];
  const index = `<!doctype html>
<html lang="${lang}" data-composition-variables='[
  {"id":"color-ground","type":"color","label":"Background","default":"#edf1f5"},
  {"id":"color-navy","type":"color","label":"Navy","default":"#0b2e4f"},
  {"id":"color-accent","type":"color","label":"Accent","default":"#14a38b"}
]'>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      ${ROOT_CSS}
      * { margin:0; padding:0; box-sizing:border-box; }
      html, body { margin:0; width:1920px; height:1080px; overflow:hidden; background:#edf1f5; }
      #ground { position:absolute; inset:0; background-color: var(--color-ground, #edf1f5);
                background-image: radial-gradient(rgba(11,46,79,.12) 2px, transparent 2.3px); background-size:30px 30px; }
      #ground::after { content:""; position:absolute; inset:0; background: radial-gradient(circle at 72% 46%, rgba(20,163,139,.16), rgba(20,163,139,0) 42%); }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="1920" data-height="1080">
      <div id="ground"></div>
      <div id="chat" data-composition-id="chat" data-composition-src="compositions/chat.html" data-track-kind="graphics"
           data-start="0" data-duration="${chatLen}" data-track-index="1" data-width="1920" data-height="1080" style="z-index:2"></div>
      <div id="console" data-composition-id="console" data-composition-src="compositions/console.html" data-track-kind="graphics"
           data-start="${starts[3]}" data-duration="${r2(d[3] + 0.6)}" data-track-index="1" data-width="1920" data-height="1080" style="z-index:3"></div>
      <div id="outro" data-composition-id="outro" data-composition-src="compositions/outro.html" data-track-kind="graphics"
           data-start="${starts[4]}" data-duration="${d[4]}" data-track-index="2" data-width="1920" data-height="1080" style="z-index:4"></div>

      <audio id="music" class="clip" data-start="0" data-duration="${total}" data-track-index="10" data-volume="0.16"
             data-fade-in="0.5" data-fade-out="1.2" src="assets/music/${TRACK}.mp3"></audio>
${[0, 1, 2, 3, 4].map((i) => `      <audio id="vo-${i + 1}" class="clip" data-start="${r2(starts[i] + LEAD)}" data-duration="${r2(vo[i])}" data-track-index="11" data-volume="1" src="assets/vo/${i + 1}.wav"></audio>`).join("\n")}
${sfxClips.map(([id, f, at, v]) => `      <audio id="${id}" class="clip" data-start="${at}" data-duration="${r2(dur(join(out, "assets/sfx", f)))}" data-track-index="12" data-volume="${v}" src="assets/sfx/${f}"></audio>`).join("\n")}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
  writeFileSync(join(out, "index.html"), index);
  writeFileSync(join(out, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", assets: "assets" }, authoringSkill: "hyperframes" }, null, 2));
  writeFileSync(join(out, "meta.json"), JSON.stringify({ id: `admi-${lang}`, name: `Admi brag (${lang.toUpperCase()})` }, null, 2));
  console.log(`${lang}: scenes ${d.join(" / ")} → total ${total}s; mark beat-locked at ${lock.toFixed(2)}s (target ${target.toFixed(2)})`);
}

for (const lang of process.argv.slice(2).length ? process.argv.slice(2) : ["en", "fr"]) build(lang);
