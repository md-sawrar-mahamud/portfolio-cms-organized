/* ==========================================================================
   Canonical Default Portfolio Data (Shared by Public Site & Admin Dashboard)
   Used as fallback before customization and for 1-click DB initialization.
   ========================================================================== */

export const DEFAULT_PROFILE = {
  brand_name: 'Sarwar',
  brand_tag: 'CE · DU',
  site_title: 'Md. Sarwar Mahamud — Civil Engineering & Leadership Portfolio',

  /* Hero Section */
  status_text: 'Open to Research & Engineering Opportunities',
  eyebrow: 'Mymensingh, Bangladesh',
  first_name: 'Md.',
  highlight_name: 'Sarwar Mahamud',
  roles: [
    'Civil Engineering Student · MEC (DU)',
    'Structural & BIM Design Enthusiast',
    'Engineering Research & Review Writer',
    'Champion — Truss Formers Competition',
    'Youth & Humanitarian Volunteer Leader'
  ],
  lede: 'Civil Engineering undergraduate at Mymensingh Engineering College, University of Dhaka — engineering resilient structural, geotechnical, and transportation systems while leading research, climate advocacy, and youth initiatives across Bangladesh.',
  profile_image: 'assets/photos/profile.jpg',
  hero_bg_image: 'assets/photos/hero.jpg',
  hero_cap_left: 'Mymensingh Engineering College (DU)',
  hero_cap_right: 'B.Sc. Civil Eng.',
  badge1_icon: 'fa-solid fa-trophy',
  badge1_title: 'Champion · Truss Formers',
  badge1_sub: 'ecCEentric-26 Structural Contest',
  badge2_icon: 'fa-solid fa-award',
  badge2_title: 'Best Campus Ambassador',
  badge2_sub: 'ASCE Student Chapter DUET',

  /* Direct & Social Links */
  email: 'mdsmsakib2003@gmail.com',
  phone: '+8801521736354',
  phone_display: '+880 1521-736354',
  whatsapp: 'https://wa.me/8801521736354',
  linkedin: 'https://www.linkedin.com/in/md-sarwar-mahamud/',
  facebook: 'https://www.facebook.com/md.sarwar.mahamud03',
  instagram: 'https://www.instagram.com/md_sarwar_mahamud/',
  twitter: 'https://x.com/sarwar_mahamud0',
  website: 'https://mdsarwarmahamud.netlify.app/',

  /* About & Home Bento */
  about_image: 'assets/photos/formal.jpg',
  about_meta: [
    { label: 'Affiliation', value: 'MEC · Univ. of Dhaka' },
    { label: 'Base', value: 'Mymensingh, BD' },
    { label: 'Nationality', value: 'Bangladeshi' },
    { label: 'Degree', value: 'B.Sc. Civil Eng.' }
  ],
  about_paragraphs: [
    'I am Md. Sarwar Mahamud, an undergraduate Civil Engineering student at Mymensingh Engineering College, University of Dhaka, driven by a deep interest in Structural Engineering, Geotechnical Engineering, Transportation Systems, Construction Technology, and Climate-Resilient Infrastructure.',
    'Alongside rigorous engineering coursework and CAD/BIM software mastery, I actively pursue scientific review writing, youth climate advocacy, academic moderation, journalism, and humanitarian volunteering — cultivating analytical precision, communication clarity, and steady team leadership.',
    'My goal is to bridge modern computational engineering with sustainable material innovation to help build safer, greener, and more resilient communities.'
  ],
  about_highlights: [
    { icon: 'fa-solid fa-trophy', title: 'Champion — Truss Formers', sub: 'ecCEentric-26 structural design & load-testing contest' },
    { icon: 'fa-solid fa-award', title: 'Best Campus Ambassador', sub: 'CEvilization Session 2, ASCE Student Chapter DUET' },
    { icon: 'fa-solid fa-square-root-variable', title: 'National Round Qualifier', sub: 'Bangladesh Mathematical Olympiad (BdMO)' },
    { icon: 'fa-solid fa-shield-halved', title: 'BKSP Youth Training', sub: 'Judo, Karate, Taekwondo & Shooting fundamentals' }
  ],
  bento_intro: 'Pursuing a B.Sc. in Civil Engineering at Mymensingh Engineering College with hands-on focus across structural analysis, BIM modelling, geospatial mapping, and disaster-resilient urban systems.',
  pillars: [
    { icon: 'fa-solid fa-building-shield', title: 'Structural & BIM', sub: 'ETABS, SAFE, Revit Structure & load-tested truss systems' },
    { icon: 'fa-solid fa-layer-group', title: 'Geotechnical & Water', sub: 'Foundation engineering, soil mechanics & hydrology' },
    { icon: 'fa-solid fa-road-bridge', title: 'Transportation & GIS', sub: 'AutoCAD Civil 3D corridors & open-source spatial mapping' },
    { icon: 'fa-solid fa-earth-asia', title: 'Climate Resilience', sub: 'DRR, Early Warning Systems & sustainable materials research' }
  ],
  digcomp: [
    { label: 'Information & Data Literacy', level: '6 / 6 Advanced', pct: 100 },
    { label: 'Digital Content & CAD Creation', level: '6 / 6 Advanced', pct: 100 },
    { label: 'Communication & Collaboration', level: '6 / 6 Advanced', pct: 100 },
    { label: 'Problem Solving & Cyber Safety', level: '6 / 6 Advanced', pct: 100 }
  ],
  languages: [
    { name: 'Bengali', level: 'Mother Tongue', desc: 'Native fluency in academic, technical, and journalistic writing.' },
    { name: 'English', level: 'CEFR B2 / B1', desc: 'B2 Listening & Reading · B1 Writing & Spoken Interaction.' },
    { name: 'Hindi', level: 'CEFR C1 / A2', desc: 'C1 Proficient Listening · A2 Spoken Interaction.' }
  ],

  /* Research Themes */
  research_themes: [
    { badge: 'Research Theme 01', title: 'Innovative & Sustainable Construction Materials', desc: 'Evaluating lightweight, floating, and eco-efficient concrete technologies to reduce embodied carbon while preserving structural durability.' },
    { badge: 'Research Theme 02', title: 'Climate-Adaptive & Flood-Resilient Infrastructure', desc: 'Integrating hydrology, geospatial risk mapping, and resilient structural design for deltaic and flood-prone regions in Bangladesh.' }
  ],

  /* CTA & Footer */
  cta_eyebrow: 'Collaborate',
  cta_title: "Let's Build Something Impactful Together",
  cta_body: 'Available for civil engineering internships, research collaborations, youth leadership programs, and technical writing opportunities.',
  footer_bio: 'Civil Engineering student at Mymensingh Engineering College (University of Dhaka), dedicated to structural innovation, research, and community leadership.',
  footer_name: 'Md. Sarwar Mahamud',
  footer_tagline: 'Civil Engineering Student · Research Enthusiast · Volunteer Leader · Content Writer',
  footer_copy: '© 2026 Md. Sarwar Mahamud · All rights reserved'
};

