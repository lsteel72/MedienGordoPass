// Adornos gráficos de cada materia (íconos de Font Awesome 6 gratis): la franja de los retos, las
// tarjetas del inicio y el fondo de las preguntas. Son decorativos: van siempre con aria-hidden.
const AREA_ICONS = {
    aleman: ['fa-comments', 'fa-book-open', 'fa-spell-check', 'fa-pen-nib', 'fa-landmark', 'fa-envelope-open-text'],
    espanol: ['fa-book-open', 'fa-feather-pointed', 'fa-masks-theater', 'fa-quote-right', 'fa-scroll', 'fa-pen-fancy'],
    ingles: ['fa-earth-americas', 'fa-comments', 'fa-headphones', 'fa-book', 'fa-plane', 'fa-language'],
    tecnologia: ['fa-laptop-code', 'fa-microchip', 'fa-robot', 'fa-gamepad', 'fa-code', 'fa-wifi'],
    ciencias: ['fa-flask', 'fa-dna', 'fa-leaf', 'fa-microscope', 'fa-atom', 'fa-seedling'],
    individuos: ['fa-map-location-dot', 'fa-landmark', 'fa-people-group', 'fa-earth-americas', 'fa-scale-balanced', 'fa-monument'],
    matematicas: ['fa-square-root-variable', 'fa-calculator', 'fa-shapes', 'fa-ruler-combined', 'fa-infinity', 'fa-chart-pie'],
    musica: ['fa-music', 'fa-guitar', 'fa-drum', 'fa-headphones', 'fa-microphone-lines', 'fa-compact-disc'],
    arte: ['fa-palette', 'fa-paintbrush', 'fa-masks-theater', 'fa-camera-retro', 'fa-pencil', 'fa-brush'],
    mint_sach: ['fa-gears', 'fa-magnet', 'fa-lightbulb', 'fa-solar-panel', 'fa-vial', 'fa-cubes'],
    deportes: ['fa-person-swimming', 'fa-volleyball', 'fa-basketball', 'fa-person-running', 'fa-medal', 'fa-stopwatch']
};
// Materia nueva creada en el panel
const DEFAULT_ICONS = ['fa-book', 'fa-pencil', 'fa-graduation-cap', 'fa-lightbulb', 'fa-star', 'fa-school'];

const areaIcons = subject => AREA_ICONS[subject] || DEFAULT_ICONS;

module.exports = { AREA_ICONS, DEFAULT_ICONS, areaIcons };
