// ═══════════════════════════════════════════
// MedienPass - Retos por tema de los planificadores (piloto: Ciencias, primer periodo 2025-2026)
// Fuente: planificadores de unidades del área («2025 - 2026 › PRIMER PERIODO»): K3 a K7 Ciencias
// naturales; K8 a K12 Biología (DSD, GS y LS) y Química.
//
// Cada tema trae solo lo propio y las plantillas de siempre arman sus 36 preguntas (6 por reto):
// - K3 a K6 (`primary`): tema, trabajo, programa y app, como PRIMARY_PACKS de data_questions_primary.js
//   (en alemán, el tema en nominativo y el trabajo en acusativo y dativo; en inglés, sin artículo en workBare).
// - K7 a K12 (`full`): tema, nombre corto (carpeta), búsqueda, un hecho, un término, un titular falso y un
//   debate; el resto (trabajo, informe del grupo, datos, video, producto…) se arma con el tema (fullPack).
// Se conservan los ids, la subcompetencia KMK, la pregunta de IA de cada reto y la posición de la respuesta
// correcta de la plantilla: lo ya respondido se califica igual (npm test lo comprueba).
//
// El docente elige el tema en «Configura tus Retos del 0 al 6» (public/js/instrument-editor.js), revisa las
// preguntas y las guarda. Los temas también dan contexto a las «Preguntas por materia de las competencias KMK»
// del Reto 0 (reto0SubjectQuestions). Para otra materia: ver PLAN_RETOS_POR_PLANIFICADOR.md.
// ═══════════════════════════════════════════

const { getSubjectPack } = require('./data_subject_packs');

const t = (es, de, en) => ({ es, de, en });
const LANGS = ['es', 'de', 'en'];

const AREAS = {
    ciencias: t('Ciencias naturales', 'Naturwissenschaften', 'Natural sciences'),
    biologia: t('Biología', 'Biologie', 'Biology'),
    quimica: t('Química', 'Chemie', 'Chemistry')
};

// Fuentes de Química (las de Ciencias son de biología y astronomía)
const CHEMISTRY_SOURCE = t('Khan Academy o la tabla periódica interactiva de la IUPAC',
    'Khan Academy oder das interaktive Periodensystem der IUPAC',
    'Khan Academy or the IUPAC interactive periodic table');

// Tema de Primaria: P(es, de, en) con { topic, work, program, app } (+ de.workDat y en.workBare)
const P = (es, de, en) => ({ es, de, en });

