"use strict";
/* VoiceSaathi — fresh build, Buildathon 1.0 Finale, PS-7, 16 Dec 2026.
   Voice-first phone assistant for users who cannot read/type/tap through apps. */

const CONTACTS = [
  { name: "Beta (Hasan)", aliases: ["beta", "hasan", "son"], phone: "" },
  { name: "Mummy", aliases: ["mummy", "mummy ko", "maa", "mother", "mom"], phone: "" },
  { name: "Aayush", aliases: ["aayush", "ayush"], phone: "" },
  { name: "Rajat", aliases: ["rajat"], phone: "" }
];

/* Sample catalogue — every price is labelled SAMPLE in the UI. No live prices claimed. */
const CATALOG = {
  doodh:    { label: "Doodh / Milk 500 ml", offers: [["Blinkit", 27, 12], ["Zepto", 28, 10], ["BigBasket", 26, 45], ["Local dukaan", 25, 0]] },
  milk:     { label: "Milk / Doodh 500 ml", offers: [["Blinkit", 27, 12], ["Zepto", 28, 10], ["BigBasket", 26, 45], ["Local dukaan", 25, 0]] },
  aata:     { label: "Aata / Atta 5 kg", offers: [["Blinkit", 229, 12], ["Zepto", 235, 10], ["BigBasket", 219, 45], ["Local dukaan", 240, 0]] },
  atta:     { label: "Atta / Aata 5 kg", offers: [["Blinkit", 229, 12], ["Zepto", 235, 10], ["BigBasket", 219, 45], ["Local dukaan", 240, 0]] },
  chawal:   { label: "Chawal / Rice 5 kg", offers: [["Blinkit", 349, 12], ["Zepto", 359, 10], ["BigBasket", 329, 45], ["Local dukaan", 360, 0]] },
  rice:     { label: "Rice / Chawal 5 kg", offers: [["Blinkit", 349, 12], ["Zepto", 359, 10], ["BigBasket", 329, 45], ["Local dukaan", 360, 0]] },
  anda:     { label: "Ande / Eggs 12 pc", offers: [["Blinkit", 84, 12], ["Zepto", 79, 10], ["BigBasket", 89, 45], ["Local dukaan", 84, 0]] },
  eggs:     { label: "Eggs / Ande 12 pc", offers: [["Blinkit", 84, 12], ["Zepto", 79, 10], ["BigBasket", 89, 45], ["Local dukaan", 84, 0]] },
  bread:    { label: "Bread 400 g", offers: [["Blinkit", 30, 12], ["Zepto", 32, 10], ["BigBasket", 28, 45], ["Local dukaan", 30, 0]] },
  cheeni:   { label: "Cheeni / Sugar 1 kg", offers: [["Blinkit", 45, 12], ["Zepto", 47, 10], ["BigBasket", 43, 45], ["Local dukaan", 46, 0]] },
  sugar:    { label: "Sugar / Cheeni 1 kg", offers: [["Blinkit", 45, 12], ["Zepto", 47, 10], ["BigBasket", 43, 45], ["Local dukaan", 46, 0]] },
  chai:     { label: "Chai patti / Tea 250 g", offers: [["Blinkit", 135, 12], ["Zepto", 140, 10], ["BigBasket", 128, 45], ["Local dukaan", 140, 0]] },
  tel:      { label: "Tel / Oil 1 L", offers: [["Blinkit", 149, 12], ["Zepto", 155, 10], ["BigBasket", 142, 45], ["Local dukaan", 155, 0]] },
  oil:      { label: "Oil / Tel 1 L", offers: [["Blinkit", 149, 12], ["Zepto", 155, 10], ["BigBasket", 142, 45], ["Local dukaan", 155, 0]] },
  dawai:    { label: "Dawai / Medicine", offers: [["Local chemist", 0, 0]] },
  sabzi:    { label: "Sabzi / Vegetables 1 kg mix", offers: [["Blinkit", 79, 12], ["Zepto", 85, 10], ["BigBasket", 72, 45], ["Local dukaan", 70, 0]] }
};

