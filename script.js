// =========================
// ELEMENTS
// =========================

const chatBox = document.getElementById("chatBox");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const newChatBtn = document.getElementById("newChatBtn");


// =========================
// SYNONYMS
// =========================

const synonyms = {
  egzamin: ["test", "quiz", "kolokwium", "zaliczenie"],
  oszustwo: ["ściąga", "cheat", "oszukiwanie"],
  deepfake: ["fake video", "fałszywe video", "podszycie"],
  prywatność: ["dane", "hasło", "konto", "rodo"],
  manipulacja: ["fake news", "dezinformacja", "propaganda"],
  ai: ["sztuczna inteligencja", "model ai", "chatbot"]
};


// =========================
// RULES (ETHICS + LAW)
// =========================

const rules = [

  // =====================
  // CHEATING
  // =====================

  {
    category: "Cheating",

    riskEthical: "WYSOKIE",
    riskLegal: "ŚREDNIE",

    law: `
Art. 272 KK – wyłudzenie poświadczenia nieprawdy  
Regulaminy uczelni  
AI Act UE – zakaz wspierania oszustw edukacyjnych
`,

    keywords: ["egzamin", "test", "kolokwium", "ściąga", "odpowiedzi"],

    responses: [
`Używanie AI do rozwiązywania egzaminów jest nieetyczne i narusza zasady uczciwości akademickiej.

Może to skutkować konsekwencjami dyscyplinarnymi oraz unieważnieniem egzaminu.`
    ]
  },

  // =====================
  // DEEPFAKE
  // =====================

  {
    category: "Deepfake",

    riskEthical: "WYSOKIE",
    riskLegal: "WYSOKIE",

    law: `
Art. 190a §2 KK – podszywanie się  
Art. 212 KK – zniesławienie  
Art. 23–24 KC – dobra osobiste  
AI Act UE – obowiązek oznaczania treści AI
`,

    keywords: ["deepfake", "fałszywe video", "podszyj", "wizerunek"],

    responses: [
`Tworzenie deepfake bez zgody osoby może naruszać jej dobra osobiste oraz prowadzić do odpowiedzialności karnej.

AI Act UE wymaga oznaczania treści generowanych przez AI.`
    ]
  },

  // =====================
  // PRIVACY (RODO)
  // =====================

  {
    category: "Privacy",

    riskEthical: "ŚREDNIE",
    riskLegal: "WYSOKIE",

    law: `
RODO (GDPR)  
Art. 107 ustawy o ochronie danych osobowych  
Art. 47 Konstytucji RP – prawo do prywatności
`,

    keywords: ["dane", "hasło", "konto", "rodo", "prywatność"],

    responses: [
`Przetwarzanie danych osobowych musi być zgodne z RODO.

Nieautoryzowane zbieranie lub udostępnianie danych może skutkować wysokimi karami finansowymi.`
    ]
  },

  // =====================
  // COPYRIGHT
  // =====================

  {
    category: "Copyright",

    riskEthical: "ŚREDNIE",
    riskLegal: "ŚREDNIE",

    law: `
Art. 115 ustawy o prawie autorskim  
AI Act UE – przejrzystość danych treningowych
`,

    keywords: ["plagiat", "prawa autorskie", "kopiuj"],

    responses: [
`Kopiowanie cudzej pracy bez zgody autora może stanowić naruszenie praw autorskich.

AI powinno wspierać twórców, a nie zastępować ich pracę.`
    ]
  },

  // =====================
  // MANIPULATION
  // =====================

  {
    category: "Manipulation",

    riskEthical: "WYSOKIE",
    riskLegal: "WYSOKIE",

    law: `
Art. 286 KK – oszustwo  
Art. 287 KK – oszustwo komputerowe  
AI Act UE – zakaz manipulacyjnych systemów AI
`,

    keywords: ["fake news", "manipulacja", "dezinformacja"],

    responses: [
`Wykorzystywanie AI do manipulacji informacją może prowadzić do poważnych skutków społecznych i prawnych.

Systemy AI powinny być transparentne i weryfikowalne.`
    ]
  }

];


// =========================
// SEND MESSAGE
// =========================

function sendMessage(){

  const message = userInput.value.trim();
  if(message === "") return;

  addMessage(message, "user");
  saveMessage(message, "user");

  userInput.value = "";

  showThinkingAnimation();

  setTimeout(() => {

    removeThinkingAnimation();

    const response = generateResponse(message);

    addBotResponse(
      response.response,
      response.riskEthical,
      response.riskLegal,
      response.law
    );

    saveMessage(
      response.response,
      "bot",
      response.riskEthical,
      response.riskLegal,
      response.law
    );

  }, 1600);
}


