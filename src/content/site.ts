/**
 * All company facts and copy live here.
 * Sources: golicit.in (previous website) and public company registry records.
 */

export const company = {
  name: "Golicit",
  legalName: "Golicit Services Private Limited",
  shortLegalName: "Golicit Services Pvt. Ltd.",
  foundedYear: 2023,
  cin: "U62091WB2023PTC260229",
  email: "support@golicit.in",
  phoneDisplay: "+91 62892 03262",
  phoneHref: "tel:+916289203262",
  address: {
    street: "256, West Ghosh Para Road",
    locality: "Shyamnagar",
    region: "West Bengal",
    postalCode: "743127",
    country: "IN",
  },
  socials: [
    { label: "LinkedIn", href: "https://linkedin.com/company/golicit" },
    { label: "X", href: "https://x.com/golicit" },
    { label: "Facebook", href: "https://facebook.com/golicit" },
  ],
} as const;

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://golicit.in";

export const description =
  "Golicit Services Pvt. Ltd. is a software company in West Bengal that builds management platforms for education, healthcare and legal practices, plus custom software, web and mobile apps and cloud solutions.";

export const nav = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Solutions", id: "solutions" },
  { label: "Products", id: "products" },
  { label: "Our Work", id: "work" },
  { label: "Contact", id: "contact" },
] as const;

export const projectTypes = [
  "Education management system",
  "Hospital or clinic system",
  "Legal practice platform",
  "Custom software",
  "Website or mobile app",
  "Cloud, security or data",
  "Something else",
] as const;

export type ProjectType = (typeof projectTypes)[number];

export type Solution = {
  id: string;
  name: string;
  value: string;
  includes: string[];
};

export const solutions: Solution[] = [
  {
    id: "software",
    name: "Custom software",
    value:
      "Software shaped around how your organisation already works, so people stop bending their day around a tool.",
    includes: ["Enterprise applications", "Workflow automation", "API and integration services", "Legacy modernisation"],
  },
  {
    id: "saas",
    name: "SaaS and ERP platforms",
    value:
      "One system for admissions, billing, records and reporting, delivered from the cloud so there is no server room to look after.",
    includes: ["SaaS applications", "PaaS architecture", "Role based portals", "Education, healthcare and legal ERP"],
  },
  {
    id: "web-mobile",
    name: "Web, mobile and UI/UX",
    value: "Sites and apps your customers can use on any screen, designed before they are built.",
    includes: ["Responsive websites", "Mobile apps", "Progressive web apps", "UI/UX design"],
  },
  {
    id: "cloud",
    name: "Cloud and infrastructure",
    value: "Infrastructure that grows with your users and can be recovered when something fails.",
    includes: ["Cloud migration and architecture", "DevOps", "Managed services and server management", "Network design and disaster recovery"],
  },
  {
    id: "security",
    name: "Cybersecurity",
    value: "Find the weak points in your systems before someone else does.",
    includes: ["Security audits", "Penetration testing", "Incident response", "Security training"],
  },
  {
    id: "data",
    name: "Data, analytics and AI",
    value: "Turn the records you already collect into answers you can act on.",
    includes: ["Data warehousing and BI", "Web and user behaviour analytics", "Predictive and machine learning models", "Language and vision processing"],
  },
  {
    id: "consulting",
    name: "IT consulting",
    value: "A clear plan for what to build, buy or leave alone, before you spend on it.",
    includes: ["Digital strategy", "Technology assessment", "Process optimisation", "IT roadmap"],
  },
];

export type ModuleView =
  | { kind: "table"; columns: string[]; rows: string[][] }
  | { kind: "schedule"; columns: string[]; rows: (string | null)[][]; times: string[] }
  | { kind: "ledger"; total: string; totalLabel: string; rows: { label: string; amount: string; status: string }[] }
  | { kind: "record"; title: string; meta: [string, string][]; timeline: { when: string; what: string }[] };