export const DEFAULT_NAV = [
  { label: 'Home', href: 'index.html' },
  { label: 'About', href: 'about.html' },
  { label: 'Education', href: 'education.html' },
  { label: 'Skills', href: 'skills.html' },
  { label: 'Training', href: 'training.html' },
  { label: 'Research', href: 'research.html' },
  { label: 'Experience', href: 'experience.html' },
  { label: 'Achievements', href: 'achievements.html' },
  { label: 'Certificates', href: 'certificates.html' },
  { label: 'Gallery', href: 'gallery.html' },
  { label: 'Travels', href: 'travels.html' },
  { label: 'Contact', href: 'contact.html' }
];

export const DEFAULT_STATS = [
  { icon: 'fa-solid fa-certificate', target: 17, suffix: '+', label: 'Certificates Earned' },
  { icon: 'fa-solid fa-helmet-safety', target: 9, suffix: '+', label: 'Specialized Trainings' },
  { icon: 'fa-solid fa-bullhorn', target: 14, suffix: '+', label: 'Ambassador Programs' },
  { icon: 'fa-solid fa-flask', target: 2, suffix: '', label: 'Research Works' },
  { icon: 'fa-solid fa-medal', target: 6, suffix: '+', label: 'Honors & Awards' },
  { icon: 'fa-solid fa-users-gear', target: 6, suffix: '+', label: 'Leadership Roles' }
];

