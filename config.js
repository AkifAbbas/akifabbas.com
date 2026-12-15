/* =========================================================
   EDIT ME. Everything on the site that changes per project
   or per link lives in this one file.
   ========================================================= */
window.SITE = {
  name: 'Akif Abbas',
  role: 'Junior UX designer',
  location: 'Rotterdam, NL',
  status: 'Open to junior UX roles, internships and freelance',

  /* Contact and links */
  email: 'akif.abbas25@gmail.com',
  linkedin: 'https://www.linkedin.com/in/akif-abbas',
  soundcloud: 'https://soundcloud.com/akif-abbas-585182171',
  cv: '#',                                // CV to come: files/Akif_Abbas_CV.pdf

  /* Four projects. Titles, numbers and specs show on the home page
     timeline, the stem cards and the radio edit. The full story of
     each project lives in work/project-N.html. */
  projects: [
    { slug: 'project-1', no: '01', title: 'Serenitas', tag: 'Mental health · AI start-up', colour: '#8B6CF6',
      role: 'Idea, research, design, business', year: '2025', tile: 'serenitas',
      summary: 'An AI companion for the mental strain that isn\'t an emergency yet, built as a full start-up: research, business model, finance and app.',
      cover: 'assets/img/serenitas/mock-01-1200.webp',
      metric: { value: '', label: '' },   // money stays in the finance section
      specs: { type: 'Lexend', screens: 'App and landing page', swatches: ['#7E8CF6', '#B45CF0', '#5B4FC4'] },
      clip: [0.56, 0.76] },
    { slug: 'project-2', no: '02', title: 'Damen Shipyards', tag: 'Corporate UX · AI workflow', colour: '#FA7247',
      role: 'UX designer, student worker to intern', year: '2024 to 2026', tile: 'damen',
      summary: 'Almost two years in a global shipbuilder\'s UX team, ending with an AI workflow that takes a Figma design to a working page in days instead of weeks.',
      cover: 'assets/img/damen/cursor-output.webp',
      metric: { value: '', label: '' },
      specs: { type: 'Archivo Condensed', screens: 'Workflow, design system, prototype', swatches: ['#0A1633', '#2546B1', '#FA7247'] },
      clip: [0.45, 0.92] },
    { slug: 'project-3', no: '03', title: 'Miles', tag: 'Health app · Client project', colour: '#2D9267',
      role: 'Solo designer', year: '2025', tile: 'miles',
      summary: 'A companion app and watch flow for young people with Long COVID, built around their energy, not their to-do list.',
      cover: 'assets/img/miles/home-low.webp',
      metric: { value: '', label: '' },
      specs: { type: 'Poppins', screens: '50+ screens', swatches: ['#258B60', '#5CBE92', '#F0893A'] },
      clip: [0.42, 0.72] },
    { slug: 'project-4', no: '04', title: 'De Bomenluisteraar', tag: 'Experience design · Physical product', colour: '#7FA35B',
      role: 'Team of six', year: '2025', tile: 'clingendael',
      summary: 'The Tree Whisperer. A passport for six monumental trees in Clingendael Park: a booklet, a stamp cast from each tree\'s real bark, and a website for the curious.',
      cover: 'assets/img/clingendael/bk-cover.webp',
      metric: { value: '', label: '' },
      specs: { type: 'Fraunces', screens: 'Booklet, stamps, website', swatches: ['#1C2A1E', '#4E6B3A', '#B9C79A'] },
      clip: [0.62, 0.86] }
  ],

  /* Years written along the top of the timeline, spread evenly from left to right.
     Move the `clip` numbers above (0 is the far left, 1 the far right) to line projects up with them. */
  timelineYears: ['2022', '2023', '2024', '2025', '2026'],

  /* What you are looking for, shown above the contact buttons and on the radio edit. */
  lookingFor: [
    { label: 'Role', value: 'Junior UX designer, design systems or UX engineer' },
    { label: 'Where', value: 'Rotterdam, anywhere in the Netherlands, or remote' },
    { label: 'When', value: 'Available now: full time, internship or freelance' }
  ],

  /* Social proof. The quote block stays hidden until `text` is filled in.
     Only use a quote the person has agreed to have on your site. */
  quote: { text: '', name: '', role: '' },

  /* Your photos in the About section. Each photo needs three files in assets/img/:
     NAME-900.webp (phones), NAME.webp (normal) and NAME-2x.webp (large sharp screens).
     With more than one photo, numbered tabs appear and the strips shuffle between them. */
  photos: [
    { name: 'akif', alt: 'Portrait of Akif Abbas' }
  ],

  /* Side track: music. Shown as the fifth lane on the timeline. */
  sideTrack: {
    title: 'House music production', tag: 'After hours', colour: '#C9A7FF',
    body: 'Four years producing afro house and tech house, two of them professionally. Label releases, work for other artists, and my own cover art and visualisers.',
    clips: [[0.05, 0.18], [0.32, 0.42], [0.54, 0.62], [0.78, 0.98]]
  },

  /* The Crate: draggable sleeves for side work. Add an image path to
     `cover` (e.g. 'img/crate/release-1.webp') and a link to `href`. */
  crate: [
    { kind: 'Music', title: "Can't Stay Away", note: "My house remix of Don Blackman's Just Can't Stay Away. Happy, dancey and made for the club.", cover: 'assets/img/crate/cant-stay-away.webp', href: 'https://soundcloud.com/akif-abbas-585182171/cant-stay-away', colour: '#E2B23A' },
    { kind: 'Music', title: 'Fragile', note: "My afro house take on Sting's Fragile. Darker and melodic, still built for the dance floor.", cover: 'assets/img/crate/fragile.webp', href: 'https://soundcloud.com/akif-abbas-585182171/fragile', colour: '#8FA3A6' },
    { kind: 'Music', title: 'Child of Change', note: 'A jumpy, fast-paced house track made for a packed club.', cover: 'assets/img/crate/child-of-change.webp', href: 'https://soundcloud.com/akif-abbas-585182171/child-of-change', colour: '#2F5BE0' },
    { kind: 'Music', title: "It's My Life", note: "My house remix of Dr. Alban's It's My Life. A fresh, up-tempo take made to dance to.", cover: 'assets/img/crate/its-my-life.webp', href: 'https://soundcloud.com/akif-abbas-585182171/its-my-life-dr-alban-remix', colour: '#C23A6B' },
    { kind: 'Music', title: 'Thinks of You', note: "An afro house remix of Christian Padovan's soul track Tell Me Something, rebuilt with electronic synths and rhythms.", cover: 'assets/img/crate/thinks-of-you.webp', href: 'https://soundcloud.com/akif-abbas-585182171/thinks-of-you-1', colour: '#2C4BB8' },
    { kind: 'Music', title: 'Umoya', note: 'Old Bulgarian folk songs sung by women, rebuilt as afro house and amapiano. Rhythmic, made for late nights in the club.', cover: 'assets/img/crate/umoya.webp', href: 'https://soundcloud.com/akif-abbas-585182171/umoya', colour: '#9A9A96' }
  ]
};
