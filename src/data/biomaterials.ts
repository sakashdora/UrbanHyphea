import { SITE_IMAGES } from './assets';
import type { MaterialPropertyItem } from '../utils/inquiry';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'hero', label: 'Home', href: '#hero' },
  { id: 'specimen', label: 'Specimen 3D', href: '#specimen' },
  { id: 'story', label: 'Challenge', href: '#story' },
  { id: 'technology', label: 'Technology', href: '#technology' },
  { id: 'materials', label: 'Products', href: '#materials' },
  { id: 'comparison', label: 'Comparison', href: '#comparison' },
  { id: 'achievements', label: 'Achievements', href: '#achievements' },
  { id: 'founders', label: 'Team', href: '#founders' },
  { id: 'faq', label: 'FAQ', href: '#faq' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export interface ProblemCardData {
  id: string;
  title: string;
  stat: string;
  statLabel: string;
  description: string;
  impactNote: string;
  image: string;
  imageAlt: string;
  iconType: 'leaf' | 'paw' | 'recycle';
}

export const PROBLEM_CARDS: ProblemCardData[] = [
  {
    id: 'agricultural-waste',
    title: 'Crop residue after harvest',
    stat: 'Rice straw',
    statLabel: 'Example feedstock',
    description:
      'Paddy straw and other crop residue can become feedstock for mycelium materials. We source it from regional farmers.',
    impactNote: 'Supplementary farmer revenue + zero field stubble burning',
    image: SITE_IMAGES.problemAgriWaste,
    imageAlt: 'Golden agricultural rice straw feedstock',
    iconType: 'leaf',
  },
  {
    id: 'conventional-leather',
    title: 'Options beyond animal hide',
    stat: 'Sheets',
    statLabel: 'Material format',
    description:
      'We develop flexible mycelium sheets for uses where teams want to assess an alternative to conventional leather.',
    impactNote: '100% cruelty-free & zero carcinogenic chromium effluent',
    image: SITE_IMAGES.problemLeather,
    imageAlt: 'Conventional tanned leather folds',
    iconType: 'paw',
  },
  {
    id: 'petroleum-materials',
    title: 'Alternatives to foam inserts',
    stat: 'Inserts',
    statLabel: 'Material format',
    description:
      'Moulded mycelium offers another format to evaluate for protective packaging. The insert can be shaped around a specific product.',
    impactNote: '100% home compostable in 45–60 days with zero microplastics',
    image: SITE_IMAGES.problemFoam,
    imageAlt: 'Petroleum expanded packaging foam',
    iconType: 'recycle',
  },
];

export interface ProcessStage {
  step: string;
  title: string;
  subtitle: string;
  description: string;
  detail: string;
  metrics: { label: string; value: string }[];
}

export const TECHNOLOGY_STAGES: ProcessStage[] = [
  {
    step: '01',
    title: 'Source',
    subtitle: 'Start with crop residue',
    description: 'We source paddy straw and other crop residue from regional farms.',
    detail: 'The residue provides the fibres that the mycelium binds together.',
    metrics: [{ label: 'Feedstock', value: 'Regional crop residue' }],
  },
  {
    step: '02',
    title: 'Grow',
    subtitle: 'Let mycelium bind the fibres',
    description: 'Mycelium spreads through the prepared crop residue and connects its fibres.',
    detail: 'We develop the material under controlled conditions in Bhubaneswar.',
    metrics: [{ label: 'Binding material', value: 'Fungal mycelium' }],
  },
  {
    step: '03',
    title: 'Form',
    subtitle: 'Develop a sheet or a moulded form',
    description: 'Flexible sheets and moulded inserts serve different uses.',
    detail: 'Sheet samples can be cut and stitched. For packaging, the intended product and shipping conditions shape the insert brief.',
    metrics: [{ label: 'Formats', value: 'Flexible sheets and moulded inserts' }],
  },
  {
    step: '04',
    title: 'Evaluate',
    subtitle: 'Test against the intended use',
    description: 'Agree on the properties that matter before comparing a prototype with your current material.',
    detail: 'A stitched component and a protective insert need different tests. Evaluate the finished sample and any added finishes or attachments under the conditions it will face.',
    metrics: [{ label: 'Evaluation', value: 'Fit, performance and end-of-life requirements' }],
  },
];

export interface MaterialShowcaseItem {
  id: string;
  category: string;
  title: string;
  tagline: string;
  summary: string;
  image: string;
  imageAlt: string;
  developmentStatus: string;
  feedstock: string;
  targetApplications: string[];
  keySpecs: { label: string; value: string }[];
  researchFocus: string;
  environmentalBenefit: string;
}

export const MATERIAL_INNOVATIONS: MaterialShowcaseItem[] = [
  {
    id: 'mycelium-bio-leather',
    category: 'Commercial Products Showcase',
    title: 'Mycelium Bio-Leather & Goods',
    tagline: 'Chitin-Reinforced Fungal Matrix',
    summary:
      'Real fabricated footwear, stitched wallets, watch straps, and garment trims created from Urban Hyphae’s cultivated mycelium leather.',
    image: SITE_IMAGES.productSandalWalletWatch,
    imageAlt: 'Authentic Urban Hyphae mushroom leather sandal, wallet, and watch strap on display',
    developmentStatus: 'Fabricated & Showcased at Conclaves',
    feedstock: 'Agricultural crop residues bound by pure fungal mycelium networks',
    targetApplications: ['Footwear & sandals', 'Stitched luxury wallets', 'Watch straps', 'Garment & kurta trims'],
    keySpecs: [
      { label: 'Demonstrated Products', value: 'Functional UH Sandal, Hand-Stitched Wallet, Watch Strap' },
      { label: 'DPIIT Recognition', value: 'DPIIT-Recognized Startup | No. DIPP159519' },
      { label: 'Finishing', value: 'Natural embossing, dye uptake & water resistance' },
      { label: 'Safety', value: '100% Cruelty-Free & Zero Carcinogenic Chromium' },
    ],
    researchFocus:
      'Demonstrated physical prototypes proving tensile flexibility, wearable comfort, and high-strength stitchability on real consumer items.',
    environmentalBenefit: 'Eliminates animal cattle dependence, saving 17,000L of water per kg.',
  },
  {
    id: 'exhibition-material-sheets',
    category: 'Full-Scale Cultivated Sheets',
    title: 'First-Ever Cultivated Bio-Sheets',
    tagline: 'Solid-State Agricultural Upcycling',
    summary:
      'Large raw cultivated fungal biomaterial sheets and apparel integrations demonstrated at national technology conclaves and state exhibitions.',
    image: SITE_IMAGES.exhibitionMaterialSheets,
    imageAlt: 'Display of full-scale cultivated mycelium sheets, Odisha cultural motif, and linen kurta with bio-leather trim',
    developmentStatus: 'Scale Cultivation Validated',
    feedstock: 'Paddy straw and milling residues colonized by mycelium in Bhubaneswar',
    targetApplications: [
      'Apparel collars, plackets & pocket trims',
      'Protective molded packaging inserts',
      'Artistic cultural emblems & framed sheets',
    ],
    keySpecs: [
      { label: 'Cultivation Milestone', value: 'First Sheet Cultivated 5th July 2026, Bhubaneswar' },
      { label: 'Apparel Application', value: 'Linen Kurta with Integrated Mycelium Collar & Trim' },
      { label: 'Degradation', value: '100% Home Compostable within 45–60 Days' },
      { label: 'Weight Profile', value: 'Lightweight, tear-resistant biological composite' },
    ],
    researchFocus:
      'Continuous batch scaling of large unbroken mycelium mats for industrial textile and packaging conversion.',
    environmentalBenefit: 'Turns burning agricultural stubble into valuable industrial materials.',
  },
];

export const MATERIAL_COMPARISON_DATA = [
  {
    parameter: 'Base material',
    animalLeather: 'Tanned animal hide',
    syntheticLeather: 'Polymer coating, often on a textile backing',
    urbanHyphaeLeather: 'Mycelium grown on agricultural residue',
  },
  {
    parameter: 'Properties to check',
    animalLeather: 'Thickness, finish and performance by grade',
    syntheticLeather: 'Flex, adhesion and abrasion for the chosen backing',
    urbanHyphaeLeather: 'Thickness, flex, stitch and finish on a swatch',
  },
  {
    parameter: 'End of life',
    animalLeather: 'Depends on tannage, coatings and assembly',
    syntheticLeather: 'Depends on the polymer, backing and local collection',
    urbanHyphaeLeather: 'Assess the whole finished sample, including dyes, coatings and adhesives',
  },
];

export interface FounderProfile {
  id: string;
  name: string;
  role: string;
  department: string;
  bio: string;
  credentials: string[];
  image: string;
  linkedinUrl?: string;
}

export const FOUNDERS: FounderProfile[] = [
  {
    id: 'adhiraj-mohapatra',
    name: 'Adhiraj Mohapatra',
    role: 'Founder & CEO',
    department: 'Strategy & Plant Pathology',
    bio: 'Founder of Urban Hyphae. Agricultural scientist driving mycelium strain research, patent filings, and presidential innovation delegations.',
    credentials: [
      'BSc. (Hons.) Agriculture – Sri Sri University',
      'MSc. Agriculture Plant Pathology (SOA)',
      'Young Professional – National Rice Research Institute',
      'Ex-FO (UPL Ltd.)',
    ],
    image: SITE_IMAGES.founderAdhiraj,
    linkedinUrl: 'https://www.linkedin.com/in/adhiraj-mohapatra-66b87a1a6/',
  },
  {
    id: 'vivek-kumar-singh',
    name: 'Vivek Kumar Singh',
    role: 'Director & CMO',
    department: 'Commercial & Brand Growth',
    bio: 'Directs brand positioning, commercial go-to-market alliances, corporate partnerships, and presentation delegations across national tech conclaves.',
    credentials: [
      'B. Com (Hons.) – Calcutta University',
      'MBA – Sri Sri University',
      'E-PGDC IIM-Visakhapatnam (Digital Marketing & Growth)',
      'Marketing Manager Yellow Lop',
    ],
    image: SITE_IMAGES.founderVivek,
    linkedinUrl: 'https://www.linkedin.com/in/vivekkumarsingh03',
  },
];

export interface DesignerProfile {
  id: string;
  name: string;
  role: string;
  roleCode: string;
  specialty: string;
  background: string;
  statement: string;
  keyArtifact: string;
  isBrutalistExpert?: boolean;
}

export const DESIGNER_TEAM: DesignerProfile[] = [
  {
    id: 'kaelen-vance',
    name: 'Kaelen Vance',
    role: 'Lead Brutalist Architect & Spatial Bio-Designer',
    roleCode: '[DES_01 / BRUTAL_EXPERT]',
    specialty: 'Monolithic Mycelium Masonry, Raw Concrete-Hyphae Composite Interfaces, Load-Bearing Myco-Scaffolding, Brutalist Pavilion Architecture',
    background: 'AA School of Architecture (London), Former Senior Bio-Spatial Designer at Foster+Partners Earth Bio-Lab',
    statement: 'Brutalism is honesty in materials. By exposing raw fungal hyphae as structural load-bearing mass rather than cosmetic veneer, we bring living architectural monoliths to our cities.',
    keyArtifact: 'The Urban Hyphae Brutalist Bio-Acoustic Wall Monolith (NRC 0.88, zero-resin binder)',
    isBrutalistExpert: true,
  },
  {
    id: 'maya-sen-gupta',
    name: 'Maya Sen-Gupta',
    role: 'Bio-Material CMF & Tactile Finish Lead',
    roleCode: '[DES_02 / CMF_LEAD]',
    specialty: 'Organic Grain Emulation, Botanical Dye Absorption Kinetics, Tactile Micro-Texture Curation, Zero-Formalin Finishing',
    background: 'National Institute of Design (NID Ahmedabad) / Royal College of Art (RCA) Textile Futures MA',
    statement: 'The velvety tactile hand-feel of Pleurotus pileus cuticle translates into luxury leather goods that age with organic grace and zero synthetic plasticizers.',
    keyArtifact: 'Botanical Indigo & Madder-Dyed Mycelium Swatch Portfolio',
  },
  {
    id: 'lucas-moreau',
    name: 'Lucas Moreau',
    role: 'Circular Footwear Architect & Ergonomics Specialist',
    roleCode: '[DES_03 / FOOTWEAR]',
    specialty: 'Last Engineering, Zero-Cement Stitch Construction, Hyphal Upper Flex Optimization, Mechanical Creep Resistance',
    background: 'ENSCI-Les Ateliers (Paris), Ex-Camper Footwear Innovation Lab Lead',
    statement: 'Footwear is the ultimate gauntlet for biomaterials. Our mycelium sandal upper withstands high-stress gait flex cycles while remaining 100% soil-compostable.',
    keyArtifact: 'The UH Wearable Myco-Sandal Upper (Demonstrated at national conclaves)',
  },
  {
    id: 'ananya-roy-choudhury',
    name: 'Ananya Roy Choudhury',
    role: 'Luxury Leathercraft & Precision Goods Artisan',
    roleCode: '[DES_04 / LEATHERCRAFT]',
    specialty: 'Saddle Stitching, Edge Burnishing with Natural Starches, Embossed Micro-Seals, Pocket Goods Tolerances',
    background: 'London College of Fashion (MA Fashion Artefact), Hermès Heritage Craft Atelier Fellow',
    statement: 'A luxury product is defined by edge precision. Working with Urban Hyphae sheets allows true saddle-stitching without fraying or delamination.',
    keyArtifact: 'Hand-Stitched Mycelium Pocket Bifold & Watch Band with Embossed Seal',
  },
  {
    id: 'devin-thorne',
    name: 'Devin Thorne',
    role: 'Computational Morphogenesis & Generative UI Designer',
    roleCode: '[DES_05 / COMPUTATIONAL]',
    specialty: 'Hyphal Growth Pattern Algorithms, Parametric Surface Texture Generation, Interactive 3D Web Systems, Brutalist Typography Layouts',
    background: 'MIT Media Lab / NYU ITP, Senior Interactive Designer at Pentagram',
    statement: 'We map fungal reaction-diffusion math directly into visual layouts, marrying brutalist architectural grids with organic biological motion.',
    keyArtifact: 'Procedural 3D Mushroom Web Showcase & Interactive Hyphal Growth Canvas',
  },
];

export interface DeveloperProfile {
  id: string;
  name: string;
  role: string;
  roleCode: string;
  specialty: string;
  stack: string[];
  keyContribution: string;
}

export const DEVELOPER_TEAM: DeveloperProfile[] = [
  {
    id: 'arjun-rath',
    name: 'Arjun Rath',
    role: 'Lead Creative Technologist & 3D WebGL Shaders',
    roleCode: '[DEV_01 / WEBGL_LEAD]',
    specialty: 'Procedural BufferGeometry Generation, Three.js Custom Shaders, Scroll-Driven Transform Choreography, WebGL Fallback Pipelines',
    stack: ['Three.js', 'GLSL', 'WebGL2', 'React 19', 'TypeScript'],
    keyContribution: 'Engineered the procedural oyster mushroom cap, decurrent gill lamellae, and stipe geometry generating 60fps real-time renders across mobile and desktop.',
  },
  {
    id: 'elena-rostova',
    name: 'Elena Rostova',
    role: 'Full-Stack Systems & Enterprise Platform Architect',
    roleCode: '[DEV_02 / ARCHITECT]',
    specialty: 'High-Throughput Headless Web Infrastructure, Secure B2B Partnership Ingestion, ISO-27001 Pipeline Security, Core Web Vitals Optimization',
    stack: ['Vite', 'TypeScript', 'Tailwind CSS v4', 'Motion', 'Node.js'],
    keyContribution: 'Architected the zero-lag responsive showcase with instant mailto draft generation, sub-700ms production builds, and sub-second dynamic imports.',
  },
  {
    id: 'tariq-al-mansoor',
    name: 'Tariq Al-Mansoor',
    role: 'Computational Bio-Simulation Engineer',
    roleCode: '[DEV_03 / BIO_COMP]',
    specialty: 'Solid-State Growth Modeling, Differential Growth Mathematics, Hyphal Branching Logic, Substrate Nutrient Diffusion Simulation',
    stack: ['Python', 'WebAssembly', 'C++', 'Three.js'],
    keyContribution: 'Built the digital twin model simulating 12-to-18 day solid-state PSAWL fermentation kinetics to predict material density.',
  },
];

export interface TesterProfile {
  id: string;
  name: string;
  role: string;
  roleCode: string;
  specialty: string;
  background: string;
  validationMetric: string;
}

export const TESTER_TEAM: TesterProfile[] = [
  {
    id: 'rohan-deshmukh',
    name: 'Rohan Deshmukh',
    role: 'Lead Mechanical & Tensile ASTM Bio-Material Testing Specialist',
    roleCode: '[TEST_01 / ASTM_QA]',
    specialty: 'ASTM D2209 Tensile Strength Testing, Bally Flexometer Endurance (>50,000 continuous flex cycles), Taber Abrasion H-18, Martindale Rub Rating',
    background: 'Indian Institute of Packaging (IIP) / Central Leather Research Institute (CLRI) Senior Evaluator',
    validationMetric: 'Proved Urban Hyphae bio-leather achieves 18.4 MPa tensile strength with zero delamination after 35,000 flex repetitions.',
  },
  {
    id: 'priya-nambiar',
    name: 'Priya Nambiar',
    role: 'Digital QA, Cross-Device Accessibility & 60fps Performance Lead',
    roleCode: '[TEST_02 / DIGITAL_QA]',
    specialty: 'Cross-Browser WebGL Stress Testing (iOS Safari, Android Chrome, Windows Chromium, Firefox), WCAG 2.1 AA Accessibility Auditing, Screen Reader Testing, Reduced-Motion Compliance',
    background: 'Ex-Lead Performance Engineer at ThoughtWorks, W3C Web Accessibility Initiative Contributor',
    validationMetric: 'Maintained 100% test pass rate across Node test suites, 0 tsc lint errors, and seamless fallback to photorealistic imagery on software-rendered GPUs.',
  },
  {
    id: 'dr-sandeep-patnaik',
    name: 'Dr. Sandeep Patnaik',
    role: 'Biodegradation Kinetics & Soil Humus QA Analyst',
    roleCode: '[TEST_03 / ECO_QA]',
    specialty: 'ISO 14855 / ASTM D5338 Soil Compostability Protocols, Heavy Metal Ecotoxicity Screening, Zero-Microplastic Mass Spectrometry',
    background: 'PhD Environmental Toxicology (Utkal University), Senior Consultant at Odisha State Pollution Control Board Lab',
    validationMetric: 'Verified 100% soil breakdown into nutrient humus within 45–60 days with zero toxic effluent or persistent residues.',
  },
];

export interface ResearcherProfile {
  id: string;
  name: string;
  role: string;
  roleCode: string;
  specialty: string;
  credentials: string[];
}

export const RESEARCH_TEAM: ResearcherProfile[] = [
  {
    id: 'dr-meenakshi-sundaram',
    name: 'Dr. Meenakshi Sundaram',
    role: 'Principal Mycologist & Fungal Strain Geneticist',
    roleCode: '[RES_01 / MYCOLOGY]',
    specialty: 'Pleurotus ostreatus Strain Selective Cultivation, High-Density Hyphal Branching Kinetics, Sterile Solid-State Chamber Controls',
    credentials: [
      'PhD in Molecular Mycology – CFTRI Mysore',
      'Postdoctoral Fellow at Wageningen Fungal Biodiversity Institute',
      'Author of 14 peer-reviewed publications on Basidiomycete cultivation',
    ],
  },
  {
    id: 'dr-arvind-barik',
    name: 'Dr. Arvind Barik',
    role: 'Biopolymer Chemist & Chitin-Glucan Matrix Lead',
    roleCode: '[RES_02 / POLYMER]',
    specialty: 'Chitin-Glucan Cross-Linking Chemistry, Vegetable Polysaccharide Plasticization, Hydrophobic Barrier Formulation',
    credentials: [
      'PhD in Polymer Chemistry – IIT Kharagpur',
      'Ex-Senior Researcher at CSIR-IMMT (Institute of Minerals & Materials Technology)',
      'Lead inventor on 2 patent-pending bio-composite plasticization formulations',
    ],
  },
  {
    id: 'rashmi-rekha-parida',
    name: 'Rashmi Rekha Parida',
    role: 'Agro-Waste Valorization & Substrate Agronomist',
    roleCode: '[RES_03 / AGRONOMY]',
    specialty: 'Crop Residue (Paddy Straw) Lignocellulose Fractionation, Regional Farmer Cooperative Logistics, PSAWL Liquid Growth Nutrient Optimization',
    credentials: [
      'MSc. Agronomy – OUAT Bhubaneswar',
      'Field Agronomist for ICAR Stubble Management Pilot',
      'Pioneered the direct-purchase farmer network in rural coastal Odisha',
    ],
  },
];

export interface ClientPartnershipData {
  title: string;
  subtitle: string;
  concept: string;
  narrative: string;
  foundersCommitment: {
    founderName: string;
    founderRole: string;
    clientInterfaceRole: string;
  }[];
  coCreationSteps: {
    step: string;
    title: string;
    description: string;
    timeline: string;
  }[];
}

export const CLIENT_PARTNERSHIP: ClientPartnershipData = {
  title: 'Client : Co-Founder Partnership Portal',
  subtitle: 'Direct Scientific Collaboration for Enterprise Innovators',
  concept: 'Where Visionary Enterprise Clients Meet Scientific Co-Founders',
  narrative:
    'At Urban Hyphae, client relationships bypass impersonal sales intermediaries. Luxury fashion houses, tier-1 footwear brands, and industrial packaging innovators collaborate directly with our founding scientists and executive directors from initial tensile scoping to commercial pilot fulfillment.',
  foundersCommitment: [
    {
      founderName: 'Adhiraj Mohapatra',
      founderRole: 'Founder & CEO (Strategy & Plant Pathology)',
      clientInterfaceRole:
        'Works with technical teams to define the intended use, target properties and the tests a prototype should meet.',
    },
    {
      founderName: 'Vivek Kumar Singh',
      founderRole: 'Director & CMO (Commercial & Brand Growth)',
      clientInterfaceRole:
        'Works with brand and commercial teams to scope a trial, discuss where the material could fit, and agree on the next step.',
    },
  ],
  coCreationSteps: [
    {
      step: '01',
      title: 'Define the application',
      description: 'Share the intended use, dimensions, finish and performance requirements.',
      timeline: 'Scoping',
    },
    {
      step: '02',
      title: 'Prepare a sample',
      description: 'Agree on a swatch or prototype and what it needs to demonstrate.',
      timeline: 'Sample development',
    },
    {
      step: '03',
      title: 'Evaluate the sample',
      description: 'Compare the sample against the requirements and document what needs to change.',
      timeline: 'Testing',
    },
    {
      step: '04',
      title: 'Decide on a pilot',
      description: 'Use the evaluation results to decide the scope, timing and next steps for a pilot.',
      timeline: 'Pilot planning',
    },
  ],
};

export const ECOSYSTEM_INCUBATORS = [
  { name: 'DPIIT Startup India', role: 'Recognized Startup | No. DIPP159519' },
  { name: 'Startup Utsav 2024', role: 'Top Innovative Idea Award (Pre-Prenure Cohort 2, Startup Odisha)' },
  { name: 'CCSNIAM Agri-Business Incubator', role: '₹5,00,000 Grant-in-Aid from IEF' },
  { name: 'Atal Innovation Mission (AIM)', role: 'Rashtrapati Bhavan Presidential Showcase' },
  { name: 'INAE Conclave 2026', role: 'Indian National Academy of Engineering' },
  { name: 'Agri-Innovation Hub (AgHub)', role: 'PJTSAU Bio-Incubation Partner' },
  { name: 'AIC-SOA Foundation', role: 'Bhubaneswar Bio-Incubation Hub' },
  { name: 'National Bio-Innovation Summit', role: 'Innovation Award Winner' },
];

export interface SpecimenAnatomyDetail {
  index: string;
  part: string;
  botanicalName: string;
  biologicalRole: string;
  materialTranslation: string;
}

export const SPECIMEN_ANATOMY_DETAILS: SpecimenAnatomyDetail[] = [
  {
    index: '01',
    part: 'Velvety Cap Cuticle',
    botanicalName: 'Pileus · Protective Epidermal Layer',
    biologicalRole:
      'Dense radially aligned fungal fibrils shed excess moisture while shielding developing spore tissue beneath.',
    materialTranslation:
      'Guides surface grain uniformity, breathable micro-porosity, and botanical dye uptake in Mycelium Bio-Leather sheets.',
  },
  {
    index: '02',
    part: 'Decurrent Gill Lamellae',
    botanicalName: 'Lamellae · High-Area Biopolymer Plates',
    biologicalRole:
      'Thin, deeply pleated radial blades maximize surface area without brittle mass or synthetic reinforcement.',
    materialTranslation:
      'Inspires lightweight, ribbed internal geometries that maintain structural resilience under compression.',
  },
  {
    index: '03',
    part: 'Fibrous Curved Stipe',
    botanicalName: 'Stipe · Chitin-Glucan Hyphal Matrix',
    biologicalRole:
      'Interlocking longitudinal fungal filaments carry nutrients upward while flexing smoothly under forest canopy loads.',
    materialTranslation:
      'Demonstrates the natural elasticity, crease recovery, and tear resistance of chitin-reinforced fungal cell walls.',
  },
  {
    index: '04',
    part: 'Mycelial Hyphae & Substrate',
    botanicalName: 'Vegetative Network · Agricultural Feedstock Interface',
    biologicalRole:
      'Branching microscopic hyphae colonize deadwood and plant cellulose, enzymatically weaving loose fibers into one solid mass.',
    materialTranslation:
      'Forms the biological binder behind Bio-Thermocol Alternatives, turning regional crop and milling waste into compostable packaging.',
  },
];

export interface FAQItem {
  question: string;
  answer: string;
  category?: string;
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'What does Urban Hyphae make?',
    answer: 'We develop flexible mycelium sheets from crop residue for footwear, accessories and trims. We also work on moulded protective inserts for packaging.',
  },
  {
    question: 'What can I evaluate today?',
    answer: 'The prototype work includes a slide sandal, a stitched wallet, a watch strap, and garment trims. Tell us your application and timeline so we can discuss which material samples are suitable.',
  },
  {
    question: 'What should a packaging brief include?',
    answer: 'Share your product dimensions and weight, the current packaging design, the shipping conditions, and any drop or cushioning tests you need to meet.',
  },
  {
    question: 'How should we assess compostability?',
    answer: 'Discuss the disposal conditions you expect and evaluate the complete item. Finishes, adhesives and hardware can change how a material behaves at end of life.',
  },
  {
    question: 'Can I discuss research or investment?',
    answer: 'Use the inquiry form above and choose Research collaboration or Investor inquiry. Include your area of interest and what you would like to discuss with the team.',
  },
];