export const DEFAULT_EDUCATION = [
  {
    title: 'B.Sc. in Civil Engineering',
    institution: 'Mymensingh Engineering College · University of Dhaka',
    dates: 'Oct 2023 — Present',
    location: 'Mymensingh, Bangladesh',
    badge: 'EQF Level 6',
    description: 'Comprehensive undergraduate engineering curriculum covering Structural Engineering, Geotechnical & Foundation Engineering, Transportation Engineering, Environmental & Water Resources Engineering, Surveying, Construction Materials, Quantity Surveying, Construction Management, CAD & BIM, Engineering & Fluid Mechanics, Hydrology, Technical Communication, and Civil Engineering Research.',
    tags: ['Structural Engineering', 'Geotechnical & Foundation', 'Transportation', 'Water Resources & Hydrology', 'CAD & BIM', 'Quantity Surveying', 'Construction Management'],
    featured: true
  },
  {
    title: 'Higher Secondary Certificate (Science)',
    institution: 'Shahdowla Government College, Rajshahi',
    dates: 'Sep 2020 — Feb 2023',
    location: 'Rajshahi, Bangladesh',
    badge: 'EQF Level 4',
    description: 'Completed upper-secondary concentration in Physics, Chemistry, Higher Mathematics, Biology, Information & Communication Technology (ICT), English, and Bengali — emphasizing scientific reasoning, quantitative modelling, and laboratory experimentation.',
    tags: ['Physics', 'Higher Mathematics', 'Chemistry', 'ICT', 'Laboratory Practicals'],
    featured: false
  },
  {
    title: 'Secondary School Certificate (Science)',
    institution: 'Manigram High School, Bagha, Rajshahi',
    dates: 'Jan 2015 — May 2020',
    location: 'Bagha, Rajshahi',
    badge: 'EQF Level 3',
    description: 'Developed early analytical thinking, mathematical problem-solving, and foundational scientific literacy across Physics, Chemistry, Mathematics, Biology, and ICT.',
    tags: ['Science Stream', 'Analytical Problem Solving', 'Quantitative Reasoning'],
    featured: false
  }
];

export const DEFAULT_SKILLS = [
  { title: 'AutoCAD & Civil 3D', badge: 'CAD · Civil', category: 'engineering', icon: 'fa-solid fa-drafting-compass', description: '2D/3D engineering drafting, terrain modelling, alignments, and civil site design.', show_on_home: true },
  { title: 'ETABS & SAFE', badge: 'Structural', category: 'engineering', icon: 'fa-solid fa-building', description: 'Structural frame modelling, seismic/wind load analysis, slab and foundation design.', show_on_home: true },
  { title: 'Revit Structure', badge: 'BIM', category: 'engineering', icon: 'fa-solid fa-cubes', description: 'Parametric Building Information Modelling, rebar detailing, and structural documentation.', show_on_home: true },
  { title: 'SketchUp', badge: '3D Visualization', category: 'engineering', icon: 'fa-solid fa-pen-ruler', description: 'Conceptual 3D architectural modelling and structural visualization.', show_on_home: true },
  { title: 'Open Source GIS', badge: 'Geospatial', category: 'data engineering', icon: 'fa-solid fa-map-location-dot', description: 'Spatial data management, coordinate systems, digital cartography, and mapping.', show_on_home: true },
  { title: 'Database Programming', badge: '360hr BTEB', category: 'data', icon: 'fa-solid fa-database', description: 'SQL querying, relational database design, data modelling, and database security.', show_on_home: true },
  { title: 'MS Office Suite', badge: '360hr BTEB', category: 'data', icon: 'fa-solid fa-file-excel', description: 'Advanced Excel spreadsheet analysis, Word technical documentation, PowerPoint & Access.', show_on_home: false },
  { title: 'Cyber Hygiene & Digital Safety', badge: 'Security', category: 'data', icon: 'fa-solid fa-shield-heart', description: 'Data protection, threat mitigation, digital literacy, and WordPress publishing.', show_on_home: false },
  { title: 'Scientific & Review Writing', badge: 'Academic', category: 'research', icon: 'fa-solid fa-magnifying-glass-chart', description: 'Literature synthesis, technical manuscripts, and sustainable construction materials research.', show_on_home: true },
  { title: 'Content & News Writing', badge: 'Editorial', category: 'research', icon: 'fa-solid fa-pen-nib', description: 'Digital storytelling, academic question moderation, copywriting, and field reporting.', show_on_home: false },
  { title: 'Leadership & Coordination', badge: 'Management', category: 'research', icon: 'fa-solid fa-people-group', description: 'Batch representation, volunteer mobilization, event delivery, and conflict resolution.', show_on_home: true },
  { title: 'Communication (EN / BN / HI)', badge: 'Multilingual', category: 'research', icon: 'fa-solid fa-language', description: 'Native Bengali, CEFR B2/B1 English proficiency, and C1 Hindi listening comprehension.', show_on_home: false }
];

