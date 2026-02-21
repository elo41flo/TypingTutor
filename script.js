// 1. Bibliothèque de textes longs
const texts = {
    germinal: "C'était, dans la plaine rase, sous la nuit sans étoiles, d'une l'obscurité et d'une épaisseur d'encre. La Voreux commençait à sortir du noir. Étienne, qui s'était approché, regardait les installations. C'était un puits de mine, avec ses bâtiments de briques, ses hangars, sa haute cheminée dont la fumée montait toute droite dans l'air calme. On n'entendait que le halètement de la machine, ce bruit de pompe qui semblait être la respiration même du colosse de fer caché là. Les ouvriers arrivaient, des ombres muettes glissant sur le sol gelé, tous se dirigeaient vers la gueule du monstre qui allait les engloutir pour la journée.",
    
    philosophie: "Il n'y a qu'un problème philosophique vraiment sérieux : c'est le suicide. Juger que la vie vaut ou ne vaut pas la peine d'être vécue, c'est répondre à la question fondamentale de la philosophie. Le reste, si le monde a trois dimensions, si l'esprit a neuf ou douze catégories, vient ensuite. Ce sont des jeux ; il faut d'abord répondre. On ne voit jamais personne mourir pour l'argument ontologique. Galilée, qui tenait une vérité scientifique d'importance, s'en dédit le plus aisément du monde dès qu'elle mit sa vie en péril. Dans un sens, il eut raison.",

    code_manifesto: "Coder n'est pas simplement écrire des instructions pour une machine. C'est structurer sa propre pensée pour la rendre compréhensible par autrui. Un bon développeur écrit du code pour les humains, pas pour les processeurs. La propreté du code est le reflet de la clarté de l'esprit. Chaque fonction doit avoir une responsabilité unique, chaque variable un nom qui porte son sens. Dans le flux du développement, la simplicité est la sophistication suprême. Refactoriser, c'est s'excuser auprès de son futur soi pour les raccourcis pris aujourd'hui.",

    perso: "Je me sens seule, mal. Je ne sais pas ce qui m'arrive, les médecins appellent ça un trouble borderline, moi j'appelle ça un trouble de l'enfer. Quelque chose comme ça ne devrait jamais avoir un nom aussi sage. C'est quelque chose qui fait peur, un peu comme un cauchemar quand on est enfant. On a peur. On n'a pas envie de rester seul face à ce truc là. On appelle au secours, mais personne ne nous entend. AU SECOURS ! Vous voyez ? Personne n'entend. Ou peut-être qu'ils font semblant de ne rien entendre... Peut-être qu'eux aussi ils sont effrayés... Pourquoi est-ce à moi qui suis déjà victime, d'être encore une fois victime ?"
};

// 2. Éléments du DOM
const textDisplay = document.getElementById('text-display');
const hiddenInput = document.getElementById('hidden-input');
const chooser = document.getElementById('source-chooser');
const wpmDisplay = document.getElementById('wpm');
const accuracyDisplay = document.getElementById('accuracy');
const errorsDisplay = document.getElementById('errors');
const timerDisplay = document.getElementById('timer');

// 3. Variables de contrôle
let currentText = "";
let startTime = null;
let isTyping = false;
let isFinished = false;
let timerDuration = 60;
let interval = null;

// 4. Lancement d'une session
function initGame(text) {
    clearInterval(interval);
    textDisplay.innerHTML = ""; 
    hiddenInput.value = "";
    hiddenInput.disabled = false;
    currentText = text;
    startTime = null;
    isTyping = false;
    isFinished = false;
    
    // Stats à zéro
    wpmDisplay.innerText = "0";
    accuracyDisplay.innerText = "100";
    errorsDisplay.innerText = "0";
    timerDisplay.innerText = timerDuration;

    // Génération des spans pour chaque lettre
    text.split('').forEach(char => {
        const span = document.createElement('span');
        span.innerText = char;
        span.classList.add('char');
        textDisplay.appendChild(span);
    });

    // On place le curseur sur la première lettre
    if (textDisplay.firstChild) textDisplay.firstChild.classList.add('current');
}