export type ProductModule = { name: string; summary: string; view: ModuleView };

/** A real screen from a system running on the product. */
export type ProductShot = { src: string; width: number; height: number; alt: string; caption: string };

export type Product = {
  id: "education" | "hospital" | "legal";
  name: string;
  short: string;
  tagline: string;
  what: string;
  problem: string;
  audience: string[];
  features: string[];
  projectType: ProjectType;
  /** Add a public product or demo address here and a link appears on the showcase. */
  url?: string;
  /** A real screen from a live system. When set, the laptop shows it in place of the sample screens. */
  shot?: ProductShot;
  /** The same system on a phone. `status` is the colour at the top of the page, used behind the phone's status bar. */
  mobileShot?: ProductShot & { status: string };
  modules: ProductModule[];
};

export const products: Product[] = [
  {
    id: "education",
    name: "Education Management System",
    short: "Education",
    tagline: "Every course, class and student in one place.",
    what: "An education management platform for schools, colleges and training institutes, covering admissions, academics, fees and online learning, with portals for students and parents.",
    problem:
      "Admission forms, fee registers, class schedules and student updates usually live in separate files and apps. This keeps them on one student record.",
    audience: ["Schools", "Colleges", "Training institutes"],
    features: [
      "Admission management",
      "Academic planning",
      "Fee management",
      "Student information system",
      "Online learning portal",
      "Administrative tools",
      "Student portal",
      "Parent portal",
    ],
    projectType: "Education management system",
    shot: {
      src: "/products/education-portal.png",
      width: 1905,
      height: 865,
      alt: "Sign-in page of the AB Institute learning portal, with login, sign-up and Google sign-in",
      caption: "The AB Institute learning portal, built on Golicit Education.",
    },
    mobileShot: {
      src: "/products/education-mobile.png",
      width: 322,
      height: 524,
      status: "#111c2c",
      alt: "The AB Institute learning portal sign-in page on a phone",
      caption: "",
    },
    modules: [
      {
        name: "Admissions",
        summary: "Follow each application from enquiry to enrolment.",
        view: {
          kind: "table",
          columns: ["Application", "Class", "Documents", "Stage"],
          rows: [
            ["APP-1041", "VI", "Complete", "Enrolled"],
            ["APP-1042", "IX", "Complete", "Interview"],
            ["APP-1043", "I", "1 missing", "Review"],
            ["APP-1044", "XI", "Complete", "Offer sent"],
            ["APP-1045", "V", "2 missing", "Review"],
          ],
        },
      },
      {
        name: "Academics",
        summary: "Plan timetables and subjects across classes.",
        view: {
          kind: "schedule",
          columns: ["Mon", "Tue", "Wed", "Thu", "Fri"],
          times: ["09:00", "10:00", "11:15", "12:15"],
          rows: [
            ["Maths", "English", "Maths", "Physics", "English"],
            ["Physics", "Maths", null, "Maths", "Computer"],
            ["Bengali", "Chemistry", "English", "Bengali", "Maths"],
            ["Computer", null, "Biology", "Chemistry", "Games"],
          ],
        },
      },
      {
        name: "Fees",
        summary: "Raise invoices, record payments and see what is due.",
        view: {
          kind: "ledger",
          totalLabel: "Due this term",
          total: "₹18,500",
          rows: [
            { label: "Tuition, term 2", amount: "₹14,000", status: "Due" },
            { label: "Transport", amount: "₹3,000", status: "Due" },
            { label: "Laboratory", amount: "₹1,500", status: "Due" },
            { label: "Tuition, term 1", amount: "₹14,000", status: "Paid" },
          ],
        },
      },
      {
        name: "Student portal",
        summary: "Students and parents see attendance, work and notices.",
        view: {
          kind: "record",
          title: "Student 0427, Class IX B",
          meta: [["Attendance", "On record"], ["Assignments", "2 open"], ["Notices", "1 new"]],
          timeline: [
            { when: "Today", what: "Physics assignment published" },
            { when: "Monday", what: "Parent meeting notice sent" },
            { when: "Last week", what: "Unit test marks released" },
          ],
        },
      },
    ],
  },
  {
    id: "hospital",
    name: "Hospital & Clinic Management System",
    short: "Hospital & Clinic",
    tagline: "From front desk to discharge, one patient record.",
    what: "An integrated system for hospitals, clinics and diagnostic centres: patients, appointments, medical records, pharmacy, billing and insurance.",
    problem:
      "When reception, doctors, pharmacy and accounts each keep their own notes, patients wait and details get lost. This gives every desk the same record.",
    audience: ["Hospitals", "Clinics", "Diagnostic centres"],
    features: [
      "Patient management",
      "Appointment scheduling",
      "Electronic health records",
      "Billing system",
      "Pharmacy management",
      "Insurance processing",
    ],
    projectType: "Hospital or clinic system",
    shot: {
      src: "/products/clinic-portal.png",
      width: 1905,
      height: 872,
      alt: "Sign-in page of the THERA-CURE physiotherapy clinic dashboard, with roles for admin, therapist, receptionist and content manager",
      caption: "The THERA-CURE physiotherapy clinic dashboard, built on Golicit Hospital & Clinic.",
    },
    mobileShot: {
      src: "/products/clinic-mobile.png",
      width: 289,
      height: 488,
      status: "#344cd8",
      alt: "The THERA-CURE clinic dashboard sign-in page on a phone, with role choice",
      caption: "",
    },
    modules: [
      {
        name: "Appointments",
        summary: "Book slots by doctor and see the day at a glance.",
        view: {
          kind: "schedule",
          columns: ["Room 1", "Room 2", "Room 3", "Lab"],
          times: ["09:30", "10:00", "10:30", "11:00"],
          rows: [
            ["P-2201", "P-2207", null, "Bloods"],
            ["P-2202", null, "P-2214", "X-ray"],
            [null, "P-2208", "P-2215", "ECG"],
            ["P-2204", "P-2209", null, "Bloods"],
          ],
        },
      },
      {
        name: "Patients",
        summary: "Register patients once and find them fast.",
        view: {
          kind: "table",
          columns: ["Patient", "Department", "Visit", "Status"],
          rows: [
            ["P-2201", "General", "Follow up", "In consult"],
            ["P-2207", "Cardiology", "New", "Waiting"],
            ["P-2214", "Orthopaedic", "Follow up", "At imaging"],
            ["P-2208", "General", "New", "Booked"],
            ["P-2209", "Paediatric", "Follow up", "Booked"],
          ],
        },
      },
      {
        name: "Medical records",
        summary: "History, prescriptions and reports in order.",
        view: {
          kind: "record",
          title: "Patient P-2214",
          meta: [["Department", "Orthopaedic"], ["Reports", "3 attached"], ["Allergies", "None noted"]],
          timeline: [
            { when: "10:42", what: "X-ray report uploaded by imaging" },
            { when: "10:18", what: "Consultation notes saved" },
            { when: "09:55", what: "Vitals recorded at triage" },
          ],
        },
      },
      {
        name: "Billing",
        summary: "One bill from consultation, tests and pharmacy.",
        view: {
          kind: "ledger",
          totalLabel: "Payable by patient",
          total: "₹1,150",
          rows: [
            { label: "Consultation", amount: "₹600", status: "Added" },
            { label: "X-ray", amount: "₹850", status: "Added" },
            { label: "Pharmacy", amount: "₹420", status: "Added" },
            { label: "Insurance claim", amount: "−₹720", status: "Filed" },
          ],
        },
      },
    ],
  },
  {
    id: "legal",
    name: "Legal Practice Platform",
    short: "Legal",
    tagline: "Every matter, document and hour accounted for.",
    what: "Software for lawyers and legal institutions that brings cases, documents, clients, time and billing into one workspace.",
    problem:
      "Case files, hearing dates and billable hours are easy to scatter across notebooks and inboxes. This ties each of them to the matter it belongs to.",
    audience: ["Independent advocates", "Law firms", "Legal institutions"],
    features: ["Case management", "Document management", "Client portal", "Time tracking", "Billing"],
    projectType: "Legal practice platform",
    modules: [
      {
        name: "Cases",
        summary: "Track matters, stages and next dates.",
        view: {
          kind: "table",
          columns: ["Matter", "Type", "Next date", "Stage"],
          rows: [
            ["M-0312", "Civil", "14 Jan", "Evidence"],
            ["M-0318", "Property", "19 Jan", "Filing"],
            ["M-0321", "Commercial", "22 Jan", "Hearing"],
            ["M-0327", "Family", "03 Feb", "Mediation"],
            ["M-0330", "Civil", "09 Feb", "Drafting"],
          ],
        },
      },
      {
        name: "Documents",
        summary: "Keep drafts, filings and orders with their matter.",
        view: {
          kind: "record",
          title: "Matter M-0312",
          meta: [["Documents", "12 filed"], ["Latest draft", "Version 3"], ["Shared with client", "4"]],
          timeline: [
            { when: "Today", what: "Written statement, version 3 saved" },
            { when: "2 Jan", what: "Court order scanned and tagged" },
            { when: "28 Dec", what: "Affidavit shared on client portal" },
          ],
        },
      },
      {
        name: "Client portal",
        summary: "Clients check progress without chasing calls.",
        view: {
          kind: "schedule",
          columns: ["M-0312", "M-0318", "M-0321"],
          times: ["Filed", "Notice", "Hearing", "Order"],
          rows: [
            ["Done", "Done", "Done"],
            ["Done", "In progress", "Done"],
            ["14 Jan", null, "22 Jan"],
            [null, null, null],
          ],
        },
      },
      {
        name: "Time and billing",
        summary: "Log hours as you work and invoice from them.",
        view: {
          kind: "ledger",
          totalLabel: "Unbilled on M-0312",
          total: "₹21,000",
          rows: [
            { label: "Drafting, 3.0 h", amount: "₹9,000", status: "Unbilled" },
            { label: "Court appearance", amount: "₹10,000", status: "Unbilled" },
            { label: "Client call, 0.5 h", amount: "₹2,000", status: "Unbilled" },
            { label: "Filing fees", amount: "₹1,200", status: "Invoiced" },
          ],
        },
      },
    ],
  },
];

