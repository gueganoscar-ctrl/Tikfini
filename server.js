const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { WebcastPushConnection } = require('tiktok-live-connector');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Sert les fichiers du dossier "public" (ton interface visuelle)
app.use(express.static('public'));

// --- CONFIGURATION TIKTOK ---
// REMPLACE CECI PAR TON PSEUDO TIKTOK (sans le @)
let tiktokUsername = "ton_pseudo_tiktok"; 

let tiktokLiveConnection = new WebcastPushConnection(tiktokUsername);

// Connexion au live TikTok
tiktokLiveConnection.connect().then(state => {
    console.log(`Connecté au live de ${state.roomId}`);
}).catch(err => {
    console.error('Erreur de connexion (Le live est-il allumé ?) :', err);
});

// Écoute des Cadeaux (Pièces pour ton enchère)
tiktokLiveConnection.on('gift', data => {
    // Évite de spammer si le cadeau est un combo (ex: 10 roses envoyées d'un coup)
    if (data.giftType === 1 && !data.repeatEnd) {
        return;
    }
    
    console.log(`${data.uniqueId} a envoyé ${data.diamondCount} pièces`);
    
    // Envoie l'information à la page web
    io.emit('tiktok-gift', {
        user: data.uniqueId,
        giftName: data.giftName,
        coins: data.diamondCount,
        avatar: data.profilePictureUrl
    });
});

// Écoute des Likes
tiktokLiveConnection.on('like', data => {
    io.emit('tiktok-like', {
        user: data.uniqueId,
        likes: data.likeCount
    });
});

// Démarrage du serveur
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});