// 5. Logique de saisie (Synchronisée avec Backspace)
hiddenInput.addEventListener('input', () => {
    if (isFinished) return;

    // Déclenchement du chrono à la première lettre
    if (!isTyping && hiddenInput.value.length > 0) {
        isTyping = true;
        startTime = new Date();
        startCountdown();
    }

    const characters = textDisplay.querySelectorAll('.char');
    const userInput = hiddenInput.value.split('');
    let errorsCount = 0;

    // On recalcule tout le texte à chaque frappe pour gérer le backspace proprement
    characters.forEach((charSpan, index) => {
        const typedChar = userInput[index];

        // Reset des classes
        charSpan.classList.remove('correct', 'wrong', 'typed', 'current');

        if (typedChar == null) {
            // Lettre pas encore atteinte : on met le curseur sur la position actuelle
            if (index === userInput.length) charSpan.classList.add('current');
        } else {
            // Lettre tapée : on ajoute la classe 'typed' pour le grisé CSS
            charSpan.classList.add('typed');
            if (typedChar === charSpan.innerText) {
                charSpan.classList.add('correct');
            } else {
                charSpan.classList.add('wrong');
                errorsCount++;
            }
        }
    });

    // Mise à jour des statistiques en temps réel
    if (userInput.length > 0) {
        const now = new Date();
        const timeElapsedMin = (now - startTime) / 60000;
        
        // Calcul WPM : (caractères / 5) / temps en minutes
        const wpm = Math.round((userInput.length / 5) / timeElapsedMin);
        
        // Calcul Précision : (total - erreurs) / total
        const accuracy = Math.round(((userInput.length - errorsCount) / userInput.length) * 100);
        
        wpmDisplay.innerText = wpm > 0 ? wpm : 0;
        accuracyDisplay.innerText = accuracy > 0 ? accuracy : 0;
        errorsDisplay.innerText = errorsCount;
    }

    // --- CONDITION D'ARRÊT NET ---
    // Si on a atteint la fin du texte, on fige tout immédiatement
    if (userInput.length >= currentText.length) {
        isFinished = true;
        clearInterval(interval);
        finishGame();
    }
});

// 6. Gestion du chronomètre (Compte à rebours)
function startCountdown() {
    interval = setInterval(() => {
        if (isFinished) {
            clearInterval(interval);
            return;
        }

        const now = new Date();
        const elapsedSeconds = Math.floor((now - startTime) / 1000);
        const remaining = timerDuration - elapsedSeconds;

        if (remaining <= 0) {
            timerDisplay.innerText = "0";
            isFinished = true;
            clearInterval(interval);
            finishGame();
        } else {
            timerDisplay.innerText = remaining;
        }
    }, 1000);
}

// 7. Écran de fin
function finishGame() {
    const finalWpm = wpmDisplay.innerText;
    const finalAcc = accuracyDisplay.innerText;
    hiddenInput.disabled = true; 
    
    // Remplacement du texte par l'écran de score
    textDisplay.innerHTML = `
        <div class="result-screen">
            <h2>Session terminée !</h2>
            <div class="big-stats">
                <p>🚀 <strong>${finalWpm}</strong> MPM</p>
                <p>🎯 <strong>${finalAcc}%</strong> Précision</p>
            </div>
            <button onclick="location.reload()" class="btn-retry">Recommencer</button>
        </div>
    `;
}

// 8. Gestion des clics et focus
chooser.addEventListener('click', (e) => e.stopPropagation());

chooser.addEventListener('change', (e) => {
    const content = texts[e.target.value];
    if (content) {
        initGame(content);
        // Timeout pour laisser le menu se refermer avant de focus
        setTimeout(() => hiddenInput.focus(), 100);
    }
});

// Force le focus sur l'input au clic sur la page pour capturer le clavier
document.addEventListener('click', () => {
    if (!isFinished) hiddenInput.focus();
});

// Raccourci Echap pour restart
document.addEventListener('keydown', (e) => {
    if (e.key === "Escape") {
        location.reload();
    }
});