const TOPICS = [
    // ── K3 · Interacciones de los seres vivos ──
    {
        id: 'cie-p1-k3-seres-vivos', grade: 3, area: 'ciencias',
        unit: t('Interacciones de los seres vivos', 'Wechselwirkungen der Lebewesen', 'Interactions of living things'),
        title: t('Los seres vivos y sus características', 'Lebewesen und ihre Merkmale', 'Living things and their characteristics'),
        primary: P(
            { topic: 'los seres vivos y sus características', work: 'un cartel de seres vivos y objetos inertes', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'Lebewesen und ihre Merkmale', work: 'ein Plakat über Lebewesen und unbelebte Dinge', workDat: 'einem Plakat über Lebewesen und unbelebte Dinge', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'living things and their characteristics', work: 'a poster about living and non-living things', workBare: 'poster about living and non-living things', program: 'PowerPoint', app: 'OneNote' })
    },
    {
        id: 'cie-p1-k3-funciones-vitales', grade: 3, area: 'ciencias',
        unit: t('Interacciones de los seres vivos', 'Wechselwirkungen der Lebewesen', 'Interactions of living things'),
        title: t('Las funciones vitales', 'Die Lebensfunktionen', 'Life functions'),
        primary: P(
            { topic: 'las funciones vitales', work: 'un mapa conceptual de las funciones vitales', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'Lebensfunktionen', work: 'eine Mindmap zu den Lebensfunktionen', workDat: 'einer Mindmap zu den Lebensfunktionen', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'life functions', work: 'a concept map of life functions', workBare: 'concept map of life functions', program: 'PowerPoint', app: 'OneNote' })
    },
    {
        id: 'cie-p1-k3-animales', grade: 3, area: 'ciencias',
        unit: t('Interacciones de los seres vivos', 'Wechselwirkungen der Lebewesen', 'Interactions of living things'),
        title: t('Alimentación y respiración de los animales', 'Ernährung und Atmung der Tiere', 'How animals eat and breathe'),
        primary: P(
            { topic: 'la alimentación y la respiración de los animales', work: 'una ficha sobre un animal', program: 'Word', app: 'OneNote' },
            { topic: 'Ernährung und Atmung der Tiere', work: 'einen Steckbrief über ein Tier', workDat: 'einem Steckbrief über ein Tier', program: 'Word', app: 'OneNote' },
            { topic: 'how animals eat and breathe', work: 'a fact sheet about an animal', workBare: 'fact sheet about an animal', program: 'Word', app: 'OneNote' })
    },
    {
        id: 'cie-p1-k3-cuerpo-humano', grade: 3, area: 'ciencias',
        unit: t('Interacciones de los seres vivos', 'Wechselwirkungen der Lebewesen', 'Interactions of living things'),
        title: t('El cuerpo humano y la nutrición', 'Der menschliche Körper und die Ernährung', 'The human body and nutrition'),
        primary: P(
            { topic: 'el cuerpo humano y la nutrición', work: 'un plato de comida saludable', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'Menschlicher Körper und Ernährung', work: 'einen gesunden Essensteller', workDat: 'einem gesunden Essensteller', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'the human body and nutrition', work: 'a healthy food plate', workBare: 'healthy food plate', program: 'PowerPoint', app: 'OneNote' })
    },

    // ── K4 · La célula, funciones vitales y reinos ──
    {
        id: 'cie-p1-k4-celula', grade: 4, area: 'ciencias',
        unit: t('La célula y las funciones de los seres vivos', 'Die Zelle und die Lebensfunktionen', 'The cell and the functions of living things'),
        title: t('La célula animal y vegetal', 'Tier- und Pflanzenzelle', 'Animal and plant cells'),
        primary: P(
            { topic: 'la célula animal y vegetal', work: 'un modelo de una célula', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'Tier- und Pflanzenzelle', work: 'ein Zellmodell', workDat: 'einem Zellmodell', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'animal and plant cells', work: 'a cell model', workBare: 'cell model', program: 'PowerPoint', app: 'OneNote' })
    },
    {
        id: 'cie-p1-k4-funciones', grade: 4, area: 'ciencias',
        unit: t('La célula y las funciones de los seres vivos', 'Die Zelle und die Lebensfunktionen', 'The cell and the functions of living things'),
        title: t('Nutrición, relación y reproducción', 'Ernährung, Reizbarkeit und Fortpflanzung', 'Nutrition, interaction and reproduction'),
        primary: P(
            { topic: 'la nutrición, la relación y la reproducción', work: 'una tabla de las funciones vitales', program: 'Word', app: 'OneNote' },
            { topic: 'Ernährung, Reizbarkeit und Fortpflanzung', work: 'eine Tabelle zu den Lebensfunktionen', workDat: 'einer Tabelle zu den Lebensfunktionen', program: 'Word', app: 'OneNote' },
            { topic: 'nutrition, interaction and reproduction', work: 'a table of life functions', workBare: 'table of life functions', program: 'Word', app: 'OneNote' })
    },
    {
        id: 'cie-p1-k4-reinos', grade: 4, area: 'ciencias',
        unit: t('La célula y las funciones de los seres vivos', 'Die Zelle und die Lebensfunktionen', 'The cell and the functions of living things'),
        title: t('Los reinos de la naturaleza', 'Die Reiche der Natur', 'The kingdoms of nature'),
        primary: P(
            { topic: 'los reinos de la naturaleza', work: 'una clasificación de seres vivos', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'Reiche der Natur', work: 'eine Einteilung der Lebewesen', workDat: 'einer Einteilung der Lebewesen', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'the kingdoms of nature', work: 'a classification of living things', workBare: 'classification of living things', program: 'PowerPoint', app: 'OneNote' })
    },

    // ── K5 · Características de los seres vivos ──
    {
        id: 'cie-p1-k5-celula', grade: 5, area: 'ciencias',
        unit: t('Características de los seres vivos', 'Merkmale der Lebewesen', 'Characteristics of living things'),
        title: t('La célula y sus organelos', 'Die Zelle und ihre Organellen', 'The cell and its organelles'),
        primary: P(
            { topic: 'la célula y sus organelos', work: 'un dibujo de la célula con sus partes', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'Zelle und Organellen', work: 'eine Zeichnung der Zelle mit ihren Teilen', workDat: 'einer Zeichnung der Zelle mit ihren Teilen', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'the cell and its organelles', work: 'a drawing of the cell and its parts', workBare: 'drawing of the cell and its parts', program: 'PowerPoint', app: 'OneNote' })
    },
    {
        id: 'cie-p1-k5-reinos', grade: 5, area: 'ciencias',
        unit: t('Características de los seres vivos', 'Merkmale der Lebewesen', 'Characteristics of living things'),
        title: t('Reinos de la naturaleza y grupos taxonómicos', 'Reiche der Natur und ihre Gruppen', 'Kingdoms of nature and taxonomic groups'),
        primary: P(
            { topic: 'los reinos de la naturaleza y la clasificación', work: 'una tabla de grupos taxonómicos', program: 'Excel', app: 'OneNote' },
            { topic: 'Reiche der Natur und Klassifikation', work: 'eine Tabelle der Tier- und Pflanzengruppen', workDat: 'einer Tabelle der Tier- und Pflanzengruppen', program: 'Excel', app: 'OneNote' },
            { topic: 'the kingdoms of nature and classification', work: 'a table of taxonomic groups', workBare: 'table of taxonomic groups', program: 'Excel', app: 'OneNote' })
    },
    {
        id: 'cie-p1-k5-nutricion-humana', grade: 5, area: 'ciencias',
        unit: t('Características de los seres vivos', 'Merkmale der Lebewesen', 'Characteristics of living things'),
        title: t('Respiración, circulación y excreción', 'Atmung, Kreislauf und Ausscheidung', 'Breathing, circulation and excretion'),
        primary: P(
            { topic: 'la respiración, la circulación y la excreción', work: 'un esquema del cuerpo humano', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'Atmung, Kreislauf und Ausscheidung', work: 'ein Schema des menschlichen Körpers', workDat: 'einem Schema des menschlichen Körpers', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'breathing, circulation and excretion', work: 'a diagram of the human body', workBare: 'diagram of the human body', program: 'PowerPoint', app: 'OneNote' })
    },

    // ── K6 · Sistema de órganos en los seres vivos ──
    {
        id: 'cie-p1-k6-niveles', grade: 6, area: 'ciencias',
        unit: t('Sistema de órganos en los seres vivos', 'Organsysteme der Lebewesen', 'Organ systems in living things'),
        title: t('La célula y los niveles de organización', 'Die Zelle und die Organisationsebenen', 'The cell and the levels of organisation'),
        primary: P(
            { topic: 'la célula y los niveles de organización', work: 'una escalera de los niveles de organización', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'Zelle und Organisationsebenen', work: 'eine Treppe der Organisationsebenen', workDat: 'einer Treppe der Organisationsebenen', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'the cell and the levels of organisation', work: 'a staircase of the levels of organisation', workBare: 'staircase of the levels of organisation', program: 'PowerPoint', app: 'OneNote' })
    },
    {
        id: 'cie-p1-k6-nervioso', grade: 6, area: 'ciencias',
        unit: t('Sistema de órganos en los seres vivos', 'Organsysteme der Lebewesen', 'Organ systems in living things'),
        title: t('Sistema nervioso y sistema endocrino', 'Nervensystem und Hormonsystem', 'The nervous and endocrine systems'),
        primary: P(
            { topic: 'el sistema nervioso y el sistema endocrino', work: 'un mapa del sistema nervioso', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'Nervensystem und Hormonsystem', work: 'eine Karte des Nervensystems', workDat: 'einer Karte des Nervensystems', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'the nervous and endocrine systems', work: 'a map of the nervous system', workBare: 'map of the nervous system', program: 'PowerPoint', app: 'OneNote' })
    },
    {
        id: 'cie-p1-k6-reproduccion', grade: 6, area: 'ciencias',
        unit: t('Sistema de órganos en los seres vivos', 'Organsysteme der Lebewesen', 'Organ systems in living things'),
        title: t('La reproducción en los seres vivos', 'Die Fortpflanzung der Lebewesen', 'Reproduction in living things'),
        primary: P(
            { topic: 'la reproducción en los seres vivos', work: 'un ciclo de vida ilustrado', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'Fortpflanzung der Lebewesen', work: 'einen bebilderten Lebenszyklus', workDat: 'einem bebilderten Lebenszyklus', program: 'PowerPoint', app: 'OneNote' },
            { topic: 'reproduction in living things', work: 'an illustrated life cycle', workBare: 'illustrated life cycle', program: 'PowerPoint', app: 'OneNote' })
    },

    // ── K7 · Origen y evolución de los seres vivos ──
    {
        id: 'cie-p1-k7-celulas', grade: 7, area: 'ciencias',
        unit: t('Origen y evolución de los seres vivos', 'Ursprung und Evolution der Lebewesen', 'Origin and evolution of living things'),
        title: t('Origen de la vida y tipos de células', 'Ursprung des Lebens und Zelltypen', 'The origin of life and types of cells'),
        full: {
            es: { topic: 'el origen de la vida y las células procariotas y eucariotas', short: 'Células', query: '"célula procariota" eucariota diferencias site:.edu', fact: 'Las bacterias son células procariotas: no tienen núcleo.', term: 'endosimbiosis', fake: '«Un estudio demuestra que todas las células del cuerpo se reemplazan en una semana»', debate: '¿Debería el colegio tener un microscopio para cada estudiante?' },
            de: { topic: 'Ursprung des Lebens und Zelltypen', short: 'Zellen', query: '"Prokaryoten" Eukaryoten Unterschied', fact: 'Bakterien sind Prokaryoten: Sie haben keinen Zellkern.', term: 'Endosymbiose', fake: '„Studie beweist: Alle Körperzellen werden in einer Woche ersetzt“', debate: 'Sollte die Schule für jede Schülerin und jeden Schüler ein Mikroskop haben?' },
            en: { topic: 'the origin of life and prokaryotic and eukaryotic cells', short: 'Cells', query: '"prokaryotic cell" eukaryotic differences site:.edu', fact: 'Bacteria are prokaryotic cells: they have no nucleus.', term: 'endosymbiosis', fake: '“Study proves every cell in your body is replaced in one week”', debate: 'Should the school have a microscope for every student?' }
        }
    },
    {
        id: 'cie-p1-k7-division', grade: 7, area: 'ciencias',
        unit: t('Origen y evolución de los seres vivos', 'Ursprung und Evolution der Lebewesen', 'Origin and evolution of living things'),
        title: t('Transporte y división celular', 'Stofftransport und Zellteilung', 'Cell transport and cell division'),
        full: {
            es: { topic: 'el transporte celular y la división celular (mitosis y meiosis)', short: 'División celular', query: '"mitosis" meiosis diferencias site:.edu', fact: 'En la mitosis una célula se divide en dos células iguales.', term: 'ósmosis', fake: '«Beber agua con sal hace que tus células se dividan más rápido»', debate: '¿Se aprende mejor la mitosis con un video o con un modelo hecho a mano?' },
            de: { topic: 'Stofftransport und Zellteilung', short: 'Zellteilung', query: '"Mitose" Meiose Unterschied', fact: 'Bei der Mitose teilt sich eine Zelle in zwei gleiche Zellen.', term: 'Osmose', fake: '„Salzwasser trinken lässt deine Zellen schneller teilen“', debate: 'Lernt man die Mitose besser mit einem Video oder mit einem selbstgebauten Modell?' },
            en: { topic: 'cell transport and cell division (mitosis and meiosis)', short: 'Cell division', query: '"mitosis" meiosis differences site:.edu', fact: 'In mitosis, one cell divides into two identical cells.', term: 'osmosis', fake: '“Drinking salt water makes your cells divide faster”', debate: 'Is mitosis better learned with a video or with a hand-made model?' }
        }
    },
    {
        id: 'cie-p1-k7-taxonomia', grade: 7, area: 'ciencias',
        unit: t('Origen y evolución de los seres vivos', 'Ursprung und Evolution der Lebewesen', 'Origin and evolution of living things'),
        title: t('Taxonomía y clasificación de los seres vivos', 'Taxonomie und Einteilung der Lebewesen', 'Taxonomy and classification of living things'),
        full: {
            es: { topic: 'la taxonomía y la clasificación de los seres vivos', short: 'Taxonomía', query: '"clasificación de los seres vivos" dominios reinos site:.edu', fact: 'Los hongos forman un reino distinto al de las plantas.', term: 'nomenclatura binomial', fake: '«Descubren que los delfines son peces y no mamíferos»', debate: '¿Deberían usarse apps que reconocen especies con la cámara en las salidas de campo?' },
            de: { topic: 'Taxonomie und Einteilung der Lebewesen', short: 'Taxonomie', query: '"Einteilung der Lebewesen" Domänen Reiche', fact: 'Pilze bilden ein eigenes Reich, getrennt von den Pflanzen.', term: 'binäre Nomenklatur', fake: '„Forscher entdecken: Delfine sind Fische und keine Säugetiere“', debate: 'Sollten Apps, die Arten mit der Kamera erkennen, bei Exkursionen genutzt werden?' },
            en: { topic: 'the taxonomy and classification of living things', short: 'Taxonomy', query: '"classification of living things" domains kingdoms site:.edu', fact: 'Fungi form a kingdom separate from plants.', term: 'binomial nomenclature', fake: '“Scientists discover dolphins are fish, not mammals”', debate: 'Should apps that recognise species with the camera be used on field trips?' }
        }
    },
    {
        id: 'cie-p1-k7-nutricion', grade: 7, area: 'ciencias',
        unit: t('Origen y evolución de los seres vivos', 'Ursprung und Evolution der Lebewesen', 'Origin and evolution of living things'),
        title: t('Nutrición autótrofa y heterótrofa', 'Autotrophe und heterotrophe Ernährung', 'Autotrophic and heterotrophic nutrition'),
        full: {
            es: { topic: 'la nutrición autótrofa y heterótrofa (fotosíntesis y digestión)', short: 'Nutrición', query: '"fotosíntesis" nutrición autótrofa heterótrofa site:.edu', fact: 'Las plantas producen su propio alimento mediante la fotosíntesis.', term: 'organismo heterótrofo', fake: '«Las plantas respiran solo de noche y no necesitan luz»', debate: '¿Debería el colegio tener una huerta para estudiar la fotosíntesis?' },
            de: { topic: 'Autotrophe und heterotrophe Ernährung', short: 'Ernährung', query: '"Fotosynthese" autotroph heterotroph', fact: 'Pflanzen stellen ihre Nahrung durch Fotosynthese selbst her.', term: 'heterotropher Organismus', fake: '„Pflanzen atmen nur nachts und brauchen kein Licht“', debate: 'Sollte die Schule einen Schulgarten haben, um die Fotosynthese zu untersuchen?' },
            en: { topic: 'autotrophic and heterotrophic nutrition (photosynthesis and digestion)', short: 'Nutrition', query: '"photosynthesis" autotrophic heterotrophic site:.edu', fact: 'Plants make their own food through photosynthesis.', term: 'heterotrophic organism', fake: '“Plants only breathe at night and need no light”', debate: 'Should the school have a garden to study photosynthesis?' }
        }
    },

    // ── K8 · Biología: Sistema de órganos en los seres vivos · Química: Medición y modelos atómicos ──
    {
        id: 'cie-p1-k8-metabolismo', grade: 8, area: 'biologia',
        unit: t('Sistema de órganos en los seres vivos', 'Organsysteme der Lebewesen', 'Organ systems in living things'),
        title: t('Metabolismo: fotosíntesis y nutrición', 'Stoffwechsel: Fotosynthese und Ernährung', 'Metabolism: photosynthesis and nutrition'),
        full: {
            es: { topic: 'el metabolismo y la fotosíntesis', short: 'Metabolismo', query: '"metabolismo" anabolismo catabolismo site:.edu', fact: 'En la fotosíntesis las plantas liberan oxígeno.', term: 'anabolismo', fake: '«Un té quemagrasa acelera tu metabolismo un 300 %»', debate: '¿Deberían las apps de nutrición dar consejos a adolescentes sin un médico?' },
            de: { topic: 'Stoffwechsel und Fotosynthese', short: 'Stoffwechsel', query: '"Stoffwechsel" Anabolismus Katabolismus', fact: 'Bei der Fotosynthese geben Pflanzen Sauerstoff ab.', term: 'Anabolismus', fake: '„Ein Fatburner-Tee beschleunigt deinen Stoffwechsel um 300 %“', debate: 'Sollten Ernährungs-Apps Jugendlichen ohne Arzt Ratschläge geben?' },
            en: { topic: 'metabolism and photosynthesis', short: 'Metabolism', query: '"metabolism" anabolism catabolism site:.edu', fact: 'In photosynthesis, plants release oxygen.', term: 'anabolism', fake: '“A fat-burning tea speeds up your metabolism by 300%”', debate: 'Should nutrition apps give advice to teenagers without a doctor?' }
        }
    },
    {
        id: 'cie-p1-k8-homeostasis', grade: 8, area: 'biologia',
        unit: t('Sistema de órganos en los seres vivos', 'Organsysteme der Lebewesen', 'Organ systems in living things'),
        title: t('Homeostasis, osmorregulación y excreción', 'Homöostase, Osmoregulation und Ausscheidung', 'Homeostasis, osmoregulation and excretion'),
        full: {
            es: { topic: 'la homeostasis y la excreción', short: 'Homeostasis', query: '"homeostasis" osmorregulación excreción site:.edu', fact: 'Los riñones filtran la sangre y producen la orina.', term: 'osmorregulación', fake: '«Beber ocho litros de agua al día limpia todas las toxinas del cuerpo»', debate: '¿Deberían los relojes inteligentes medir la hidratación de los deportistas del colegio?' },
            de: { topic: 'Homöostase und Ausscheidung', short: 'Homöostase', query: '"Homöostase" Osmoregulation Ausscheidung', fact: 'Die Nieren filtern das Blut und bilden den Urin.', term: 'Osmoregulation', fake: '„Acht Liter Wasser am Tag spülen alle Giftstoffe aus dem Körper“', debate: 'Sollten Smartwatches den Flüssigkeitshaushalt von Schulsportlern messen?' },
            en: { topic: 'homeostasis and excretion', short: 'Homeostasis', query: '"homeostasis" osmoregulation excretion site:.edu', fact: 'The kidneys filter the blood and produce urine.', term: 'osmoregulation', fake: '“Drinking eight litres of water a day flushes every toxin out of your body”', debate: 'Should smartwatches track the hydration of school athletes?' }
        }
    },
    {
        id: 'cie-p1-k8-mediciones', grade: 8, area: 'quimica',
        unit: t('Medición y modelos atómicos', 'Messen und Atommodelle', 'Measurement and atomic models'),
        title: t('Mediciones y conversión de unidades', 'Messungen und Umrechnung von Einheiten', 'Measurements and unit conversion'),
        full: {
            es: { topic: 'las mediciones y la conversión de unidades', short: 'Mediciones', query: '"notación científica" cifras significativas site:.edu', fact: 'Un litro equivale a 1000 mililitros.', term: 'cifras significativas', fake: '«Científicos cambian el metro: ahora mide 90 centímetros»', debate: '¿Debería el mundo entero usar solo el Sistema Internacional de Unidades?' },
            de: { topic: 'Messen und Umrechnen von Einheiten', short: 'Messungen', query: '"wissenschaftliche Schreibweise" signifikante Stellen', fact: 'Ein Liter entspricht 1000 Millilitern.', term: 'signifikante Stellen', fake: '„Forscher ändern den Meter: Er misst jetzt 90 Zentimeter“', debate: 'Sollte die ganze Welt nur das Internationale Einheitensystem nutzen?' },
            en: { topic: 'measurements and unit conversion', short: 'Measurements', query: '"scientific notation" significant figures site:.edu', fact: 'One litre equals 1000 millilitres.', term: 'significant figures', fake: '“Scientists change the metre: it now measures 90 centimetres”', debate: 'Should the whole world use only the International System of Units?' }
        }
    },
    {
        id: 'cie-p1-k8-modelos-atomicos', grade: 8, area: 'quimica',
        unit: t('Medición y modelos atómicos', 'Messen und Atommodelle', 'Measurement and atomic models'),
        title: t('Los modelos atómicos', 'Atommodelle', 'Atomic models'),
        full: {
            es: { topic: 'los modelos atómicos', short: 'Modelos atómicos', query: '"modelo atómico de Bohr" Rutherford Thomson site:.edu', fact: 'Rutherford descubrió que el átomo tiene un núcleo pequeño y denso.', term: 'orbital', fake: '«Un video viral muestra la foto real de un electrón girando como un planeta»', debate: '¿Sigue siendo útil estudiar modelos atómicos antiguos que ya se sabe que están incompletos?' },
            de: { topic: 'Atommodelle', short: 'Atommodelle', query: '"Bohrsches Atommodell" Rutherford Thomson', fact: 'Rutherford entdeckte, dass das Atom einen kleinen, dichten Kern hat.', term: 'Orbital', fake: '„Virales Video zeigt das echte Foto eines Elektrons, das wie ein Planet kreist“', debate: 'Ist es sinnvoll, alte Atommodelle zu lernen, obwohl man weiß, dass sie unvollständig sind?' },
            en: { topic: 'atomic models', short: 'Atomic models', query: '"Bohr model" Rutherford Thomson site:.edu', fact: 'Rutherford discovered that the atom has a small, dense nucleus.', term: 'orbital', fake: '“Viral video shows a real photo of an electron orbiting like a planet”', debate: 'Is it still useful to study old atomic models that we know are incomplete?' }
        }
    },

    // ── K9 · Biologie: Ökologie und Energie · Química: configuración electrónica y enlaces ──
    {
        id: 'cie-p1-k9-cadenas', grade: 9, area: 'biologia',
        unit: t('Ecología y energía', 'Ökologie und Energie', 'Ecology and energy'),
        title: t('Cadenas alimentarias y flujo de energía', 'Nahrungsketten und Energiefluss', 'Food chains and energy flow'),
        full: {
            es: { topic: 'las cadenas alimentarias y el flujo de energía', short: 'Cadenas alimentarias', query: '"cadena alimentaria" productores consumidores energía site:.edu', fact: 'Solo cerca del 10 % de la energía pasa de un nivel trófico al siguiente.', term: 'nivel trófico', fake: '«Si desaparecen los tiburones, el océano no cambiará en nada»', debate: '¿Deberíamos comer menos carne para aprovechar mejor la energía de los ecosistemas?' },
            de: { topic: 'Nahrungsketten und Energiefluss', short: 'Nahrungsketten', query: '"Nahrungskette" Produzenten Konsumenten Energie', fact: 'Nur etwa 10 % der Energie gelangt von einer Trophiestufe zur nächsten.', term: 'Trophiestufe', fake: '„Wenn die Haie verschwinden, ändert sich im Ozean gar nichts“', debate: 'Sollten wir weniger Fleisch essen, um die Energie der Ökosysteme besser zu nutzen?' },
            en: { topic: 'food chains and energy flow', short: 'Food chains', query: '"food chain" producers consumers energy site:.edu', fact: 'Only about 10% of the energy passes from one trophic level to the next.', term: 'trophic level', fake: '“If sharks disappear, nothing in the ocean will change”', debate: 'Should we eat less meat to make better use of ecosystem energy?' }
        }
    },
    {
        id: 'cie-p1-k9-ciclos', grade: 9, area: 'biologia',
        unit: t('Ecología y energía', 'Ökologie und Energie', 'Ecology and energy'),
        title: t('Ciclos del agua, del carbono y del nitrógeno', 'Wasser-, Kohlenstoff- und Stickstoffkreislauf', 'The water, carbon and nitrogen cycles'),
        full: {
            es: { topic: 'los ciclos del carbono y del nitrógeno', short: 'Ciclos biogeoquímicos', query: '"ciclo del carbono" "ciclo del nitrógeno" site:.edu', fact: 'Las plantas toman dióxido de carbono del aire durante la fotosíntesis.', term: 'fijación del nitrógeno', fake: '«Plantar un solo árbol compensa todo el CO₂ de un carro durante 10 años»', debate: '¿Debería el colegio medir su huella de carbono cada año?' },
            de: { topic: 'Kohlenstoff- und Stickstoffkreislauf', short: 'Stoffkreisläufe', query: '"Kohlenstoffkreislauf" Stickstoffkreislauf', fact: 'Pflanzen nehmen bei der Fotosynthese Kohlendioxid aus der Luft auf.', term: 'Stickstofffixierung', fake: '„Ein einziger Baum gleicht das CO₂ eines Autos für zehn Jahre aus“', debate: 'Sollte die Schule jedes Jahr ihren CO₂-Fußabdruck messen?' },
            en: { topic: 'the carbon and nitrogen cycles', short: 'Biogeochemical cycles', query: '"carbon cycle" "nitrogen cycle" site:.edu', fact: 'Plants take carbon dioxide from the air during photosynthesis.', term: 'nitrogen fixation', fake: '“Planting a single tree offsets all the CO₂ of a car for 10 years”', debate: 'Should the school measure its carbon footprint every year?' }
        }
    },
    {
        id: 'cie-p1-k9-lewis', grade: 9, area: 'quimica',
        unit: t('Estructura atómica y enlaces', 'Atombau und Bindungen', 'Atomic structure and bonding'),
        title: t('Configuración electrónica y estructuras de Lewis', 'Elektronenkonfiguration und Lewis-Formeln', 'Electron configuration and Lewis structures'),
        full: {
            es: { topic: 'la configuración electrónica y las estructuras de Lewis', short: 'Estructuras de Lewis', query: '"estructura de Lewis" "regla del octeto" site:.edu', fact: 'Los gases nobles, menos el helio, tienen ocho electrones en su último nivel.', term: 'electrones de valencia', fake: '«Descubren un átomo de oxígeno con 20 electrones de valencia»', debate: '¿Se aprenden mejor las estructuras de Lewis con un simulador o a mano?' },
            de: { topic: 'Elektronenkonfiguration und Lewis-Formeln', short: 'Lewis-Formeln', query: '"Lewis-Formel" Oktettregel', fact: 'Edelgase haben außer Helium acht Elektronen auf der äußersten Schale.', term: 'Valenzelektronen', fake: '„Forscher entdecken ein Sauerstoffatom mit 20 Valenzelektronen“', debate: 'Lernt man Lewis-Formeln besser mit einer Simulation oder von Hand?' },
            en: { topic: 'electron configuration and Lewis structures', short: 'Lewis structures', query: '"Lewis structure" "octet rule" site:.edu', fact: 'Noble gases, except helium, have eight electrons in their outer shell.', term: 'valence electrons', fake: '“Scientists find an oxygen atom with 20 valence electrons”', debate: 'Are Lewis structures better learned with a simulator or by hand?' },
            source: CHEMISTRY_SOURCE
        }
    },
    {
        id: 'cie-p1-k9-enlaces', grade: 9, area: 'quimica',
        unit: t('Estructura atómica y enlaces', 'Atombau und Bindungen', 'Atomic structure and bonding'),
        title: t('Enlaces químicos y números de oxidación', 'Chemische Bindungen und Oxidationszahlen', 'Chemical bonds and oxidation numbers'),
        full: {
            es: { topic: 'los enlaces químicos y los números de oxidación', short: 'Enlaces químicos', query: '"enlace iónico" covalente metálico site:.edu', fact: 'En la sal de mesa (NaCl) el sodio y el cloro forman un enlace iónico.', term: 'electronegatividad', fake: '«El agua es un compuesto iónico y por eso conduce toda la electricidad»', debate: '¿Deberían los laboratorios del colegio reemplazar algunos experimentos por simulaciones?' },
            de: { topic: 'Chemische Bindungen und Oxidationszahlen', short: 'Chemische Bindungen', query: '"Ionenbindung" Atombindung Metallbindung', fact: 'Im Kochsalz (NaCl) bilden Natrium und Chlor eine Ionenbindung.', term: 'Elektronegativität', fake: '„Wasser ist eine Ionenverbindung und leitet deshalb jeden Strom“', debate: 'Sollten Schullabore einige Versuche durch Simulationen ersetzen?' },
            en: { topic: 'chemical bonds and oxidation numbers', short: 'Chemical bonds', query: '"ionic bond" covalent metallic site:.edu', fact: 'In table salt (NaCl), sodium and chlorine form an ionic bond.', term: 'electronegativity', fake: '“Water is an ionic compound, so it conducts all electricity”', debate: 'Should school labs replace some experiments with simulations?' },
            source: CHEMISTRY_SOURCE
        }
    },

    // ── K10 · Biologie: Ökologie und Anpassungen · Química: cálculos cuantitativos ──
    {
        id: 'cie-p1-k10-energia', grade: 10, area: 'biologia',
        unit: t('Ecología y adaptaciones', 'Ökologie und Anpassungen', 'Ecology and adaptations'),
        title: t('Fotosíntesis y energía en el ecosistema', 'Fotosynthese und Energie im Ökosystem', 'Photosynthesis and energy in the ecosystem'),
        full: {
            es: { topic: 'la ecuación de la fotosíntesis y la energía en el ecosistema', short: 'Energía en el ecosistema', query: '"ecuación de la fotosíntesis" energía ecosistema site:.edu', fact: 'La fotosíntesis transforma energía luminosa en energía química (glucosa).', term: 'productividad primaria', fake: '«Las plantas de interior producen oxígeno suficiente para una casa entera»', debate: '¿Deberían las ciudades cubrir los techos con plantas para captar energía y CO₂?' },
            de: { topic: 'Fotosynthesegleichung und Energie im Ökosystem', short: 'Energie im Ökosystem', query: '"Fotosynthesegleichung" Energiefluss Ökosystem', fact: 'Die Fotosynthese wandelt Lichtenergie in chemische Energie (Glucose) um.', term: 'Primärproduktion', fake: '„Zimmerpflanzen produzieren genug Sauerstoff für ein ganzes Haus“', debate: 'Sollten Städte ihre Dächer begrünen, um Energie und CO₂ zu binden?' },
            en: { topic: 'the photosynthesis equation and energy in the ecosystem', short: 'Ecosystem energy', query: '"photosynthesis equation" ecosystem energy site:.edu', fact: 'Photosynthesis turns light energy into chemical energy (glucose).', term: 'primary productivity', fake: '“House plants produce enough oxygen for a whole house”', debate: 'Should cities cover roofs with plants to capture energy and CO₂?' }
        }
    },
    {
        id: 'cie-p1-k10-interacciones', grade: 10, area: 'biologia',
        unit: t('Ecología y adaptaciones', 'Ökologie und Anpassungen', 'Ecology and adaptations'),
        title: t('Interacciones ecológicas, poblaciones y adaptaciones', 'Ökologische Interaktionen, Populationen und Anpassungen', 'Ecological interactions, populations and adaptations'),
        full: {
            es: { topic: 'las interacciones ecológicas y las adaptaciones', short: 'Interacciones ecológicas', query: '"dinámica de poblaciones" interacciones ecológicas site:.edu', fact: 'En el mutualismo las dos especies se benefician.', term: 'capacidad de carga', fake: '«Los camaleones copian cualquier fondo, incluso un tablero de ajedrez»', debate: '¿Deberían reintroducirse especies extintas en su ecosistema si la ciencia lo permite?' },
            de: { topic: 'Ökologische Interaktionen und Anpassungen', short: 'Ökologische Interaktionen', query: '"Populationsdynamik" ökologische Interaktionen', fact: 'Beim Mutualismus profitieren beide Arten.', term: 'Umweltkapazität', fake: '„Chamäleons kopieren jeden Hintergrund, sogar ein Schachbrett“', debate: 'Sollten ausgestorbene Arten wieder angesiedelt werden, wenn die Wissenschaft es erlaubt?' },
            en: { topic: 'ecological interactions and adaptations', short: 'Ecological interactions', query: '"population dynamics" ecological interactions site:.edu', fact: 'In mutualism, both species benefit.', term: 'carrying capacity', fake: '“Chameleons copy any background, even a chessboard”', debate: 'Should extinct species be brought back to their ecosystem if science allows it?' }
        }
    },
    {
        id: 'cie-p1-k10-mol', grade: 10, area: 'quimica',
        unit: t('Cálculos cuantitativos de los compuestos', 'Quantitative Berechnungen', 'Quantitative calculations'),
        title: t('Mol, masa atómica y masa molecular', 'Stoffmenge, Atommasse und molare Masse', 'The mole, atomic mass and molar mass'),
        full: {
            es: { topic: 'el mol y la masa molar', short: 'El mol', query: '"número de Avogadro" mol masa molar site:.edu', fact: 'Un mol contiene 6,022 × 10²³ partículas.', term: 'masa molar', fake: '«Un mol de agua pesa lo mismo que un mol de oro»', debate: '¿Deberían permitirse calculadoras con IA en los exámenes de química?' },
            de: { topic: 'Stoffmenge und molare Masse', short: 'Stoffmenge', query: '"Avogadro-Konstante" Stoffmenge molare Masse', fact: 'Ein Mol enthält 6,022 · 10²³ Teilchen.', term: 'molare Masse', fake: '„Ein Mol Wasser wiegt genauso viel wie ein Mol Gold“', debate: 'Sollten KI-Rechner in Chemieprüfungen erlaubt sein?' },
            en: { topic: 'the mole and molar mass', short: 'The mole', query: '"Avogadro constant" mole molar mass site:.edu', fact: 'One mole contains 6.022 × 10²³ particles.', term: 'molar mass', fake: '“A mole of water weighs the same as a mole of gold”', debate: 'Should AI calculators be allowed in chemistry exams?' },
            source: CHEMISTRY_SOURCE
        }
    },
    {
        id: 'cie-p1-k10-reacciones', grade: 10, area: 'quimica',
        unit: t('Cálculos cuantitativos de los compuestos', 'Quantitative Berechnungen', 'Quantitative calculations'),
        title: t('Reacciones químicas y balanceo de ecuaciones', 'Chemische Reaktionen und Reaktionsgleichungen', 'Chemical reactions and balancing equations'),
        full: {
            es: { topic: 'las reacciones químicas y el balanceo de ecuaciones', short: 'Reacciones químicas', query: '"balanceo de ecuaciones" estequiometría site:.edu', fact: 'En una reacción química la masa total se conserva.', term: 'reactivo limitante', fake: '«Un truco viral convierte el agua en gasolina con una sola reacción»', debate: '¿Deberían las industrias publicar las reacciones que usan y sus residuos?' },
            de: { topic: 'Chemische Reaktionen und Reaktionsgleichungen', short: 'Reaktionsgleichungen', query: '"Reaktionsgleichung ausgleichen" Stöchiometrie', fact: 'Bei einer chemischen Reaktion bleibt die Gesamtmasse erhalten.', term: 'limitierender Reaktant', fake: '„Viraler Trick verwandelt Wasser mit einer einzigen Reaktion in Benzin“', debate: 'Sollten Unternehmen die Reaktionen, die sie nutzen, und ihre Abfälle veröffentlichen?' },
            en: { topic: 'chemical reactions and balancing equations', short: 'Chemical reactions', query: '"balancing equations" stoichiometry site:.edu', fact: 'In a chemical reaction, the total mass is conserved.', term: 'limiting reactant', fake: '“Viral trick turns water into petrol with a single reaction”', debate: 'Should industries publish the reactions they use and their waste?' },
            source: CHEMISTRY_SOURCE
        }
    },

    // ── K11 · Biología DSD / Biologie GS-LS: biología celular y metabolismo · Química: soluciones ──
    {
        id: 'cie-p1-k11-membrana', grade: 11, area: 'biologia',
        unit: t('Biología celular y molecular', 'Zellbiologie und Stoffwechsel', 'Cell and molecular biology'),
        title: t('Estructura celular y transporte a través de la membrana', 'Zellstruktur und Membrantransport', 'Cell structure and membrane transport'),
        full: {
            es: { topic: 'la membrana celular y el transporte de sustancias', short: 'Membrana celular', query: '"modelo del mosaico fluido" transporte activo pasivo site:.edu', fact: 'La membrana celular está formada por una bicapa de fosfolípidos.', term: 'potencial hídrico', fake: '«Una bebida especial abre los poros de tus células y elimina el cansancio»', debate: '¿Deberían las imágenes de microscopía electrónica ser de libre acceso para los colegios?' },
            de: { topic: 'Biomembranen und Membrantransport', short: 'Membrantransport', query: '"Flüssig-Mosaik-Modell" aktiver passiver Transport', fact: 'Die Zellmembran besteht aus einer Phospholipid-Doppelschicht.', term: 'Wasserpotenzial', fake: '„Ein Spezialgetränk öffnet die Poren deiner Zellen und vertreibt die Müdigkeit“', debate: 'Sollten elektronenmikroskopische Bilder für Schulen frei zugänglich sein?' },
            en: { topic: 'the cell membrane and transport', short: 'Cell membrane', query: '"fluid mosaic model" active passive transport site:.edu', fact: 'The cell membrane is made of a phospholipid bilayer.', term: 'water potential', fake: '“A special drink opens the pores of your cells and removes tiredness”', debate: 'Should electron microscope images be freely available to schools?' }
        }
    },
    {
        id: 'cie-p1-k11-enzimas', grade: 11, area: 'biologia',
        unit: t('Biología celular y molecular', 'Zellbiologie und Stoffwechsel', 'Cell and molecular biology'),
        title: t('Biomoléculas, enzimas y respiración celular', 'Biomoleküle, Enzyme und Zellatmung', 'Biomolecules, enzymes and cellular respiration'),
        full: {
            es: { topic: 'las enzimas y la respiración celular', short: 'Enzimas', query: '"respiración celular" enzimas ATP site:.edu', fact: 'Las enzimas aceleran las reacciones sin gastarse en ellas.', term: 'sitio activo', fake: '«Comer piña cruda digiere toda la grasa del cuerpo gracias a sus enzimas»', debate: '¿Deberían venderse suplementos de enzimas sin receta médica?' },
            de: { topic: 'Enzyme und Zellatmung', short: 'Enzyme', query: '"Zellatmung" Enzyme ATP', fact: 'Enzyme beschleunigen Reaktionen, ohne dabei verbraucht zu werden.', term: 'aktives Zentrum', fake: '„Rohe Ananas verdaut dank ihrer Enzyme das ganze Körperfett“', debate: 'Sollten Enzympräparate ohne Rezept verkauft werden?' },
            en: { topic: 'enzymes and cellular respiration', short: 'Enzymes', query: '"cellular respiration" enzymes ATP site:.edu', fact: 'Enzymes speed up reactions without being used up.', term: 'active site', fake: '“Eating raw pineapple digests all your body fat thanks to its enzymes”', debate: 'Should enzyme supplements be sold without a prescription?' }
        }
    },
    {
        id: 'cie-p1-k11-soluciones', grade: 11, area: 'quimica',
        unit: t('Soluciones y unidades de concentración', 'Lösungen und Konzentrationsangaben', 'Solutions and units of concentration'),
        title: t('Soluciones y unidades de concentración', 'Lösungen und Konzentrationsangaben', 'Solutions and units of concentration'),
        full: {
            es: { topic: 'las soluciones y las unidades de concentración', short: 'Soluciones', query: '"molaridad" "% m/m" concentración site:.edu', fact: 'Una solución 1 M contiene un mol de soluto por litro de solución.', term: 'molalidad', fake: '«Diluir un medicamento en más agua lo hace más fuerte»', debate: '¿Deberían las etiquetas de las bebidas mostrar el azúcar en gramos por litro?' },
            de: { topic: 'Lösungen und Konzentrationsangaben', short: 'Lösungen', query: '"Stoffmengenkonzentration" Massenanteil', fact: 'Eine 1-molare Lösung enthält ein Mol gelösten Stoff pro Liter Lösung.', term: 'Molalität', fake: '„Ein Medikament wird stärker, wenn man es mit mehr Wasser verdünnt“', debate: 'Sollten Getränkeetiketten den Zucker in Gramm pro Liter angeben?' },
            en: { topic: 'solutions and units of concentration', short: 'Solutions', query: '"molarity" "mass percent" concentration site:.edu', fact: 'A 1 M solution contains one mole of solute per litre of solution.', term: 'molality', fake: '“Diluting a medicine in more water makes it stronger”', debate: 'Should drink labels show sugar in grams per litre?' },
            source: CHEMISTRY_SOURCE
        }
    },
    {
        id: 'cie-p1-k11-equilibrio', grade: 11, area: 'quimica',
        unit: t('Soluciones y unidades de concentración', 'Lösungen und Konzentrationsangaben', 'Solutions and units of concentration'),
        title: t('Equilibrio químico', 'Chemisches Gleichgewicht', 'Chemical equilibrium'),
        full: {
            es: { topic: 'el equilibrio químico', short: 'Equilibrio químico', query: '"principio de Le Châtelier" equilibrio químico site:.edu', fact: 'En el equilibrio químico las reacciones directa e inversa ocurren a la misma velocidad.', term: 'constante de equilibrio', fake: '«En el equilibrio químico la reacción se detiene por completo»', debate: '¿Deberían protegerse más los océanos del CO₂ que altera su equilibrio químico?' },
            de: { topic: 'Chemisches Gleichgewicht', short: 'Gleichgewicht', query: '"Prinzip von Le Chatelier" chemisches Gleichgewicht', fact: 'Im chemischen Gleichgewicht laufen Hin- und Rückreaktion gleich schnell ab.', term: 'Gleichgewichtskonstante', fake: '„Im chemischen Gleichgewicht steht die Reaktion völlig still“', debate: 'Sollten die Ozeane besser vor dem CO₂ geschützt werden, das ihr chemisches Gleichgewicht verändert?' },
            en: { topic: 'chemical equilibrium', short: 'Equilibrium', query: '"Le Chatelier principle" chemical equilibrium site:.edu', fact: 'At chemical equilibrium, the forward and reverse reactions happen at the same rate.', term: 'equilibrium constant', fake: '“At chemical equilibrium the reaction stops completely”', debate: 'Should the oceans be better protected from the CO₂ that alters their chemical equilibrium?' },
            source: CHEMISTRY_SOURCE
        }
    },

    // ── K12 · Biología DSD: homeostasis · Biologie GS-LS: Ökologie · Química orgánica y bioquímica ──
    {
        id: 'cie-p1-k12-homeostasis', grade: 12, area: 'biologia',
        unit: t('La homeostasis, biomoléculas de la herencia y la reproducción', 'Homöostase, Vererbung und Fortpflanzung', 'Homeostasis, heredity and reproduction'),
        title: t('Homeostasis: termorregulación y osmorregulación', 'Homöostase: Thermoregulation und Osmoregulation', 'Homeostasis: thermoregulation and osmoregulation'),
        full: {
            es: { topic: 'la homeostasis y la termorregulación', short: 'Homeostasis', query: '"termorregulación" homeostasis "retroalimentación negativa" site:.edu', fact: 'Al sudar, el cuerpo pierde calor por evaporación.', term: 'retroalimentación negativa', fake: '«Raparse la cabeza hace que el cuerpo pierda el 80 % de su calor»', debate: '¿Debería el colegio suspender el deporte al aire libre en días de calor extremo?' },
            de: { topic: 'Homöostase und Thermoregulation', short: 'Homöostase', query: '"Thermoregulation" Homöostase "negative Rückkopplung"', fact: 'Beim Schwitzen verliert der Körper Wärme durch Verdunstung.', term: 'negative Rückkopplung', fake: '„Ohne Haare verliert der Körper 80 % seiner Wärme über den Kopf“', debate: 'Sollte die Schule den Sport im Freien an extrem heißen Tagen absagen?' },
            en: { topic: 'homeostasis and thermoregulation', short: 'Homeostasis', query: '"thermoregulation" homeostasis "negative feedback" site:.edu', fact: 'When you sweat, your body loses heat through evaporation.', term: 'negative feedback', fake: '“Shaving your head makes your body lose 80% of its heat”', debate: 'Should the school cancel outdoor sport on extremely hot days?' }
        }
    },
    {
        id: 'cie-p1-k12-ecologia', grade: 12, area: 'biologia',
        unit: t('Ecología', 'Ökologie', 'Ecology'),
        title: t('Ecología: nichos, biodiversidad y cambio climático', 'Ökologie: Nischen, Biodiversität und Klimawandel', 'Ecology: niches, biodiversity and climate change'),
        full: {
            es: { topic: 'los nichos ecológicos y el cambio climático', short: 'Cambio climático', query: '"nicho ecológico" biodiversidad "cambio climático" site:.edu', fact: 'Más CO₂ en la atmósfera intensifica el efecto invernadero.', term: 'nicho ecológico', fake: '«Un estudio demuestra que el cambio climático se detuvo en 2020»', debate: '¿Debería el colegio dejar el plástico de un solo uso para proteger la biodiversidad?' },
            de: { topic: 'Ökologische Nischen und Klimawandel', short: 'Klimawandel', query: '"ökologische Nische" Biodiversität Klimawandel', fact: 'Mehr CO₂ in der Atmosphäre verstärkt den Treibhauseffekt.', term: 'ökologische Nische', fake: '„Studie beweist: Der Klimawandel hat 2020 aufgehört“', debate: 'Sollte die Schule auf Einwegplastik verzichten, um die Biodiversität zu schützen?' },
            en: { topic: 'ecological niches and climate change', short: 'Climate change', query: '"ecological niche" biodiversity "climate change" site:.edu', fact: 'More CO₂ in the atmosphere intensifies the greenhouse effect.', term: 'ecological niche', fake: '“Study proves climate change stopped in 2020”', debate: 'Should the school give up single-use plastic to protect biodiversity?' }
        }
    },
    {
        id: 'cie-p1-k12-organica', grade: 12, area: 'quimica',
        unit: t('Química orgánica y bioquímica', 'Organische Chemie und Biochemie', 'Organic chemistry and biochemistry'),
        title: t('Compuestos aromáticos, oxigenados y nitrogenados', 'Aromaten, Sauerstoff- und Stickstoffverbindungen', 'Aromatic, oxygen and nitrogen compounds'),
        full: {
            es: { topic: 'los compuestos orgánicos oxigenados y nitrogenados', short: 'Química orgánica', query: '"grupos funcionales" alcoholes aminas site:.edu', fact: 'El etanol es un alcohol: tiene el grupo funcional –OH.', term: 'grupo funcional', fake: '«Todo lo químico es tóxico y todo lo natural es sano»', debate: '¿Deberían los cosméticos explicar en lenguaje sencillo los compuestos que contienen?' },
            de: { topic: 'Sauerstoff- und Stickstoffverbindungen', short: 'Organische Chemie', query: '"funktionelle Gruppen" Alkohole Amine', fact: 'Ethanol ist ein Alkohol: Es hat die funktionelle Gruppe –OH.', term: 'funktionelle Gruppe', fake: '„Alles Chemische ist giftig und alles Natürliche gesund“', debate: 'Sollten Kosmetika in einfacher Sprache erklären, welche Verbindungen sie enthalten?' },
            en: { topic: 'organic oxygen and nitrogen compounds', short: 'Organic chemistry', query: '"functional groups" alcohols amines site:.edu', fact: 'Ethanol is an alcohol: it has the –OH functional group.', term: 'functional group', fake: '“Everything chemical is toxic and everything natural is healthy”', debate: 'Should cosmetics explain in plain language which compounds they contain?' },
            source: CHEMISTRY_SOURCE
        }
    },
    {
        id: 'cie-p1-k12-bioquimica', grade: 12, area: 'quimica',
        unit: t('Química orgánica y bioquímica', 'Organische Chemie und Biochemie', 'Organic chemistry and biochemistry'),
        title: t('Bioquímica: las biomoléculas', 'Biochemie: Biomoleküle', 'Biochemistry: biomolecules'),
        full: {
            es: { topic: 'la bioquímica y las biomoléculas', short: 'Bioquímica', query: '"biomoléculas" carbohidratos lípidos proteínas site:.edu', fact: 'Las proteínas están formadas por cadenas de aminoácidos.', term: 'desnaturalización', fake: '«Los carbohidratos son veneno y hay que eliminarlos por completo de la dieta»', debate: '¿Deberían las redes sociales verificar los consejos de nutrición que se vuelven virales?' },
            de: { topic: 'Biochemie und Biomoleküle', short: 'Biochemie', query: '"Biomoleküle" Kohlenhydrate Lipide Proteine', fact: 'Proteine bestehen aus Ketten von Aminosäuren.', term: 'Denaturierung', fake: '„Kohlenhydrate sind Gift und müssen ganz aus der Ernährung verschwinden“', debate: 'Sollten soziale Netzwerke virale Ernährungstipps überprüfen?' },
            en: { topic: 'biochemistry and biomolecules', short: 'Biochemistry', query: '"biomolecules" carbohydrates lipids proteins site:.edu', fact: 'Proteins are made of chains of amino acids.', term: 'denaturation', fake: '“Carbohydrates are poison and must be cut out of your diet completely”', debate: 'Should social networks fact-check nutrition tips that go viral?' },
            source: CHEMISTRY_SOURCE
        }
    }
].map(topic => ({ subject: 'ciencias', period: 1, ...topic }));

