// Banco de retos para proponer al docente en «Crear retos» (/teacher/bank): 10 WebQuests de 2 semanas
// con 3 actividades cada una, para Klasse 3. Textos muy cortos: título y 3 pasos de pocas palabras.
// Es el contenido de partida. Lo que los docentes editan, crean o quitan se guarda aparte
// (services/challenge_bank.js), así que siempre se puede volver al original.
const t = (es, de, en) => ({ es, de, en });

const LINKS = {
    'CodeSpark': 'https://codespark.com',
    'Kodable': 'https://www.kodable.com',
    'Interland': 'https://beinternetawesome.withgoogle.com/es-419_all/interland',
    'Canva': 'https://www.canva.com',
    'OneNote': 'https://www.onenote.com',
    'Minecraft Education': 'https://education.minecraft.net'
};

const QUESTS = [
    { n: 1, emoji: '📔', weeks: '1-2', title: t('Mi primer diario digital', 'Mein erstes digitales Tagebuch', 'My first digital diary') },
    { n: 2, emoji: '🔑', weeks: '3-4', title: t('Mi llave secreta y mi avatar', 'Mein Geheimschlüssel und mein Avatar', 'My secret key and my avatar') },
    { n: 3, emoji: '🕵️', weeks: '5-6', title: t('Detectives de flechas', 'Pfeil-Detektive', 'Arrow detectives') },
    { n: 4, emoji: '🤝', weeks: '7-8', title: t('Construyendo juntos', 'Wir bauen zusammen', 'Building together') },
    { n: 5, emoji: '💛', weeks: '9-10', title: t('Amigos amables en internet', 'Nette Freunde im Internet', 'Kind friends online') },
    { n: 6, emoji: '🌳', weeks: '11-12', title: t('Guardianes de la naturaleza', 'Wächter der Natur', 'Guardians of nature') },
    { n: 7, emoji: '✏️', weeks: '13-14', title: t('Dibujando con bloques', 'Zeichnen mit Blöcken', 'Drawing with blocks') },
    { n: 8, emoji: '🐞', weeks: '15-16', title: t('Cazadores de errores', 'Fehlerjäger', 'Bug hunters') },
    { n: 9, emoji: '🔁', weeks: '17-18', title: t('La magia de repetir', 'Die Magie der Wiederholung', 'The magic of repeating') },
    { n: 10, emoji: '🎉', weeks: '19-20', title: t('¡Gran feria de juegos!', 'Großes Spielefest!', 'Big games fair!') }
];