function clean(s) { return (s || "").toLowerCase().replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim(); }
function has(t, words) { return words.some(w => t.includes(w)); }

function findContact(t) {
  for (const c of CONTACTS) if (c.aliases.some(a => new RegExp("(^| )" + a + "( |$)").test(t))) return c;
  return null;
}
function extractAfter(t, markers) {
  for (const m of markers) {
    const i = t.indexOf(m);
    if (i >= 0) { const rest = t.slice(i + m.length).trim(); if (rest) return rest; }
  }
  return "";
}

/* Generic parser: returns {intent, ...} for ANY phrasing, never a fixed script. */
function parseCommand(raw) {
  const t = clean(raw);
  if (!t) return { intent: "empty" };
  if (/^(haan|han|yes|ok|okay|theek hai|thik hai|kar do|kardo|bhej do|bhejdo)$/.test(t)) return { intent: "confirm_yes" };
  if (/^(nahi|nahin|no|mat karo|ruk|ruko|cancel|band karo)$/.test(t)) return { intent: "confirm_no" };
  if (has(t, ["sos", "madad", "bachao", "emergency", "help me", "gir gaya", "gir gayi"])) return { intent: "sos" };
  if (has(t, ["samay", "time kya", "time batao", "kitne baje", "kitna time", "what time", "current time"])) return { intent: "time" };
  if (has(t, ["aaj ki tareekh", "aaj ki tarikh", "tareekh kya", "tarikh kya", "date kya", "what date", "aaj ka din", "aaj kaun sa din", "aaj konsa din", "kaun sa din hai", "konsa din hai", "aaj kya din", "din kya hai", "which day", "what day"])) return { intent: "date" };
  if (has(t, ["mausam", "weather", "baarish", "barish", "garmi", "thand"])) return { intent: "weather" };
  if (has(t, ["namaste", "hello", "hi ", "salaam", "good morning", "good evening"]) && t.length < 30) return { intent: "greet" };
  if (has(t, ["shukriya", "dhanyavaad", "thank"])) return { intent: "thanks" };
  if (has(t, ["tum kaun", "aap kaun", "who are you", "tumhara naam", "your name"])) return { intent: "who" };

  // Message: any name, any text
  if (has(t, ["message", "msg", "whatsapp", "sms", "likh do", "likho"])) {
    const contact = findContact(t);
    let text = extractAfter(t, ["message karo ", "message kar do ", "message bhejo ", "bolo ki ", "kehna ", "likh do ", "likho "]);
    if (text && contact) text = text.replace(new RegExp("^(ko|ke liye) "), "");
    const nameMatch = t.match(/([a-z]+)\s+ko\s+(?:message|whatsapp|sms)/) || t.match(/(?:message|whatsapp|sms)(?: karo| kar do| bhejo)?\s+([a-z]+)/);
    return { intent: "message", contact: contact ? contact.name : (nameMatch ? cap(nameMatch[1]) : null), text: text || "" };
  }
  // Call: any name / number
  if (has(t, ["call karo", "call kar", "phone karo", "phone lagao", "call ", "ring karo"])) {
    const contact = findContact(t);
    const num = (t.match(/(\d[\d ]{8,}\d)/) || [])[1];
    const nameMatch = t.match(/([a-z]+)\s+ko\s+(?:call|phone)/) || t.match(/(?:call|phone)(?: karo| kar do| lagao)?\s+([a-z]+)/);
    return { intent: "call", contact: contact ? contact.name : (nameMatch ? cap(nameMatch[1]) : null), number: num ? num.replace(/ /g, "") : "" };
  }
  // Reminder
  if (has(t, ["yaad dilao", "yaad dila", "reminder", "remind"])) {
    const what = extractAfter(t, ["yaad dilao ", "yaad dila do ", "reminder lagao ", "remind me "]) || t;
    return { intent: "reminder", what };
  }
  // YouTube / song / video: any query
  if (has(t, ["gaana", "gana", "song", "video", "youtube", "lagao", "chalao", "play karo", "play "])) {
    let q = extractAfter(t, ["lagao ", "chalao ", "play karo ", "play ", "youtube par ", "youtube pe "]);
    if (!q) q = t.replace(/(gaana|gana|song|video|youtube|lagao|chalao|play karo|play|ek|purana|mujhe|sunao|dikhao)/g, " ").replace(/\s+/g, " ").trim();
    return { intent: "youtube", query: q || "purane gaane" };
  }
  // Grocery / shopping: any item
  const shopVerbs = ["mangao", "manga do", "mangwa", "order karo", "order kar", "kharido", "kharid", "le aao", "lao", "chahiye", "buy", "order "];
  if (has(t, shopVerbs)) {
    let item = t;
    for (const v of [...shopVerbs, "please", "kripya", "mujhe", "mere liye", "ek ", "do ", "packet", "kilo", "kg", "litre", "liter"]) item = item.split(v).join(" ");
    item = item.replace(/\s+/g, " ").trim();
    const key = Object.keys(CATALOG).find(k => item.includes(k));
    return { intent: "shop", item: key ? CATALOG[key].label : cap(item || "saman"), key: key || null };
  }
  // Bill
  if (has(t, ["bill", "bijli", "light bill", "paani ka bill", "gas bill", "recharge"])) {
    const kind = has(t, ["bijli", "light"]) ? "Bijli / Electricity" : has(t, ["paani"]) ? "Paani / Water" : has(t, ["gas"]) ? "Gas" : has(t, ["recharge"]) ? "Mobile recharge" : "Bill";
    return { intent: "bill", kind };
  }
  // Payment safety: never PIN/OTP
  if (has(t, ["pin", "otp", "password", "upi pin"])) return { intent: "pin_refuse" };
  if (has(t, ["paise bhejo", "payment karo", "pay karo", "transfer karo"])) {
    const amt = (t.match(/(\d+)/) || [])[1] || "";
    const contact = findContact(t);
    return { intent: "pay_prepare", amount: amt, contact: contact ? contact.name : null };
  }
  // Daily update / news
  if (has(t, ["khabar", "news", "aaj kya hua", "daily update", "samachar"])) return { intent: "news" };
  // Photo
  if (/(^| )(photo|tasveer|picture)( |$)/.test(t)) return { intent: "photo", query: extractAfter(t, ["photo ", "tasveer "]) || t };
  // Question -> answer/search
  if (has(t, ["kya hai", "kya hota", "kaun hai", "kab hai", "kahan hai", "kyun", "kaise", "what is", "who is", "when is", "where is", "how to", "batao", "bataiye"])) {
    return { intent: "question", query: raw.trim() };
  }
  return { intent: "unknown", query: raw.trim() };
}
function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

