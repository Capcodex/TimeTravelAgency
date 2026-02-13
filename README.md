# TimeTravel Agency - Webapp Interactive

Webapp interactive pour une agence fictive de voyage temporel premium.  
Le projet met en avant 3 destinations (Paris 1889, Cretace, Ere Viking), un assistant conversationnel IA, un systeme de recommandation et un quiz personnalise.

## Description

Cette application a ete realisee dans le cadre d'un projet pedagogique "TimeTravel Agency".  
Objectifs:
- Presenter des destinations temporelles via une interface immersive.
- Guider l'utilisateur avec un chatbot IA.
- Personnaliser le choix de destination.
- Simuler une reservation.

## Stack Technique

- Frontend: HTML5, CSS3, JavaScript (Vanilla)
- Backend: Node.js (serveur HTTP natif)
- IA conversationnelle: OpenRouter API (modele configurable via variable d'environnement)
- Assets medias: images et videos du projet TimeTravel precedent

## Features implementees

- Landing page immersive avec hero video.
- Navigation responsive (desktop/mobile).
- Galerie interactive de 3 destinations:
  - Paris 1889
  - Cretace
  - Ere Viking
- Fiche destination dynamique (activites + securite).
- Formulaire de personnalisation avec recommandation.
- Quiz interactif de 4 questions avec destination conseillee et explication personnalisee.
- Formulaire de reservation avec validation client.
- Chatbot widget en bas a droite:
  - ouverture/fermeture au clic,
  - style coherent (theme sombre + accents dores),
  - reponses sur destinations, prix, conseils et FAQ,
  - fallback local si API indisponible.

## Outils IA utilises (transparence)

- Generation et assistance code: Codex (GPT-5)
- Chatbot: OpenRouter API (modele par defaut: `mistralai/mistral-7b-instruct:free`)
- Visuels et videos: assets produits dans les phases precedentes du projet TimeTravel Agency

## Installation et lancement

Prerequis:
- Node.js 18+ (Node 20 recommande)

Etapes:
1. Se placer dans le dossier du projet:
   - `cd /Users/alexandremasson/Documents/Ynov/IA`
2. Copier le fichier d'environnement:
   - `cp .env.example .env`
3. Ajouter la cle API OpenRouter dans `.env`:
   - `OPENROUTER_API_KEY=...`
4. Lancer le serveur:
   - `npm start`
5. Ouvrir l'application:
   - `http://localhost:3000`

## Variables d'environnement

Fichier `.env`:
- `OPENROUTER_API_KEY`: cle API OpenRouter
- `OPENROUTER_MODEL`: modele OpenRouter (optionnel)
- `PORT`: port local (defaut `3000`)
- `SITE_URL`: URL locale (defaut `http://localhost:3000`)
- `SITE_NAME`: nom de l'application

## Structure du projet

- `index.html`: structure de la webapp
- `styles.css`: style global + responsive + UI widget chatbot
- `app.js`: logique front (chat, quiz, personnalisation, reservation)
- `server.js`: serveur local + endpoint `/api/chat` vers OpenRouter
- `images/`: assets visuels des destinations
- `videos/`: assets video des destinations

## Credits

- API IA: OpenRouter
- Modele IA (defaut): Mistral 7B Instruct (free tier via OpenRouter)
- Assets: contenus internes du projet TimeTravel Agency (projets precedents)
- Outil d'assistance de developpement: Codex

## Licence

Projet pedagogique - usage academique (M1/M2 Digital & IA).