// [WebQuest, tipo, herramienta, emoji, competencias KMK, título, pasos, enlace propio]
// tipo: medienpass | codigo | minecraft
const ROWS = [
    [1, 'medienpass', 'OneNote', '📓', [1], t('Conoce OneNote', 'Lerne OneNote kennen', 'Meet OneNote'),
        [t('Escribe tu nombre', 'Schreibe deinen Namen', 'Type your name'), t('Cambia el color', 'Ändere die Farbe', 'Change the colour'), t('Dibuja un símbolo', 'Zeichne ein Symbol', 'Draw a symbol')]],
    [1, 'codigo', 'CodeSpark', '👣', [], t('Primeros pasos de los Foos', 'Erste Schritte der Foos', 'First steps of the Foos'),
        [t('Arrastra los bloques', 'Ziehe die Blöcke', 'Drag the blocks'), t('Haz caminar al Foo', 'Lass den Foo laufen', 'Make the Foo walk'), t('Atrapa el premio', 'Hol dir den Preis', 'Catch the prize')]],
    [1, 'minecraft', 'Minecraft Education', '🏫', [], t('Paseo por el colegio', 'Rundgang durch die Schule', 'A walk around school'),
        [t('Camina y salta', 'Laufe und springe', 'Walk and jump'), t('Mira a tu alrededor', 'Schau dich um', 'Look around'), t('No rompas bloques', 'Mach keine Blöcke kaputt', 'Do not break blocks')]],

    [2, 'medienpass', 'Canvas', '🔑', [2], t('Mi llave secreta', 'Mein Geheimschlüssel', 'My secret key'),
        [t('Tu contraseña es secreta', 'Dein Passwort ist geheim', 'Your password is secret'), t('No la compartas', 'Teile es nicht', 'Do not share it'), t('Elige tu avatar', 'Wähle deinen Avatar', 'Choose your avatar')]],
    [2, 'codigo', 'Code.org', '🐑', [], t('Minecraft: El Aventurero', 'Minecraft: Der Abenteurer', 'Minecraft: The Adventurer'),
        [t('Usa las flechas', 'Benutze die Pfeile', 'Use the arrows'), t('Guía a la ovejita', 'Führe das Schaf', 'Guide the sheep'), t('Corta la madera', 'Schlage das Holz', 'Chop the wood')], 'https://studio.code.org/s/mc'],
    [2, 'minecraft', 'Minecraft Education', '🧰', [], t('El cofre de los secretos', 'Die Truhe der Geheimnisse', 'The chest of secrets'),
        [t('Abre un cofre', 'Öffne eine Truhe', 'Open a chest'), t('Guarda un libro', 'Lege ein Buch hinein', 'Put a book inside'), t('¿Qué datos guardas tú?', 'Welche Daten schützt du?', 'Which details do you protect?')]],

    [3, 'codigo', 'Kodable', '🧭', [], t('Planeta Smeeborg', 'Planet Smeeborg', 'Planet Smeeborg'),
        [t('Mira el laberinto', 'Schau das Labyrinth an', 'Look at the maze'), t('Elige las flechas', 'Wähle die Pfeile', 'Choose the arrows'), t('Cruza sin chocar', 'Komm ohne Stoß durch', 'Cross without crashing')]],
    [3, 'codigo', 'CodeSpark', '🦘', [], t('Saltos y trucos', 'Sprünge und Tricks', 'Jumps and tricks'),
        [t('Camina', 'Laufe', 'Walk'), t('Agrega un salto', 'Füge einen Sprung hinzu', 'Add a jump'), t('¡No te caigas!', 'Fall nicht runter!', 'Do not fall!')]],
    [3, 'medienpass', 'OneNote', '🏆', [1, 2], t('Mi trofeo', 'Mein Pokal', 'My trophy'),
        [t('Resuelve el laberinto', 'Löse das Labyrinth', 'Solve the maze'), t('Toma una captura', 'Mach einen Screenshot', 'Take a screenshot'), t('Pégala en OneNote', 'Füge ihn in OneNote ein', 'Paste it in OneNote')]],

    [4, 'medienpass', 'Canvas', '✋', [2], t('Reglas para hablar', 'Gesprächsregeln', 'Rules for talking'),
        [t('Levanta la mano', 'Hebe die Hand', 'Raise your hand'), t('Espera tu turno', 'Warte, bis du dran bist', 'Wait for your turn'), t('Escribe un saludo', 'Schreibe einen Gruß', 'Write a greeting')]],
    [4, 'codigo', 'CodeSpark', '🛤️', [], t('Haciendo caminos', 'Wege bauen', 'Making paths'),
        [t('Busca el punto B', 'Finde Punkt B', 'Find point B'), t('Pon los bloques', 'Setze die Blöcke', 'Place the blocks'), t('Llega sin peligro', 'Komm sicher an', 'Arrive safely')]],
    [4, 'minecraft', 'Minecraft Education', '🏠', [], t('La cabaña del equipo', 'Die Hütte des Teams', 'The team cabin'),
        [t('Forma un equipo de 3', 'Bildet ein 3er-Team', 'Make a team of 3'), t('Paredes, techo y puerta', 'Wände, Dach und Tür', 'Walls, roof and door'), t('¡Hablen y construyan!', 'Sprecht und baut!', 'Talk and build!')]],

    [5, 'medienpass', 'Interland', '👑', [1, 2], t('El Reino Amable', 'Das nette Königreich', 'Kind Kingdom'),
        [t('Juega en Interland', 'Spiele Interland', 'Play Interland'), t('¿Grosero? Bloquea y avisa', 'Gemein? Blockieren und melden', 'Rude? Block and tell an adult'), t('Envía algo amable', 'Sende etwas Nettes', 'Send something kind')]],
    [5, 'codigo', 'Code.org', '🤖', [], t('Viaje del Héroe', 'Reise des Helden', "Hero's Journey"),
        [t('Dale pasos al Agente', 'Gib dem Agenten Schritte', 'Give the Agent steps'), t('Presiona el botón', 'Drücke den Knopf', 'Press the button'), t('Abre la puerta', 'Öffne die Tür', 'Open the door')], 'https://studio.code.org/s/hero'],
    [5, 'minecraft', 'Minecraft Education', '🌷', [], t('El jardín de la amistad', 'Der Garten der Freundschaft', 'The friendship garden'),
        [t('Haz un parque', 'Baue einen Park', 'Make a park'), t('Planta flores de colores', 'Pflanze bunte Blumen', 'Plant colourful flowers'), t('1 flor = 1 palabra amable', '1 Blume = 1 nettes Wort', '1 flower = 1 kind word')]],

    [6, 'medienpass', 'Canva', '🌍', [1], t('Cuidemos el planeta', 'Schützen wir den Planeten', "Let's care for the planet"),
        [t('Busca una foto segura', 'Suche ein sicheres Foto', 'Find a safe photo'), t('Pégala en Canva', 'Füge es in Canva ein', 'Paste it in Canva'), t('Escribe el título', 'Schreibe den Titel', 'Write the title')]],
    [6, 'codigo', 'CodeSpark', '🐶', [], t('Cuidando mascotas', 'Haustiere pflegen', 'Caring for pets'),
        [t('Busca el agua', 'Finde das Wasser', 'Find the water'), t('Sigue los pasos', 'Folge den Schritten', 'Follow the steps'), t('Dale agua al perrito', 'Gib dem Hund Wasser', 'Give the dog water')]],
    [6, 'minecraft', 'Minecraft Education', '🌲', [], t('Plantando un bosque', 'Wir pflanzen einen Wald', 'Planting a forest'),
        [t('Planta 10 árboles', 'Pflanze 10 Bäume', 'Plant 10 trees'), t('Haz un río pequeño', 'Baue einen kleinen Fluss', 'Make a small river'), t('Agua limpia, ¡siempre!', 'Immer sauberes Wasser!', 'Always clean water!')]],

    [7, 'medienpass', 'Canvas', '❓', [2], t('Adivina, adivinador', 'Rate mal!', 'Guess what!'),
        [t('Lee la pregunta', 'Lies die Frage', 'Read the question'), t('Piensa', 'Denke nach', 'Think'), t('Elige la respuesta', 'Wähle die Antwort', 'Choose the answer')]],
    [7, 'codigo', 'Code.org', '🟦', [], t('Artista', 'Künstler', 'Artist'),
        [t('Avanza', 'Geh vorwärts', 'Move forward'), t('Gira', 'Drehe dich', 'Turn'), t('Dibuja un cuadrado', 'Zeichne ein Quadrat', 'Draw a square')], 'https://studio.code.org/s/artist'],
    [7, 'minecraft', 'Minecraft Education', '🪴', [], t('Decora tu salón', 'Schmücke dein Klassenzimmer', 'Decorate your classroom'),
        [t('Entra a tu salón', 'Geh in dein Klassenzimmer', 'Go to your classroom'), t('Pon bloques de colores', 'Setze bunte Blöcke', 'Place colourful blocks'), t('Agrega cuadros y macetas', 'Füge Bilder und Pflanzen hinzu', 'Add pictures and plants')]],

    [8, 'codigo', 'Kodable', '🐞', [], t('Cazando bugs', 'Fehler jagen', 'Hunting bugs'),
        [t('Busca el error', 'Finde den Fehler', 'Find the mistake'), t('Quita la flecha mala', 'Entferne den falschen Pfeil', 'Remove the wrong arrow'), t('Pon la correcta', 'Setze den richtigen', 'Put the right one')]],
    [8, 'medienpass', 'OneNote', '⭐', [1], t('Ordena tu diario', 'Räume dein Tagebuch auf', 'Tidy your diary'),
        [t('Abre OneNote', 'Öffne OneNote', 'Open OneNote'), t('Borra páginas vacías', 'Lösche leere Seiten', 'Delete empty pages'), t('Estrella a tu favorita', 'Ein Stern für deine Lieblingsseite', 'Star your favourite')]],
    [8, 'minecraft', 'Minecraft Education', '🎁', [], t('Cofres sorpresa', 'Überraschungstruhen', 'Surprise chests'),
        [t('Escribe algo bonito', 'Schreibe etwas Schönes', 'Write something nice'), t('Guárdalo en un cofre', 'Lege es in eine Truhe', 'Put it in a chest'), t('¡Escóndelo!', 'Verstecke sie!', 'Hide it!')]],

    [9, 'medienpass', 'Canvas', '🦄', [1, 2], t('¿Real o fantasía?', 'Echt oder Fantasie?', 'Real or fantasy?'),
        [t('Mira la imagen', 'Schau das Bild an', 'Look at the picture'), t('¿Foto o dibujo?', 'Foto oder Zeichnung?', 'Photo or drawing?'), t('Di por qué', 'Sag warum', 'Say why')]],
    [9, 'codigo', 'Code.org', '💃', [], t('Fiesta de baile', 'Tanzparty', 'Dance party'),
        [t('Elige un baile', 'Wähle einen Tanz', 'Choose a dance'), t('Usa el bloque «repite»', 'Nimm den Block „wiederhole“', 'Use the “repeat” block'), t('Repite 3 veces', 'Wiederhole 3-mal', 'Repeat 3 times')], 'https://code.org/dance'],
    [9, 'minecraft', 'Minecraft Education', '🐴', [], t('Cerca para caballos', 'Zaun für Pferde', 'A fence for horses'),
        [t('Madera, piedra', 'Holz, Stein', 'Wood, stone'), t('Madera, piedra…', 'Holz, Stein …', 'Wood, stone…'), t('¡Repite hasta el final!', 'Wiederhole bis zum Ende!', 'Repeat to the end!')]],

    [10, 'codigo', 'CodeSpark', '🎮', [], t('Crea tu nivel', 'Baue dein Level', 'Make your level'),
        [t('CodeSpark o Kodable', 'CodeSpark oder Kodable', 'CodeSpark or Kodable'), t('Usa tus bloques favoritos', 'Nimm deine Lieblingsblöcke', 'Use your favourite blocks'), t('Corto y divertido', 'Kurz und lustig', 'Short and fun')]],
    [10, 'medienpass', 'Canvas', '🥇', [2], t('Muestra tu trofeo', 'Zeig deinen Pokal', 'Show your trophy'),
        [t('Elige tu mejor captura', 'Wähle deinen besten Screenshot', 'Choose your best screenshot'), t('Súbela a Canvas', 'Lade ihn in Canvas hoch', 'Upload it to Canvas'), t('Da «me gusta» a otros', 'Gib anderen ein „Gefällt mir“', 'Like other work')]],
    [10, 'minecraft', 'Minecraft Education', '🎆', [], t('Fiesta de despedida', 'Abschiedsparty', 'Farewell party'),
        [t('Ve al gimnasio', 'Geh in die Turnhalle', 'Go to the gym'), t('Lanza confeti', 'Wirf Konfetti', 'Launch confetti'), t('Corre la carrera', 'Lauf das Rennen', 'Run the race')]]
];

const counters = {};
const ITEMS = ROWS.map(([quest, kind, tool, emoji, kmk, title, steps, link]) => {
    counters[quest] = (counters[quest] || 0) + 1;
    return {
        id: `banco-wq${quest}-${counters[quest]}`, quest, kind, tool, emoji, kmk, title, steps,
        subject: 'tecnologia', from: 3, to: 3, link: link || LINKS[tool] || ''
    };
});

module.exports = { QUESTS, ITEMS };