const slug = text => String(text).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// Lo que se arma con el tema en cada idioma (K7-K12): mismas formas gramaticales que data_subject_packs.js
const DERIVED = {
    es: (o, name) => ({
        folder: `2026 > ${name} > ${o.short}`,
        file: `${slug(o.short)}_v2_2026-03-10.docx`,
        task: `tu trabajo sobre ${o.topic}`,
        sharedDoc: `el informe del grupo sobre ${o.topic}`,
        data: `los datos de tu práctica sobre ${o.topic}`,
        images: `diagramas e imágenes sobre ${o.topic}`,
        media: `un video que explique ${o.topic}`,
        product: `una infografía interactiva sobre ${o.topic}`,
        bug: `tu simulación sobre ${o.topic} siempre muestra el mismo resultado`,
        loop: 'registrar una medición cada minuto durante 10 minutos'
    }),
    de: (o, name) => ({
        folder: `2026 > ${name} > ${o.short}`,
        file: `${slug(o.short)}_v2_2026-03-10.docx`,
        task: `deine Arbeit zum Thema „${o.topic}“`,
        sharedDoc: `den Gruppenbericht zum Thema „${o.topic}“`,
        data: `die Messwerte zum Thema „${o.topic}“`,
        images: `Diagramme und Bilder zum Thema „${o.topic}“`,
        media: `ein Erklärvideo zum Thema „${o.topic}“`,
        product: `eine interaktive Infografik zum Thema „${o.topic}“`,
        bug: `Deine Simulation zum Thema „${o.topic}“ zeigt immer dasselbe Ergebnis`,
        loop: 'zehn Minuten lang jede Minute einen Messwert speichern'
    }),
    en: (o, name) => ({
        folder: `2026 > ${name} > ${o.short}`,
        file: `${slug(o.short)}_v2_2026-03-10.docx`,
        task: `your work on ${o.topic}`,
        sharedDoc: `your group's report on ${o.topic}`,
        data: `the data from your lab work on ${o.topic}`,
        images: `diagrams and images about ${o.topic}`,
        media: `a video explaining ${o.topic}`,
        product: `an interactive infographic about ${o.topic}`,
        bug: `your simulation of ${o.topic} always shows the same result`,
        loop: 'record a measurement every minute for 10 minutes'
    })
};

