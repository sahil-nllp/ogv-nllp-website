export interface Project {
    id: string;
    name: string;
    industry: string; // the category shown in the ledger and the drawer chip
    outcome: string; // the one-liner shown in the ledger
    eyebrow: string; // the tag line above the name in the drawer
    description: string; // the drawer's body copy
    // "N sprints (D days)". Leave it out while the number isn't confirmed: the node gets a mid size,
    // the ledger shows a dash, and the totals count only the builds that have one.
    duration?: string;
    scope: string[];
    tools: string[];
    coverImage: string;
    link: string; // The URL slug to a dedicated project page (to be built later)
}

// Order here is the order of the ledger on /ventures?track=clients.
export const projectsData: Project[] = [
    {
        id: 'buildcert',
        name: 'Buildcert',
        industry: 'ConTech / iOS',
        outcome: 'Custom iOS app for site governance & field inspections',
        eyebrow: 'ConTech & field governance // iOS infrastructure',
        description:
            'Plumbing mobile-first field infrastructure via a custom iOS application—digitising site governance, certification workflows, and real-time compliance inspections from the ground up.',
        // TODO(owner): sprint count
        scope: [],
        tools: [],
        coverImage: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=2670&auto=format&fit=crop', // Site inspection team
        link: '/ventures/buildcert'
    },
    {
        id: 'helfie',
        name: 'Helfie',
        industry: 'Digital Biomarkers',
        outcome: 'Proprietary healthcare IP stack & acquired biomarker tech',
        eyebrow: 'Digital biomarkers & IP acquisition // Healthcare R&D',
        description:
            'Plumbing a proprietary digital biomarker R&D and healthcare IP stack designed to expand defensible enterprise value—resulting in the direct acquisition of one of the core developed technologies by Helfie.',
        duration: '9 sprints (270 days)',
        scope: [
            'Scope definition',
            'Team allocation',
            'Software architecture',
            'Cough sound sample collection',
            'Algorithm and model validation',
            'Clinical validation'
        ],
        tools: ['AI model development', 'Clinical data validation', 'Audio signal processing'],
        coverImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=2670&auto=format&fit=crop', // Clinician on mobile (mobile diagnostics)
        link: '/ventures/helfie'
    },
    {
        id: 'onephenix',
        name: 'OnePhenix',
        industry: 'Clinical PMS',
        outcome: 'Foundational R&D & TGA-compliant clinic PMS architecture',
        eyebrow: 'Clinical PMS & regulatory infrastructure // Initial R&D & architecture',
        description:
            'Spearheaded the foundational R&D, system architecture, and initial engineering for OnePhenix—plumbing an Australian practice management platform built for multi-location clinics and medicinal cannabis prescribers, complete with TGA-compliant eScript validation and automated Authorised Prescriber workflows.',
        duration: '5 sprints (150 days)', // TODO(owner): confirm
        scope: [
            'UX research and customer interviews',
            'Software architecture',
            '.NET framework development',
            'Twilio integration',
            'QA and testing'
        ],
        tools: ['AWS', '.NET', 'Twilio', 'Booking analytics dashboard'],
        coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2670&auto=format&fit=crop', // Dashboard / Analytics
        link: '/ventures/onephenix'
    },
    {
        id: 'equiomics',
        name: 'Equiomics',
        industry: 'Aerial VetTech',
        outcome: 'Autonomous aerial equine health PoC & capital advisory',
        eyebrow: 'Autonomous aerial VetTech // PoC engineering & capital advisory',
        description:
            'Plumbing autonomous aerial healthcare infrastructure for the equine industry—architecting and building the foundational proof-of-concept (PoC) alongside strategic capital-raising execution.',
        // TODO(owner): sprint count
        scope: [],
        tools: [],
        coverImage: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?q=80&w=2670&auto=format&fit=crop', // Drone in flight
        link: '/ventures/equiomics'
    },
    {
        id: 'iscope-systems',
        name: 'iSCOPE Systems',
        industry: 'Diagnostic MedTech',
        outcome: 'Zero-to-exit audiometric respiratory assessment platform',
        eyebrow: 'Diagnostic MedTech & venture exit // Salicit Technologies',
        description:
            'Rapidly architected and spun up during COVID-19 alongside Salicit Technologies—plumbing audiometric respiratory assessment technology from zero to commercial exit, with core IP subsequently assigned for clinical trials and nationwide deployment in India.',
        duration: '11.3 sprints (339 days)',
        scope: [
            'Capital raising',
            'UX research',
            'Software architecture',
            'Non-invasive sensor platform development',
            'Full SaaS development',
            'QA testing'
        ],
        tools: ['PPG sensors', 'Audiometric sensors', 'SaaS platform engineering'],
        coverImage: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=2680&auto=format&fit=crop', // Lab / Tech
        link: '/ventures/iscope-systems'
    },
    {
        id: 'volt-capital-asia',
        name: 'Volt Capital Asia',
        industry: 'Capital & Tech DD',
        outcome: 'Preferred technology due diligence & venture build partner',
        eyebrow: 'Capital & venture infrastructure // Tech due diligence & engineering',
        description:
            'Serving as the preferred technology due diligence and venture-plumbing partner for Volt Capital Asia—auditing deep technical stacks to de-risk capital deployment while architecting and building scalable digital infrastructure across portfolio ventures.',
        // TODO(owner): sprint count
        scope: [],
        tools: [],
        coverImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2670&auto=format&fit=crop', // Financial district towers
        link: '/ventures/volt-capital-asia'
    },
    {
        id: 'impactremit',
        name: 'ImpactRemit',
        industry: 'Purpose FinTech',
        outcome: 'Cross-border remittance routing fees to frontline impact',
        eyebrow: 'Cross-border FinTech & social impact // Remittance infrastructure',
        description:
            'Plumbing purpose-driven cross-border remittance infrastructure—engineering an international money transfer platform that automatically allocates transaction fees towards high-impact programmes across education, economic empowerment, food security, and frontline healthcare.',
        // TODO(owner): sprint count
        scope: [],
        tools: [],
        // TODO(owner): swap for imagery from impactremit.com.au once cleared for use
        coverImage: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=2670&auto=format&fit=crop', // Community / impact
        link: '/ventures/impactremit'
    },
    {
        id: 'edfin',
        name: 'Edfin',
        industry: 'EdTech / FinTech',
        outcome: 'Zero-to-scale short-term tuition & study lending platform',
        eyebrow: 'EdTech & FinTech infrastructure // Zero to scale',
        description:
            'Plumbing a zero-to-scale education-fintech platform from the ground up—engineering streamlined short-term lending infrastructure that empowers international students to fund tuition fees and essential consumables throughout their professional education.',
        // TODO(owner): sprint count (was 0.8 for the original landing page; the scope has since grown)
        scope: [],
        tools: [],
        coverImage: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=2732&auto=format&fit=crop', // Education tech
        link: '/ventures/edfin'
    },
    {
        id: 'kyhealth-care',
        name: 'KyHealth Care',
        industry: 'AI-First FemTech',
        outcome: 'MCP engineering, partner portals & AI clinical workflows',
        eyebrow: 'FemTech & AI-first clinical infrastructure // MCP engineering',
        description:
            'Plumbing the technical foundation for a women-led healthcare venture advancing women’s health and holistic wellbeing—implementing bespoke MCP engineering, integrated partner portals, and AI-first clinical workflows.',
        // TODO(owner): sprint count
        scope: [],
        tools: [],
        coverImage: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=2670&auto=format&fit=crop', // Clinician at a laptop
        link: '/ventures/kyhealth-care'
    },
    {
        id: 'efficiency-works',
        name: 'Efficiency Works',
        industry: 'Industrial Ops SaaS',
        outcome: 'Guided dairy & manufacturing QA workflows (Acquired)',
        eyebrow: 'Industrial ops & acquisition // Manufacturing & dairy',
        // TODO(owner): confirm acquirer naming: "Intent Consulting Group" vs "Intent Group"
        description:
            'Plumbing dynamic shop-floor compliance infrastructure for the manufacturing and dairy industries—distilling complex SOPs into guided, audit-ready workflows for frontline staff to enforce strict quality standards, leading to a strategic acquisition by Intent Consulting Group.',
        duration: '16 sprints (480 days)',
        scope: [
            'Customer journeys',
            'Software architecture',
            'Workflow Studio development',
            'Workflow Web App',
            'QA testing'
        ],
        tools: ['SaaS Development', 'Software Architecture'],
        coverImage: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=2574&auto=format&fit=crop', // Workflow board
        link: '/ventures/efficiency-works'
    },
    {
        id: 'canopy-plus',
        name: 'Canopy Plus',
        industry: 'InsurTech Marketplace',
        outcome: 'On-demand property risk surveyor marketplace (Acquired)',
        eyebrow: 'InsurTech marketplace & acquisition // Property risk',
        description:
            'Plumbing an on-demand, two-sided InsurTech marketplace from the ground up—algorithmically matching accredited property risk surveyors and engineers with organisations commissioning commercial risk assessments, leading to a strategic insurer acquisition.',
        duration: '12 sprints (360 days)',
        scope: [
            'Uber-type development model',
            'Full SaaS platform',
            'Chat module development'
        ],
        tools: ['SaaS Engineering', 'Real-time Chat', 'Geospatial mapping'],
        coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2672&auto=format&fit=crop', // Top down map / Drone view
        link: '/ventures/canopy-plus'
    },
    {
        id: 'prevents-md',
        name: 'PreventS-MD',
        industry: 'Clinical NeuroTech',
        outcome: 'Stroke prevention IP commercialisation with AUT NISAN',
        eyebrow: 'Clinical NeuroTech & IP commercialisation // AUT NISAN',
        description:
            'Collaborating with AUT’s National Institute for Stroke and Applied Neurosciences (NISAN) to plumb clinical research into market-ready digital health infrastructure—applying structured IP commercialisation and product-enhancement methodologies to scale a personalised stroke prevention platform.',
        // TODO(owner): sprint count
        scope: [],
        tools: [],
        coverImage: 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?q=80&w=2670&auto=format&fit=crop', // Brain model
        link: '/ventures/prevents-md'
    },
    {
        id: 'nzimmr',
        name: 'NZIMMR',
        industry: 'Deep Tech & R&D',
        outcome: 'Carbon conversion & minerals-to-materials lab blueprint',
        eyebrow: 'Deep tech & industrial R&D // West Coast New Zealand',
        description:
            'Plumbing deep-tech R&D infrastructure from concept to facility blueprint—conceptualising industrial carbon conversion initiatives and planning the ground-up build of a bespoke minerals-to-materials laboratory at Spring Creek, West Coast New Zealand.',
        duration: '27 sprints (810 days)',
        scope: [
            'Hiring mining experts',
            'Research collaboration',
            'Materials research',
            'IP acquisition',
            'Commercialisation'
        ],
        tools: ['Research Commercialisation', 'Talent Acquisition'],
        coverImage: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=2670&auto=format&fit=crop', // Research lab
        link: '/ventures/nzimmr'
    },
    {
        id: 'quadsafe',
        name: 'Quadsafe (DPI NSW)',
        industry: 'GovTech / AgSafety',
        outcome: 'Field-ready rural quad bike operational safety platform',
        eyebrow: 'Government & AgTech safety // NSW DPI',
        description:
            'Co-designed and engineered in collaboration with Zachary Sequoia for the NSW Department of Primary Industries (DPI)—plumbing field-ready mobile architecture to elevate quad bike operational safety across rural and agricultural environments.',
        duration: '7.7 sprints (231 days)',
        scope: [
            'UX research',
            'Algorithm development',
            'Android app development',
            'Web portal development',
            'Sensor fusion integration'
        ],
        tools: ['Android Native', 'Sensor Fusion', 'Web Portal'],
        coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2670&auto=format&fit=crop', // Tech / Microchip / Board
        link: '/ventures/quadsafe'
    }
];
