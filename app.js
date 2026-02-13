const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#site-nav");
const chatToggle = document.querySelector("#chat-toggle");
const chatPanel = document.querySelector("#chat-panel");
const openChatButton = document.querySelector("#open-chat");
const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const chatSubmitButton = chatForm.querySelector("button");
const chatLog = document.querySelector("#chat-log");
const cards = document.querySelectorAll(".card");
const destinationButtons = document.querySelectorAll(".choose-destination");
const recommendation = document.querySelector("#recommendation");
const preferenceForm = document.querySelector("#preference-form");
const detailTitle = document.querySelector("#detail-title");
const detailSummary = document.querySelector("#detail-summary");
const detailActivities = document.querySelector("#detail-activities");
const detailSafety = document.querySelector("#detail-safety");
const bookingForm = document.querySelector("#booking-form");
const bookingDestination = document.querySelector("#booking-destination");
const bookingResult = document.querySelector("#booking-result");
const departureDate = document.querySelector("#departure-date");
const quizForm = document.querySelector("#quiz-form");
const quizResult = document.querySelector("#quiz-result");
const revealItems = document.querySelectorAll(".reveal");

const destinationData = {
  "paris-1889": {
    summary: "Paris 1889 est ideal pour la culture, l'architecture et un voyage au risque faible.",
    activities: ["Visite guidee de la Tour Eiffel", "Salon d'arts et exposition universelle", "Balade gastronomique Belle Epoque"],
    safety: ["Tenue urbaine elegante", "Guide local recommande", "Credits temporels de niveau standard"]
  },
  cretaceous: {
    summary: "Le Cretace convient aux profils aventureux avec un budget solide et une haute tolerance au risque.",
    activities: ["Safari paleontologique securise", "Observation de faune prehistorique", "Camp scientifique avec experts"],
    safety: ["Combinaison environnementale", "Escorte tactique obligatoire", "Briefing securite niveau maximal"]
  },
  "viking-age": {
    summary: "L'ere Viking offre un bon equilibre entre exploration, histoire et immersion nordique.",
    activities: ["Navigation sur longship", "Marche artisanal scandinave", "Atelier runes et mythologie nordique"],
    safety: ["Cape thermique", "Traducteur culturel conseille", "Kit de protection interclan"]
  }
};

let selectedDestination = "";

const clearCardSelection = () => {
  cards.forEach((item) => item.classList.remove("selected"));
};

const addMessage = (text, role) => {
  const element = document.createElement("p");
  element.className = `message ${role}`;
  element.textContent = text;
  chatLog.appendChild(element);
  chatLog.scrollTop = chatLog.scrollHeight;
};

const destinationLabel = (value) => {
  if (value === "paris-1889") return "Paris 1889";
  if (value === "cretaceous") return "Cretace";
  if (value === "viking-age") return "Ere Viking";
  return value;
};

const showDestinationDetail = (destination) => {
  const data = destinationData[destination];
  if (!data) return;

  detailTitle.textContent = destinationLabel(destination);
  detailSummary.textContent = data.summary;
  detailActivities.innerHTML = data.activities.map((item) => `<li>${item}</li>`).join("");
  detailSafety.innerHTML = data.safety.map((item) => `<li>${item}</li>`).join("");
};

const setSelectedDestination = (destination) => {
  selectedDestination = destination;
  clearCardSelection();

  const activeCard = Array.from(cards).find((card) => card.dataset.destination === destination);
  if (activeCard) activeCard.classList.add("selected");

  showDestinationDetail(destination);
  bookingDestination.value = destination;
};

const toggleMenu = () => {
  nav.classList.toggle("open");
  const expanded = nav.classList.contains("open");
  menuToggle.setAttribute("aria-expanded", expanded ? "true" : "false");
};

const toggleChat = (forceOpen = null) => {
  const shouldOpen = forceOpen === null ? chatPanel.hidden : forceOpen;
  chatPanel.hidden = !shouldOpen;
  chatToggle.setAttribute("aria-expanded", shouldOpen ? "true" : "false");

  if (shouldOpen && chatLog.childElementCount === 0) {
    addMessage("Bonjour. Je suis votre agent IA. Posez une question sur Paris 1889, le Cretace ou l'ere Viking.", "bot");
  }
};

const localBotResponse = (rawInput) => {
  const input = rawInput.toLowerCase();

  if (input.includes("paris")) return destinationData["paris-1889"].summary;
  if (input.includes("cretace") || input.includes("dino")) return destinationData.cretaceous.summary;
  if (input.includes("viking")) return destinationData["viking-age"].summary;
  if (input.includes("florence")) return "Pour ce projet, Florence a ete remplacee par l'ere Viking. Je peux vous guider sur Paris 1889, le Cretace et l'ere Viking.";
  if (input.includes("risque")) return "Niveau de risque: Paris 1889 faible, ere Viking moyen, Cretace eleve.";
  if (input.includes("prix") || input.includes("tarif") || input.includes("budget")) {
    return "Tarifs indicatifs premium: Paris 1889 des 2 900 EUR/personne, ere Viking des 3 900 EUR/personne, Cretace des 7 500 EUR/personne (securite renforcee incluse).";
  }
  if (input.includes("faq") || input.includes("annulation") || input.includes("assurance")) {
    return "FAQ agence: annulation gratuite jusqu'a 72h, assurance chronologique incluse, assistance 24/7, briefing obligatoire avant chaque depart.";
  }
  if (input.includes("conseil") || input.includes("choisir") || input.includes("recommande")) {
    return "Conseil rapide: culture et confort -> Paris 1889; immersion nordique equilibree -> ere Viking; aventure intense -> Cretace.";
  }
  if (input.includes("bonjour") || input.includes("salut")) return "Bonjour. Je peux vous aider a choisir une destination selon vos preferences.";

  return "Je peux repondre sur les destinations, les prix, les conseils de choix et la FAQ de l'agence. Precisez votre question.";
};