export type Industry = { name: string; description: string; delivers: string[]; product?: Product["id"] };

export const industries: Industry[] = [
  {
    name: "Education",
    description: "Solutions for educational institutions.",
    delivers: ["Student information system", "Learning management", "Administrative tools", "Parent portal"],
    product: "education",
  },
  {
    name: "Healthcare",
    description: "Integrated systems for healthcare providers.",
    delivers: ["Patient management", "Electronic health records", "Pharmacy management", "Insurance processing"],
    product: "hospital",
  },
  {
    name: "Legal",
    description: "Specialised solutions for legal practices.",
    delivers: ["Case management", "Document management", "Time and billing", "Client portal"],
    product: "legal",
  },
  {
    name: "Retail and inventory",
    description: "End to end retail management.",
    delivers: ["Inventory management", "POS systems", "Supply chain", "Customer analytics"],
  },
  {
    name: "Manufacturing",
    description: "Systems for the production floor and behind it.",
    delivers: ["Production planning", "Quality control", "Resource management", "Supply chain"],
  },
];

/**
 * Published client projects. Add entries only for work the client has agreed to show.
 * The "Our Work" section renders a case study for each one automatically.
 * Put images in public/work/ and reference them as "/work/file.jpg".
 */
export type Project = {
  name: string;
  industry: string;
  description: string;
  solution: string;
  technologies: string[];
  image: { src: string; alt: string; width: number; height: number };
  url?: string;
};