export const DEFAULT_TRAINING = [
  {
    title: 'Fundamental Training on Self-Defense for Youths',
    organization: 'Bangladesh Krira Shikkha Protisthan (BKSP), Ministry of Youth & Sports',
    dates: '05 Jun — 19 Jun 2026',
    location: 'BKSP, Sylhet',
    badge: '',
    category: 'youth',
    description: 'Practical training in Judo, Karate, Taekwondo, and Shooting fundamentals alongside physical conditioning, personal safety awareness, discipline, teamwork, and mental resilience.',
    tags: ['Shooting', 'Martial Arts', 'Discipline', 'Youth Leadership'],
    featured: true
  },
  {
    title: 'Youth in Climate Resilience Training Program',
    organization: 'Practical Action Bangladesh',
    dates: 'Dec 2025 — Jun 2026',
    location: 'CCDB Climate Centre, Gazipur',
    badge: '',
    category: 'resilience',
    description: 'Six-month program in Climate Change Adaptation, Disaster Risk Reduction (DRR), Early Warning Systems (EWS), Community-Based Disaster Management, Risk Assessment, and Climate Action Planning.',
    tags: ['Climate Adaptation', 'DRR', 'Early Warning Systems', 'Sustainable Planning'],
    featured: true
  },
  {
    title: 'Basic & First Aid Training Program',
    organization: 'Bangladesh Red Crescent Society',
    dates: '13 May — 14 May 2026',
    location: 'Mymensingh',
    badge: '',
    category: 'resilience',
    description: 'Hands-on certification in CPR, emergency response protocols, patient assessment, trauma/injury management, and humanitarian disaster coordination.',
    tags: ['CPR', 'First Aid', 'Disaster Response'],
    featured: false
  },
  {
    title: 'Youth for Animal Protection: Training & Action',
    organization: 'Lal Sabuj Society',
    dates: '05 May 2026',
    location: 'Mymensingh',
    badge: '',
    category: 'youth',
    description: 'Animal welfare practices, community awareness campaigns, civic advocacy, and volunteer social-action coordination.',
    tags: ['Advocacy', 'Community Action'],
    featured: false
  },
  {
    title: 'Cyber Hygiene Training',
    organization: 'The Asia Foundation & SAJIDA Foundation',
    dates: '22 Apr 2026',
    location: 'Dhaka',
    badge: '',
    category: 'technical',
    description: 'Data protection, phishing and cyber threat identification, password security, digital privacy, and risk mitigation fundamentals.',
    tags: ['Cyber Hygiene', 'Data Privacy', 'Digital Security'],
    featured: false
  },
  {
    title: 'Fundamentals of Open Source GIS',
    organization: 'Mind Luster',
    dates: 'Apr 2025',
    location: 'Mymensingh',
    badge: '',
    category: 'technical',
    description: 'Spatial data management, open-source GIS workflows, digital mapping, coordinate reference systems, cartography, and geospatial visualization.',
    tags: ['GIS', 'Spatial Analysis', 'Cartography'],
    featured: false
  },
  {
    title: 'Database Programming (360hr National Course)',
    organization: 'Bangladesh Technical Education Board (BTEB)',
    dates: 'Jul 2022 — Dec 2022',
    location: 'Rajshahi',
    badge: '360 Hours',
    category: 'technical',
    description: 'Relational database design, SQL querying & data manipulation, entity-relationship data modelling, database security, and application development.',
    tags: ['SQL', 'Relational Databases', 'Data Modelling'],
    featured: false
  },
  {
    title: 'Computer Office Application (360hr National Course)',
    organization: 'Bangladesh Technical Education Board (BTEB)',
    dates: 'Jul 2020 — Dec 2020',
    location: 'Rajshahi',
    badge: '360 Hours',
    category: 'technical',
    description: 'Microsoft Word, Excel, PowerPoint & Access, spreadsheet analysis, formal technical documentation, presentation design, and digital office operations.',
    tags: ['MS Excel', 'MS Word', 'PowerPoint', 'MS Access'],
    featured: false
  }
];