// Paquete completo de un tema de K7-K12 para la plantilla de data_questions.js
function fullPack(topic) {
    const base = getSubjectPack(topic.subject);
    const area = topic.area !== 'ciencias' ? AREAS[topic.area] : null;
    return Object.fromEntries(LANGS.map(lang => {
        const own = topic.full[lang];
        const name = area ? area[lang] : base[lang].name;
        const { short, ...fields } = own;
        return [lang, {
            ...base[lang],
            ...DERIVED[lang](own, name),
            ...fields,
            ...(topic.full.source ? { source: topic.full.source[lang] } : {}),
            name
        }];
    }));
}

// Paquete de un tema de K3-K6 para data_questions_primary.js (con el nombre de la materia)
function primaryPack(topic) {
    const { subjects } = require('./data_levels');
    const sub = subjects.find(s => s.id === topic.subject);
    const name = sub ? sub.name : AREAS.ciencias;
    return Object.fromEntries(LANGS.map(lang => [lang, { ...topic.primary[lang], name: name[lang] }]));
}

// { primary } en Primaria o { full } de K7 en adelante: lo que recibe generateEvidenceForReto
function topicPacks(topic) {
    return topic.primary ? { primary: primaryPack(topic) } : { full: fullPack(topic) };
}

function topicsFor(subject, grade) {
    const g = parseInt(grade, 10);
    return TOPICS.filter(topic => topic.subject === subject && topic.grade === g);
}