if (typeof module !== "undefined" && module.exports) module.exports = { parseCommand, CATALOG, CONTACTS };

/* ---------------- UI (browser only) ---------------- */
if (typeof document !== "undefined") {
  let lang = localStorage.getItem("vs-lang") || "hi";
  let pending = null; // action waiting for Haan
  const feed = document.getElementById("feed");
  const micBtn = document.getElementById("micBtn");
  const T = {
    hi: { tag: "Boliye, aur kaam ho jayega", welcome: "Namaste 🙏", wtext: "Side wala bada mic dabaiye aur boliye. Padhna ya type karna nahi hai.", mic: "Boliye", listening: "Sun raha hu…", yes: "✅ Haan, kar do", no: "❌ Nahi", open: "Kholein ▶",
      examples: ["Doodh mangao", "Beta ko message karo", "Ek purana gaana lagao", "Bijli ka bill batao", "Aaj ka mausam batao"] },
    en: { tag: "Just speak, it gets done", welcome: "Hello 🙏", wtext: "Press the big mic on the side and speak. No reading, no typing.", mic: "Speak", listening: "Listening…", yes: "✅ Yes, do it", no: "❌ No", open: "Open ▶",
      examples: ["Order milk", "Message my son", "Play an old song", "Show electricity bill", "What is the weather"] }
  };

  function speak(text) {
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === "hi" ? "hi-IN" : "en-IN"; u.rate = 0.95;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { /* voice out optional */ }
  }
  function card(html) {
    const s = document.createElement("section"); s.className = "card"; s.innerHTML = html;
    feed.appendChild(s); s.scrollIntoView({ behavior: "smooth", block: "end" }); return s;
  }
  function userBubble(text) {
    const d = document.createElement("div"); d.className = "user"; d.textContent = "🎤 " + text;
    feed.appendChild(d); d.scrollIntoView({ behavior: "smooth", block: "end" });
  }
  function guideTo(el, text) {
    const g = document.getElementById("guide"), ring = document.getElementById("guideRing");
    document.getElementById("guideText").textContent = text;
    const r = el.getBoundingClientRect();
    ring.style.left = (r.left + r.width / 2) + "px"; ring.style.top = (r.top + r.height / 2) + "px";
    g.hidden = false; setTimeout(() => { g.hidden = true; }, 4500);
  }
  function askHaan(cardEl, action) {
    pending = action;
    const row = document.createElement("div"); row.className = "actions";
    row.innerHTML = `<button class="yes">${T[lang].yes}</button><button class="no">${T[lang].no}</button>`;
    cardEl.appendChild(row);
    guideTo(row.querySelector(".yes"), lang === "hi" ? "Yahan dabaiye, ya boliye: Haan" : "Tap here, or say: Yes");
    row.querySelector(".yes").onclick = () => confirmYes();
    row.querySelector(".no").onclick = () => confirmNo();
  }
  function confirmYes() {
    if (!pending) { reply(lang === "hi" ? "Koi kaam pending nahi hai. Mic dabakar boliye." : "Nothing pending. Press the mic and speak."); return; }
    const a = pending; pending = null; a();
  }
  function confirmNo() {
    pending = null;
    reply(lang === "hi" ? "Theek hai, nahi kiya. Kuch aur boliye." : "Okay, cancelled. Say something else.");
  }
  function reply(text, html) {
    card(html || `<p>${text}</p>`); speak(text);
  }

  function handle(raw) {
    userBubble(raw);
    const c = parseCommand(raw);
    const hi = lang === "hi";
    switch (c.intent) {
      case "confirm_yes": return confirmYes();
      case "confirm_no": return confirmNo();
      case "greet": return reply(hi ? "Namaste! Mic dabakar boliye, kya karna hai?" : "Hello! Press the mic and tell me what to do.");
      case "thanks": return reply(hi ? "Koi baat nahi, yehi mera kaam hai." : "You are welcome.");
      case "who": return reply(hi ? "Main VoiceSaathi hu. Aap boliye, main kaam kar dunga — message, saaman, gaana, call, sab." : "I am VoiceSaathi. You speak, I do the work — messages, shopping, songs, calls, everything.");
      case "sos": {
        const el = card(`<h2>🆘 ${hi ? "Madad" : "Help"}</h2><p>${hi ? "Ghabraiye mat. Neeche wala bada button dabaiye, parivaar ko call lagega." : "Do not worry. Tap the big button to call family."}</p>
          <div class="actions"><a class="open" href="tel:112">📞 112 ${hi ? "Emergency" : "Emergency"}</a></div>`);
        speak(hi ? "Madad ke liye bada button dabaiye." : "Tap the big button for help.");
        guideTo(el.querySelector("a"), hi ? "Yahan dabaiye" : "Tap here"); return;
      }
      case "time": {
        const now = new Date().toLocaleTimeString(hi ? "hi-IN" : "en-IN", { hour: "numeric", minute: "2-digit" });
        return reply(hi ? `Abhi samay hai ${now}` : `The time is ${now}`);
      }
      case "date": {
        const d = new Date().toLocaleDateString(hi ? "hi-IN" : "en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
        return reply(hi ? `Aaj ${d} hai` : `Today is ${d}`);
      }
      case "weather": return weather();
      case "message": {
        const who = c.contact || (hi ? "kisko?" : "whom?");
        const text = c.text || (hi ? "Main ghar aa raha hu" : "I am coming home");
        const el = card(`<h2>💬 ${hi ? "Message ready hai" : "Message ready"}</h2>
          <p><b>${hi ? "Kisko" : "To"}:</b> ${who}</p><p><b>${hi ? "Message" : "Message"}:</b> "${text}"</p>
          <p class="small">${hi ? "Haan bolne par WhatsApp khulega, message likha milega. Bhejna aapke haath me rahega." : "On Yes, WhatsApp opens with the message typed. Sending stays in your hands."}</p>`);
        speak(hi ? `${who} ko message: ${text}. Bheju? Haan boliye.` : `Message to ${who}: ${text}. Shall I send? Say yes.`);
        askHaan(el, () => {
          reply(hi ? "Neeche wala hara button dabaiye, WhatsApp khul jayega, message likha milega. Phir bhejne wala button dabaiye."
                   : "Tap the green button below, WhatsApp opens with your message typed. Then tap send.",
            `<h2>💬 ${who}</h2><p>"${text}"</p>
             <div class="actions"><a class="open" target="_blank" href="https://wa.me/?text=${encodeURIComponent(text)}">WhatsApp par bhejo</a></div>`);
        }); return;
      }
      case "call": {
        const who = c.contact || c.number || (hi ? "number boliye" : "say the number");
        const el = card(`<h2>📞 ${hi ? "Call ready hai" : "Call ready"}</h2><p><b>${who}</b></p>
          <p class="small">${hi ? "Haan bolne par phone ka dialer khulega." : "On Yes, the phone dialer opens."}</p>`);
        speak(hi ? `${who} ko call karu? Haan boliye.` : `Call ${who}? Say yes.`);
        askHaan(el, () => { if (c.number) location.href = "tel:" + c.number; reply(hi ? "Dialer khul raha hai." : "Opening dialer."); });
        return;
      }
      case "shop": return shop(c);
      case "youtube": {
        const el = card(`<h2>🎵 ${hi ? "Gaana / Video" : "Song / Video"}</h2><p>"${c.query}"</p>`);
        speak(hi ? `${c.query} lagau? Haan boliye.` : `Play ${c.query}? Say yes.`);
        askHaan(el, () => {
          window.open("https://www.youtube.com/results?search_query=" + encodeURIComponent(c.query), "_blank");
          reply(hi ? "YouTube khul gaya hai. Pehle video par dabaiye." : "YouTube is open. Tap the first video.");
        }); return;
      }
      case "bill": {
        const amt = 640; // sample
        const el = card(`<h2>🧾 ${c.kind}</h2><p>${hi ? "Is mahine ka bill" : "This month's bill"}: <b>₹${amt}</b> <span class="sample">(SAMPLE ${hi ? "data" : "data"})</span></p>
          <p class="small">${hi ? "Asli bill app se judne par asli rakam dikhegi. PIN/OTP main kabhi nahi mangunga." : "Real amount shows when connected to the real bill app. I never ask for PIN/OTP."}</p>`);
        speak(hi ? `${c.kind} bill ${amt} rupaye hai, ye sample data hai.` : `${c.kind} bill is ${amt} rupees, sample data.`);
        return;
      }
      case "reminder": {
        const saved = JSON.parse(localStorage.getItem("vs-reminders") || "[]");
        saved.push({ what: c.what, at: new Date().toISOString() });
        localStorage.setItem("vs-reminders", JSON.stringify(saved));
        return reply(hi ? `Yaad rakh liya: ${c.what}` : `Reminder saved: ${c.what}`);
      }
      case "pin_refuse":
        return reply(hi ? "PIN ya OTP kisi ko mat bataiye, mujhe bhi nahi. Bank kabhi nahi mangta. Ye dhokha ho sakta hai." : "Never tell PIN or OTP to anyone, not even me. Banks never ask. This can be fraud.");
      case "pay_prepare": {
        const el = card(`<h2>💸 ${hi ? "Payment taiyaar hai" : "Payment prepared"}</h2>
          <p>${c.contact || ""} ${c.amount ? "₹" + c.amount : ""}</p>
          <p class="small">${hi ? "Aakhri step aap khud karenge — fingerprint ya apna PIN apne phone par. Main PIN nahi mangunga." : "Last step is yours — fingerprint or your PIN on your phone. I never ask for PIN."}</p>`);
        speak(hi ? "Payment taiyaar hai. Aakhri step aapka hai." : "Payment prepared. The last step is yours.");
        return;
      }
      case "news":
        return reply(hi ? "Aaj ki khabar ke liye neeche dabaiye." : "Tap below for today's news.",
          `<h2>📰 ${hi ? "Khabar" : "News"}</h2><div class="actions"><a class="open" target="_blank" href="https://news.google.com/?hl=${hi ? "hi" : "en-IN"}">${T[lang].open}</a></div>`);
      case "photo":
        return reply(hi ? "Photo dhundh raha hu." : "Finding the photo.",
          `<h2>🖼️ ${hi ? "Photo" : "Photo"}</h2><p>"${c.query}"</p><div class="actions"><a class="open" target="_blank" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(c.query)}">${T[lang].open}</a></div>`);
      case "question": case "unknown": default: return answer(c.query || raw);
    }
  }

  function shop(c) {
    const hi = lang === "hi";
    const entry = c.key ? CATALOG[c.key] : null;
    if (!entry) {
      const q = encodeURIComponent(c.item);
      const el = card(`<h2>🛒 ${c.item}</h2><p>${hi ? "Ye saaman dhundh raha hu. Daam app me dikhega." : "Searching for this item. Price shows in the app."}</p>
        <div class="actions"><a class="open" target="_blank" href="https://www.google.com/search?q=${q}+buy+online">${T[lang].open}</a></div>`);
      speak(hi ? `${c.item} dhundh diya hai.` : `Found ${c.item}.`); return;
    }
    const offers = [...entry.offers].sort((a, b) => (a[1] + a[2]) - (b[1] + b[2]));
    const best = offers[0];
    const rows = offers.map((o, i) =>
      `<div class="price-row ${i === 0 ? "best" : ""}"><span>${o[0]} ${i === 0 ? '<span class="badge">SABSE SASTA</span>' : ""}<br><span class="small">${hi ? "Delivery" : "Delivery"} ₹${o[2]}</span></span><b>₹${o[1] + o[2]}</b></div>`).join("");
    const el = card(`<h2>🛒 ${entry.label}</h2>${rows}
      <p class="sample">⚠️ SAMPLE ${hi ? "daam hai — asli daam app judne par dikhega" : "prices — real prices show when apps are connected"}</p>`);
    speak(hi ? `${entry.label} sabse sasta ${best[0]} par hai, kul ${best[1] + best[2]} rupaye, sample daam. Cart me dalu? Haan boliye.`
             : `${entry.label} is cheapest on ${best[0]}, total ${best[1] + best[2]} rupees, sample price. Add to cart? Say yes.`);
    askHaan(el, () => {
      const q = encodeURIComponent(entry.label.split("/")[0].trim());
      reply(hi ? `Cart taiyaar hai: ${entry.label}, ${best[0]}, ₹${best[1] + best[2]} (sample). Neeche dabaiye, Blinkit khul jayega. Order ka aakhri button aap dabayenge.`
               : `Cart ready: ${entry.label}, ${best[0]}, ₹${best[1] + best[2]} (sample). Tap below to open Blinkit. You tap the final order button.`,
        `<h2>🛒 ${entry.label}</h2><p>${best[0]} — ₹${best[1] + best[2]} (sample)</p>
         <div class="actions"><a class="open" target="_blank" href="https://blinkit.com/s/?q=${q}">Blinkit kholo</a>
         <a class="open" target="_blank" href="https://www.zeptonow.com/search?query=${q}">Zepto kholo</a></div>`);
    });
  }

  async function weather() {
    const hi = lang === "hi";
    try {
      const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=19.16&longitude=73.0&current=temperature_2m,weather_code&timezone=Asia%2FKolkata");
      const j = await r.json();
      const temp = Math.round(j.current.temperature_2m);
      reply(hi ? `Navi Mumbai me abhi ${temp} degree hai.` : `It is ${temp} degrees in Navi Mumbai now.`);
    } catch (e) {
      reply(hi ? "Mausam abhi nahi mil raha, internet check kijiye. Baki kaam offline bhi chalega." : "Weather unavailable, check internet. Other work runs offline too.");
    }
  }

  async function answer(q) {
    const hi = lang === "hi";
    const el = card(`<h2>💡 ${hi ? "Jawab dhundh raha hu" : "Finding answer"}</h2><p>"${q}"</p>`);
    try {
      const title = encodeURIComponent(q.replace(/^(kya hai|what is|kaun hai|who is)\s+/i, ""));
      const r = await fetch(`https://${hi ? "hi" : "en"}.wikipedia.org/api/rest_v1/page/summary/${title}`);
      if (r.ok) {
        const j = await r.json();
        if (j.extract) { el.innerHTML = `<h2>💡 ${j.title}</h2><p>${j.extract}</p><p class="small">Source: Wikipedia</p>`; speak(j.extract.slice(0, 220)); return; }
      }
      throw new Error("no summary");
    } catch (e) {
      el.innerHTML = `<h2>💡 ${hi ? "Ye raha jawab" : "Here it is"}</h2><p>"${q}"</p>
        <div class="actions"><a class="open" target="_blank" href="https://www.google.com/search?q=${encodeURIComponent(q)}">${T[lang].open}</a></div>`;
      speak(hi ? "Jawab khol diya hai, bade button par dabaiye." : "Answer opened, tap the big button.");
      guideTo(el.querySelector("a"), hi ? "Yahan dabaiye" : "Tap here");
    }
  }

  /* Voice input */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  micBtn.onclick = () => {
    if (!SR) { reply(lang === "hi" ? "Is browser me mic nahi chal raha. Neeche likh kar bhejiye, ya Chrome kholiye." : "Mic not supported here. Type below, or open Chrome."); return; }
    const rec = new SR();
    rec.lang = lang === "hi" ? "hi-IN" : "en-IN"; rec.interimResults = false;
    micBtn.classList.add("listening");
    document.getElementById("micLabel").textContent = T[lang].listening;
    rec.onresult = e => handle(e.results[0][0].transcript);
    rec.onerror = () => reply(lang === "hi" ? "Sunai nahi diya. Mic dabakar phir boliye." : "Did not hear. Press mic and speak again.");
    rec.onend = () => { micBtn.classList.remove("listening"); document.getElementById("micLabel").textContent = T[lang].mic; };
    rec.start();
  };

  document.getElementById("typeForm").onsubmit = e => {
    e.preventDefault();
    const v = document.getElementById("typeInput").value.trim();
    if (v) { handle(v); document.getElementById("typeInput").value = ""; }
  };

  function applyLang() {
    document.getElementById("tagline").textContent = T[lang].tag;
    document.getElementById("welcomeTitle").textContent = T[lang].welcome;
    document.getElementById("welcomeText").textContent = T[lang].wtext;
    document.getElementById("micLabel").textContent = T[lang].mic;
    const ex = document.getElementById("examples"); ex.innerHTML = "";
    T[lang].examples.forEach(x => {
      const b = document.createElement("button"); b.textContent = "🎤 " + x;
      b.onclick = () => handle(x); ex.appendChild(b);
    });
    localStorage.setItem("vs-lang", lang);
  }
  document.getElementById("langBtn").onclick = () => { lang = lang === "hi" ? "en" : "hi"; applyLang(); };
  applyLang();
  setTimeout(() => guideTo(micBtn, lang === "hi" ? "Ye mic dabaiye aur boliye" : "Press this mic and speak"), 600);

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}