export const DEFAULT_EXPERIENCE = [
  {
    title: 'Content Writer',
    organization: 'Youth School for Social Entrepreneurs (YSSE)',
    dates: 'May 2026 — Present',
    location: 'Mymensingh, Bangladesh',
    category: 'editorial',
    description: 'Researching and writing articles, blogs, and audience-focused digital content on youth development, social entrepreneurship, education, and community impact while supporting editorial strategy and outreach campaigns.',
    tags: ['Content Strategy', 'Copywriting', 'Editing & Proofreading', 'Digital Storytelling'],
    featured: true,
    show_on_home: true
  },
  {
    title: 'Question & Solution Book Moderator',
    organization: 'Pacemaker Academic and Admission Programme',
    dates: 'Oct 2024 — Present',
    location: 'Mymensingh, Bangladesh',
    category: 'academic editorial',
    description: 'Reviewing, editing, and moderating SSC & HSC examination questions, model tests, and solution manuals — upholding technical accuracy, clarity, and formatting consistency for 2025 & 2026 candidates.',
    tags: ['Academic Assessment', 'Question Moderation', 'Quality Assurance'],
    featured: true,
    show_on_home: true
  },
  {
    title: 'Class Representative, Batch 2022–23',
    organization: 'Department of Civil Engineering, Mymensingh Engineering College',
    dates: 'Sep 2024 — Nov 2025',
    location: 'Mymensingh Engineering College',
    category: 'leadership academic',
    description: 'Represented Civil Engineering Batch 2022–23 before faculty and departmental administration, streamlined academic communication, and coordinated departmental and co-curricular events.',
    tags: ['Student Representation', 'Event Coordination', 'Conflict Resolution'],
    featured: false,
    show_on_home: false
  },
  {
    title: 'Secretary of Education, Science & Technology — Central Committee',
    organization: 'Rokto Bondhu Secchasebi Songothon (RBSS)',
    dates: 'Feb 2021 — Present',
    location: 'Rajshahi, Bangladesh',
    category: 'leadership',
    description: 'Steering-committee member leading STEM and public-health education initiatives, coordinating voluntary blood-donation drives, emergency donor-recipient matching, and volunteer capacity building.',
    tags: ['Steering Committee', 'Volunteer Management', 'Humanitarian Outreach'],
    featured: true,
    show_on_home: true
  },
  {
    title: 'Floating Correspondent (Part-time)',
    organization: 'The Daily Sotter Sokal',
    dates: 'Apr 2020 — Dec 2023',
    location: 'Mohonpur, Rajshahi',
    category: 'editorial',
    description: 'Reported community events and public-interest stories through field visits, interviews, and fact-checking, managing online news publication via WordPress.',
    tags: ['Journalism', 'Field Reporting', 'Fact-Checking', 'WordPress'],
    featured: false,
    show_on_home: false
  },
  {
    title: 'Computer Trainer & Freelancer',
    organization: 'Mata Pita Outsourcing Institute',
    dates: 'Jan 2018 — Oct 2026',
    location: 'Rajshahi, Bangladesh',
    category: 'academic',
    description: 'Trained and mentored learners in Microsoft Office (Word, Excel, PowerPoint), digital literacy, online research, lead generation, and remote freelancing workflows.',
    tags: ['IT Training', 'MS Office', 'Digital Literacy', 'Mentoring'],
    featured: false,
    show_on_home: false
  }
];