const fetchOpenRouterResponse = async (message) => {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message,
      selectedDestination: selectedDestination ? destinationLabel(selectedDestination) : ""
    })
  });

  let payload = {};
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }

  if (!response.ok || !payload.reply) {
    throw new Error(payload.error || "API indisponible");
  }

  return payload.reply;
};

const recommendTrip = (style, budget, risk) => {
  if (risk === "high" && style === "aventure") return "Recommendation: Cretace. Profil aventure confirme, expedition immersive avec protocole de securite renforce.";
  if (style === "culture" && risk === "low") return "Recommendation: Paris 1889. Experience culturelle riche et confort optimal.";
  if (style === "mixte" || risk === "medium" || budget === "medium") return "Recommendation: Ere Viking. Bon compromis entre action, patrimoine et immersion.";
  if (budget === "low") return "Recommendation: Paris 1889. C'est l'option la plus accessible pour debuter.";
  return "Recommendation: Ere Viking. Destination polyvalente adaptee a plusieurs profils.";
};

menuToggle.addEventListener("click", toggleMenu);

chatToggle.addEventListener("click", () => toggleChat());
openChatButton.addEventListener("click", () => {
  toggleChat(true);
  chatInput.focus();
});

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;

  addMessage(text, "user");
  chatInput.value = "";
  chatInput.focus();

  chatSubmitButton.disabled = true;
  chatSubmitButton.textContent = "...";

  try {
    const reply = await fetchOpenRouterResponse(text);
    addMessage(reply, "bot");
  } catch {
    addMessage(localBotResponse(text), "bot");
  } finally {
    chatSubmitButton.disabled = false;
    chatSubmitButton.textContent = "Envoyer";
  }
});

cards.forEach((card) => {
  card.addEventListener("click", () => {
    setSelectedDestination(card.dataset.destination);
  });
});

destinationButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    const card = button.closest(".card");
    setSelectedDestination(card.dataset.destination);
    recommendation.textContent = destinationData[selectedDestination].summary;
  });
});

preferenceForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(preferenceForm);
  const style = data.get("style");
  const budget = data.get("budget");
  const risk = data.get("risk");
  const result = recommendTrip(style, budget, risk);

  recommendation.textContent = selectedDestination
    ? `${result} Destination deja selectionnee: ${destinationLabel(selectedDestination)}.`
    : result;
});

quizForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(quizForm);
  const answers = [data.get("q1"), data.get("q2"), data.get("q3"), data.get("q4")];

  if (answers.some((answer) => !answer)) {
    quizResult.textContent = "Merci de repondre aux 4 questions pour obtenir une recommandation.";
    return;
  }

  const scores = {
    "paris-1889": 0,
    cretaceous: 0,
    "viking-age": 0
  };

  answers.forEach((answer) => {
    if (scores[answer] !== undefined) scores[answer] += 1;
  });

  let bestDestination = "paris-1889";
  if (scores.cretaceous > scores[bestDestination]) bestDestination = "cretaceous";
  if (scores["viking-age"] > scores[bestDestination]) bestDestination = "viking-age";

  const explanationByDestination = {
    "paris-1889": "Votre profil privilegie la culture, les monuments et l'ambiance urbaine. Paris 1889 est la meilleure porte temporelle pour vous.",
    cretaceous: "Votre profil est tourne vers l'aventure, la nature brute et l'observation de la faune. Le Cretace est votre destination ideale.",
    "viking-age": "Votre profil recherche raffinement, heritage et art de vivre historique. L'ere Viking vous offrira une immersion noble et authentique."
  };

  const matchedChoices = answers
    .map((answer) => destinationLabel(answer))
    .join(", ");

  setSelectedDestination(bestDestination);
  recommendation.textContent = `Recommendation quiz: ${destinationLabel(bestDestination)}.`;
  quizResult.textContent = `${explanationByDestination[bestDestination]} Reponses dominantes: ${matchedChoices}.`;
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  bookingResult.classList.remove("error");

  const data = new FormData(bookingForm);
  const destination = data.get("destination");
  const date = data.get("date");
  const travelers = Number(data.get("travelers"));

  if (!destination || !date || Number.isNaN(travelers)) {
    bookingResult.textContent = "Veuillez completer tous les champs de reservation.";
    bookingResult.classList.add("error");
    return;
  }

  const selectedDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (selectedDate < today) {
    bookingResult.textContent = "La date de depart doit etre aujourd'hui ou plus tard.";
    bookingResult.classList.add("error");
    return;
  }

  if (travelers < 1 || travelers > 8) {
    bookingResult.textContent = "Le nombre de voyageurs doit etre compris entre 1 et 8.";
    bookingResult.classList.add("error");
    return;
  }

  bookingResult.textContent = `Reservation pre-validee: ${destinationLabel(destination)}, depart le ${date}, ${travelers} voyageur(s).`;
});

const revealOnScroll = () => {
  revealItems.forEach((item) => {
    const top = item.getBoundingClientRect().top;
    if (top < window.innerHeight - 80) item.classList.add("visible");
  });
};

window.addEventListener("scroll", revealOnScroll);
window.addEventListener("load", revealOnScroll);

if (departureDate) {
  const today = new Date().toISOString().split("T")[0];
  departureDate.min = today;
}
