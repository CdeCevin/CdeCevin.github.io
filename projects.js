// Video o animación de cada tarjeta (clave = data-project en index.html).
// Cada proyecto usa un video (video/) con su póster (img/) o una animación embebida (anim/).

window.PORTFOLIO_PROJECTS = {
  caudalrio: {
    title: 'Caudal Río',
    subtitle: 'Monitoreo hidrológico en tiempo real · Chile',
    link: 'https://caudalrio.cl/',
    linkLabel: 'Visitar caudalrio.cl →',
    image: 'img/caudalrio-poster.jpg',
    video: 'video/caudalrio.mp4',
  },

  sasflix: {
    title: 'SASFlix',
    subtitle: 'Anime, series, películas y manga en una sola app',
    link: 'https://sasflix.thesas.cl/#inicio',
    linkLabel: 'Visitar sasflix →',
    repo: 'https://github.com/CdeCevin/SASFlix',
    image: 'img/sasflix-poster.jpg',
    video: 'video/sasflix.mp4',
  },

  thesas: {
    title: 'Thesas',
    subtitle: 'Herramientas web gratuitas: fondo, PDF, memes, descargas y video',
    link: 'https://www.thesas.cl/',
    linkLabel: 'Visitar thesas.cl →',
    repo: 'https://github.com/CdeCevin/SASGenerator',
    image: 'img/thesas-poster.jpg',
    video: 'video/thesas.mp4',
  },

  uapsci: {
    title: 'UAPSCI',
    subtitle: 'Simulación contable inteligente · panel de administración',
    image: 'img/uapsci-poster.jpg',
    video: 'video/uapsci.mp4',
  },

  vetsync: {
    title: 'vetSync',
    subtitle: 'Gestión veterinaria con IA: citas, historial e inventario',
    repo: 'https://github.com/CdeCevin/vetSync',
    image: 'img/vetsync-poster.jpg',
    video: 'video/vetsync.mp4',
  },

  'linkedin-notifier': {
    title: 'LinkedinNotifier',
    subtitle: 'Del scraping al correo: cómo se filtra una oferta',
    repo: 'https://github.com/CdeCevin/LinkedinNotifier',
    embed: 'anim/linkedin.html',
  },

  macropad: {
    title: 'MacroPad',
    subtitle: 'Configurar una tecla y abrir una app con un toque',
    repo: 'https://github.com/CdeCevin/MacroPad',
    embed: 'anim/macropad.html',
  },
};