export const DEFAULT_ACHIEVEMENTS = [
  { title: 'Champion, Truss Formers', mark: 'Competition', icon: 'fa-solid fa-trophy', description: 'First-place winner at the ecCEentric-26 structural truss design, fabrication, and load-testing competition.', show_on_home: true },
  { title: 'Best Campus Ambassador', mark: 'Recognition', icon: 'fa-solid fa-award', description: 'Recognized for top national campus outreach at CEvilization Session 2, organized by ASCE Student Chapter DUET.', show_on_home: true },
  { title: 'National Round Qualifier', mark: 'Academic', icon: 'fa-solid fa-square-root-variable', description: 'Qualified for the National Round of the Bangladesh Mathematical Olympiad (BdMO).', show_on_home: true },
  { title: 'Blood Donation & Health Drives', mark: 'Humanitarian', icon: 'fa-solid fa-droplet', description: 'Leading ongoing emergency blood-support and awareness campaigns with Rokto Bondhu Secchasebi Songothon.', show_on_home: false },
  { title: 'Youth Manifesto for a Green City', mark: 'Climate Advocacy', icon: 'fa-solid fa-leaf', description: 'Contributed directly to youth-led urban sustainability, climate adaptation, and green-infrastructure advocacy.', show_on_home: false },
  { title: 'Social Development Initiatives', mark: 'Community', icon: 'fa-solid fa-hands-holding-circle', description: 'Active mobilization across community resilience, first-aid readiness, and youth skill-building programs.', show_on_home: false }
];

export const DEFAULT_CONTACTS = [
  { label: 'Email', display: 'mdsmsakib2003@gmail.com', href: 'mailto:mdsmsakib2003@gmail.com', icon: 'fa-solid fa-envelope', copy_value: 'mdsmsakib2003@gmail.com' },
  { label: 'Phone', display: '+880 1521-736354', href: 'tel:+8801521736354', icon: 'fa-solid fa-phone', copy_value: '+8801521736354' },
  { label: 'WhatsApp', display: 'Chat on WhatsApp ↗', href: 'https://wa.me/8801521736354', icon: 'fa-brands fa-whatsapp', copy_value: '' },
  { label: 'LinkedIn', display: 'md-sarwar-mahamud ↗', href: 'https://www.linkedin.com/in/md-sarwar-mahamud/', icon: 'fa-brands fa-linkedin-in', copy_value: '' },
  { label: 'Facebook', display: 'md.sarwar.mahamud03 ↗', href: 'https://www.facebook.com/md.sarwar.mahamud03', icon: 'fa-brands fa-facebook-f', copy_value: '' },
  { label: 'Instagram', display: '@md_sarwar_mahamud ↗', href: 'https://www.instagram.com/md_sarwar_mahamud/', icon: 'fa-brands fa-instagram', copy_value: '' },
  { label: 'X (Twitter)', display: '@sarwar_mahamud0 ↗', href: 'https://x.com/sarwar_mahamud0', icon: 'fa-brands fa-x-twitter', copy_value: '' },
  { label: 'Web', display: 'mdsarwarmahamud.netlify.app', href: 'https://mdsarwarmahamud.netlify.app/', icon: 'fa-solid fa-globe', copy_value: '' }
];

export const DEFAULT_MEDIA = [
  { kind: 'gallery', url: 'assets/photos/hero.jpg', title: 'Campus & Field Perspective', link: '' },
  { kind: 'gallery', url: 'assets/photos/nature.jpg', title: 'Nature & Site Exploration', link: '' },
  { kind: 'gallery', url: 'assets/photos/formal.jpg', title: 'Formal Academic Portrait', link: '' },
  { kind: 'gallery', url: 'assets/photos/profile.jpg', title: 'Mymensingh Engineering College', link: '' },
  ...Array.from({ length: 14 }, (_, i) => ({
    kind: 'ambassador',
    url: `assets/ambassador/${i + 1}.jpg`,
    title: `Campus Ambassador Program ${String(i + 1).padStart(2, '0')}`,
    link: ''
  })),
  ...Array.from({ length: 17 }, (_, i) => ({
    kind: 'certificate',
    url: `assets/certificates/c${i + 1}.jpg`,
    title: `Certificate ${String(i + 1).padStart(2, '0')}`,
    link: ''
  }))
];

export const SEEDABLE_COLLECTIONS = {
  stats: DEFAULT_STATS,
  education: DEFAULT_EDUCATION,
  skills: DEFAULT_SKILLS,
  training: DEFAULT_TRAINING,
  experience: DEFAULT_EXPERIENCE,
  achievements: DEFAULT_ACHIEVEMENTS,
  contacts: DEFAULT_CONTACTS,
  media: DEFAULT_MEDIA
};