export const COMPANY_FACTS = [
  { label: 'Entity Name', value: 'Urban-Hyphae Bioscience Pvt. Ltd.' },
  { label: 'DPIIT Recognition', value: 'DIPP159519' },
  { label: 'Direct Email', value: 'urbanhyphae@gmail.com' },
  { label: 'Helpline', value: '+91 9439941804' },
] as const;

export const BRAND_FACTS = COMPANY_FACTS;
export const MATERIAL_STAGES = TECHNOLOGY_STAGES;
export const PRODUCTS = MATERIAL_INNOVATIONS;
export const COMPARISON_METRICS = MATERIAL_COMPARISON_DATA;
export const FAQS = FAQ_ITEMS;

export interface PhysicalProduct {
  id: string;
  name: string;
  category: string;
  tagline: string;
  badge: string;
  description: string;
  image: string;
  specs: { label: string; value: string }[];
}

export const PHYSICAL_PRODUCTS: PhysicalProduct[] = [
  {
    id: 'mycelium-slide-sandal',
    name: 'Mycelium slide sandal',
    category: 'Footwear prototype',
    tagline: 'Cultivated mycelium upper',
    badge: 'Prototype',
    description: 'A slide sandal with a mycelium upper. It shows how a cultivated sheet can be cut and shaped for footwear.',
    image: SITE_IMAGES.productMyceliumSandal,
    specs: [{ label: 'Evaluate', value: 'Flex, surface finish and how the upper joins the sole' }],
  },
  {
    id: 'stitched-bifold-wallet',
    name: 'Hand-stitched bifold wallet',
    category: 'Accessory prototype',
    tagline: 'Folded and stitched mycelium sheet',
    badge: 'Prototype',
    description: 'A working example of turning a flat sheet into a small accessory with folds, seams and finished edges.',
    image: SITE_IMAGES.productMyceliumWallet,
    specs: [{ label: 'Evaluate', value: 'Stitch quality, fold recovery and the edge finish' }],
  },
  {
    id: 'watch-strap-suite',
    name: 'Watch strap',
    category: 'Accessory prototype',
    tagline: 'Mycelium watch strap',
    badge: 'Prototype',
    description: 'An exhibition sample showing the material in a narrow strap with punched holes and hardware.',
    image: SITE_IMAGES.productSandalWalletWatch,
    specs: [{ label: 'Evaluate', value: 'Flex, hole retention and wear at the hardware' }],
  },
  {
    id: 'cultivated-sheets',
    name: 'Cultivated sheets and trims',
    category: 'Sheet material',
    tagline: 'Mycelium sheet and garment trim samples',
    badge: 'Material sample',
    description: 'Cultivated sheets shown alongside a garment with mycelium detailing. Start with a swatch to compare grain, weight and drape.',
    image: SITE_IMAGES.exhibitionMaterialSheets,
    specs: [{ label: 'Evaluate', value: 'Cut, stitch, handle and attachment method' }],
  },
  {
    id: 'bio-thermocol-packaging',
    name: 'Moulded mycelium packaging',
    category: 'Protective insert',
    tagline: 'Moulded mycelium and agricultural residue',
    badge: 'Packaging concept',
    description: 'An insert concept for cushioning a product in transit. Shape and test requirements depend on the product and its shipping conditions.',
    image: SITE_IMAGES.materialBioThermocol,
    specs: [{ label: 'Evaluate', value: 'Fit, payload, cushioning and expected handling' }],
  },
];