export const projects: Project[] = [];

export const capabilities = [
  {
    name: "Frontend",
    note: "What people see and touch.",
    tools: ["React", "Next.js", "Vue.js", "Angular", "TypeScript", "Tailwind CSS"],
  },
  {
    name: "Backend and data",
    note: "Business rules, APIs and records.",
    tools: ["Node.js", "Python", "Java", "Go", "PostgreSQL", "MongoDB"],
  },
  {
    name: "Cloud",
    note: "Where it runs and how it scales.",
    tools: ["AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "Serverless"],
  },
  {
    name: "Emerging technology",
    note: "Used when the problem calls for it.",
    tools: ["AI and ML", "IoT", "Edge computing", "Big data", "Blockchain", "AR and VR"],
  },
];

/** The delivery cycle, from the process published on the previous golicit.in. */
export const process_ = [
  {
    name: "Requirements",
    text: "We analyse your requirements and the real problem behind them, then set out a project roadmap.",
    output: "Project roadmap",
  },
  {
    name: "Design",
    text: "We prepare the technical and functional specifications and plan the architecture and screens, so you know what will be built.",
    output: "Specifications and interface plan",
  },
  {
    name: "Development",
    text: "We build and integrate the solution in iterations, refining it against the specification as it takes shape.",
    output: "Working software",
  },
  {
    name: "Testing",
    text: "Rigorous testing for quality, security and performance before anything reaches your users.",
    output: "Tested, reliable release",
  },
  {
    name: "Deployment",
    text: "We deploy to production and hand over, with the team that built the system on hand.",
    output: "Live system",
  },
  {
    name: "Review",
    text: "We review how it performs, provide ongoing maintenance and support, and plan the next iteration.",
    output: "Support and the next iteration",
  },
];

export const reasons = [
  {
    title: "The requirement comes first",
    text: "We start from how your institution actually runs and choose technology to suit it, not the other way round.",
  },
  {
    title: "Written down before it is built",
    text: "Technical and functional specifications are a step in our process, so scope is visible to you from the start.",
  },
  {
    title: "Domain knowledge in three sectors",
    text: "Education, healthcare and legal work are where our own platforms live, so you do not start from a blank page.",
  },
  {
    title: "Built on cloud architecture",
    text: "SaaS and PaaS foundations let a system grow from one branch to many without being rebuilt.",
  },
  {
    title: "We stay after launch",
    text: "Deployment is followed by maintenance and support from the team that built the system.",
  },
];

/** Figures published on the previous golicit.in. Update or remove as they change. */
export const figures = [
  { value: 10, suffix: "+", label: "clients served" },
  { value: 10, suffix: "+", label: "projects delivered" },
  { value: 5, suffix: "+", label: "team members" },
  { value: 3, suffix: "+", label: "years in business" },
];

export const openings = [
  {
    title: "Senior Full Stack Developer",
    location: "Kolkata, India",
    type: "Full time",
    requirements: [
      "5+ years of experience in full stack development",
      "Expertise in React, Node.js and SQL databases",
      "Experience with cloud platforms (AWS or Azure)",
      "Strong problem solving skills",
    ],
  },
  {
    title: "UI/UX Designer",
    location: "Kolkata, India",
    type: "Full time",
    requirements: [
      "3+ years of experience in UI/UX design",
      "Proficiency in Figma and Adobe Creative Suite",
      "A portfolio showing web and mobile designs",
      "Understanding of user centred design principles",
    ],
  },
];

/**
 * Link to a company or product video (YouTube, Vimeo or an .mp4).
 * When set, a "Watch Video" button appears beside "Explore Our Products" in the hero.
 */
export const heroVideoUrl: string | null = null;