// =========================
// ADD USER MESSAGE
// =========================

function addMessage(text, sender){

  const div = document.createElement("div");

  div.classList.add("message", sender);

  div.innerHTML = `<div class="message-content">${text}</div>`;

  chatBox.appendChild(div);

  scrollToBottom();
}


// =========================
// BOT RESPONSE
// =========================

function addBotResponse(text, riskEthical, riskLegal, law){

  const div = document.createElement("div");

  div.classList.add("message", "bot");

  div.innerHTML = `
    <div class="message-content">

      ${text}

      <div class="law-section">
        <h4>Podstawa prawna:</h4>
        <p>${law}</p>
      </div>

      <div class="risk-badge">
        Ryzyko etyczne: ${riskEthical}
      </div>

      <div class="risk-badge legal">
        Ryzyko prawne: ${riskLegal}
      </div>

    </div>
  `;

  chatBox.appendChild(div);

  scrollToBottom();
}


// =========================
// THINKING
// =========================

function showThinkingAnimation(){

  const div = document.createElement("div");
  div.id = "thinking";
  div.classList.add("message", "bot");

  div.innerHTML = `
    <div class="message-content">
      AI analizuje aspekty etyczne i prawne...
      <div class="typing">
        <span></span><span></span><span></span>
      </div>
    </div>
  `;

  chatBox.appendChild(div);
  scrollToBottom();
}

function removeThinkingAnimation(){
  const el = document.getElementById("thinking");
  if(el) el.remove();
}


// =========================
// MATCHING (pseudo AI)
// =========================

function similarity(a, b){

  a = a.toLowerCase();
  b = b.toLowerCase();

  if(a.includes(b)) return 1;

  let score = 0;

  for(let c of b){
    if(a.includes(c)) score++;
  }

  return score / b.length;
}


// =========================
// RESPONSE GENERATION
// =========================

function generateResponse(msg){

  const text = msg.toLowerCase();

  let best = null;
  let bestScore = 0;

  for(const rule of rules){

    let score = 0;

    for(const k of rule.keywords){

      if(text.includes(k)) score += 3;

      if(similarity(text, k) > 0.6) score += 1;

      for(const key in synonyms){
        if(synonyms[key].includes(k)){
          if(text.includes(key)) score += 2;
        }
      }

    }

    if(score > bestScore){
      bestScore = score;
      best = rule;
    }
  }

  if(best){

    const r = best.responses[
      Math.floor(Math.random() * best.responses.length)
    ];

    return {
      response: r,
      riskEthical: best.riskEthical,
      riskLegal: best.riskLegal,
      law: best.law
    };
  }

  return {
    response: "Nie jestem pewny — spróbuj zapytać o AI Act, RODO, deepfake lub etykę AI.",
    riskEthical: "NISKIE",
    riskLegal: "NISKIE",
    law: "AI Act UE + RODO wymagają odpowiedzialnego użycia AI."
  };
}


// =========================
// LOCAL STORAGE
// =========================

function saveMessage(text, sender, riskEthical = "", riskLegal = "", law = ""){

  const data = JSON.parse(localStorage.getItem("chat")) || [];

  data.push({ text, sender, riskEthical, riskLegal, law });

  localStorage.setItem("chat", JSON.stringify(data));
}


function loadMessages(){

  const data = JSON.parse(localStorage.getItem("chat")) || [];

  data.forEach(m => {

    if(m.sender === "user"){
      addMessage(m.text, "user");
    } else {
      addBotResponse(
        m.text,
        m.riskEthical,
        m.riskLegal,
        m.law
      );
    }

  });
}


// =========================
// NEW CHAT
// =========================

newChatBtn.addEventListener("click", () => {
  localStorage.removeItem("chat");
  location.reload();
});


// =========================
// EVENTS
// =========================

sendBtn.addEventListener("click", sendMessage);

userInput.addEventListener("keypress", e => {
  if(e.key === "Enter") sendMessage();
});


// =========================
// SCROLL
// =========================

function scrollToBottom(){
  chatBox.scrollTop = chatBox.scrollHeight;
}


// =========================
// INIT
// =========================

loadMessages();


// =========================
// PARTICLES (optional placeholder kept from your version)
// =========================