function findTopic(id) {
    return TOPICS.find(topic => topic.id === id) || null;
}

// Para la lista del editor: sin los paquetes
function topicSummary(topic) {
    return { id: topic.id, subject: topic.subject, grade: topic.grade, period: topic.period, area: AREAS[topic.area], unit: topic.unit, title: topic.title };
}

// ── «Preguntas por materia de las competencias KMK» del Reto 0 con los temas del planificador ──
// Mismos ids (reto0_<materia>_q1..q4): lo ya escrito sigue en su lugar. Cada pregunta dice su competencia
// KMK (1 Buscar, 5 Solucionar problemas, 3 Producir y presentar, 6 Analizar y reflexionar).
const RETO0_KMK = [1, 5, 3, 6];
const quoted = { es: x => `«${x}»`, de: x => `„${x}“`, en: x => `“${x}”` };
const RETO0_LABELS = {
    standard: [
        ([a], q) => t(`En este periodo estudias ${q.es(a.es)}. ¿Dónde buscarías información confiable sobre este tema y cómo la guardarías para encontrarla después?`,
            `In dieser Periode lernst du das Thema ${q.de(a.de)}. Wo würdest du verlässliche Informationen dazu suchen, und wie würdest du sie speichern, um sie später wiederzufinden?`,
            `This term you study ${q.en(a.en)}. Where would you look for reliable information on this topic, and how would you save it to find it again later?`),
        ([, b], q) => t(`¿Qué simulador, video o aplicación (por ejemplo PhET u OneNote) te ayudaría a entender mejor ${q.es(b.es)}? ¿Por qué lo elegirías?`,
            `Welche Simulation, welches Video oder welche App (z. B. PhET oder OneNote) würde dir helfen, das Thema ${q.de(b.de)} besser zu verstehen? Warum?`,
            `Which simulation, video or app (for example PhET or OneNote) would help you understand ${q.en(b.en)} better? Why would you choose it?`),
        ([, , c], q) => t(`¿Cómo registrarías y presentarías tus observaciones o datos sobre ${q.es(c.es)} con herramientas digitales (tablas, gráficos, fotos o una presentación)?`,
            `Wie würdest du deine Beobachtungen oder Messwerte zum Thema ${q.de(c.de)} mit digitalen Werkzeugen festhalten und präsentieren (Tabellen, Diagramme, Fotos oder eine Präsentation)?`,
            `How would you record and present your observations or data on ${q.en(c.en)} with digital tools (tables, charts, photos or a presentation)?`),
        ([a], q) => t(`En internet circulan mitos sobre ${q.es(a.es)}. ¿Cómo comprobarías si una información científica sobre ese tema es verdadera?`,
            `Im Internet kursieren Mythen zum Thema ${q.de(a.de)}. Wie würdest du prüfen, ob eine naturwissenschaftliche Information dazu stimmt?`,
            `There are myths online about ${q.en(a.en)}. How would you check whether scientific information on this topic is true?`)
    ],
    // K3 a K5: frases cortas (name: nombre de la materia en cada idioma)
    simple: [
        ([a], q, name) => t(`En ${name.es} estamos aprendiendo sobre ${q.es(a.es)}. ¿Dónde buscarías información sobre este tema con ayuda de tu profesor o de tu familia?`,
            `In ${name.de} lernen wir gerade ${q.de(a.de)}. Wo würdest du mit deiner Lehrkraft oder deiner Familie Informationen dazu suchen?`,
            `In ${name.en} we are learning about ${q.en(a.en)}. Where would you look for information about it with help from your teacher or your family?`),
        ([, b], q) => t(`¿Qué video, juego o aplicación te ayudaría a entender ${q.es(b.es)}?`,
            `Welches Video, welches Spiel oder welche App würde dir helfen, ${q.de(b.de)} zu verstehen?`,
            `Which video, game or app would help you understand ${q.en(b.en)}?`),
        ([, , c], q) => t(`¿Cómo mostrarías lo que aprendiste sobre ${q.es(c.es)} con un dibujo, una foto o una presentación en el computador?`,
            `Wie würdest du mit einer Zeichnung, einem Foto oder einer Präsentation am Computer zeigen, was du über ${q.de(c.de)} gelernt hast?`,
            `How would you show what you learned about ${q.en(c.en)} with a drawing, a photo or a presentation on the computer?`),
        ([a], q) => t(`Si en internet ves algo raro sobre ${q.es(a.es)}, ¿a quién le preguntarías para saber si es verdad?`,
            `Wenn du im Internet etwas Seltsames über ${q.de(a.de)} siehst, wen würdest du fragen, ob es stimmt?`,
            `If you see something strange online about ${q.en(a.en)}, who would you ask whether it is true?`)
    ]
};

// Las 4 preguntas de la materia en ese grado con los temas del planificador, o null si no hay temas
function reto0SubjectQuestions(subject, grade, { simple = false } = {}) {
    const topics = topicsFor(subject, grade).filter(topic => topic.period === 1);
    if (!topics.length) return null;
    const titles = [0, 1, 2].map(i => (topics[i] || topics[0]).title);
    const labels = RETO0_LABELS[simple ? 'simple' : 'standard'];
    const { subjects } = require('./data_levels');
    const sub = subjects.find(s => s.id === subject);
    const name = sub ? sub.name : t(subject, subject, subject);
    // Mismos ids de la materia (data_reto0.js): Tecnología usa reto0_tec_, Matemáticas reto0_mate_ y MINT reto0_mint_
    const ids = require('./data_reto0').subjectQuestionIds(subject);
    return labels.map((make, i) => ({
        id: ids[i],
        label: make(titles, quoted, name),
        type: 'textarea',
        rows: 2,
        kmk: RETO0_KMK[i],
        planner: true
    }));
}

module.exports = { TOPICS, AREAS, topicsFor, findTopic, topicSummary, topicPacks, fullPack, primaryPack, reto0SubjectQuestions, RETO0_KMK };
