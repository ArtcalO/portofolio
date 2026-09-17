// Default / seed data, extracted from "Resumee Main.docx".
// French ("fr") fields are left blank where no translation existed yet -
// the app falls back to English on export until you fill them in.
const DEFAULT_DATA = {
  profile: {
    firstName: "Carmel",
    lastName: "Niyungeko",
    photo: "",
    title: { en: "Fullstack Developer", fr: "" },
    summary: {
      en: "My name is Carmel Niyungeko, known as Artcal'O (“The Lone Wolf”) on GitHub. I’m a Full Stack Developer working on both the client side and server side of software applications. I develop REST APIs using Python for the backend and Vue.js for the frontend, and I build native mobile applications using both Ionic and Vue.js.\nTo ensure the best experience for my clients, I don’t just deliver the final product — I also handle deployment by configuring Virtual Private Servers (VPS) to host my apps, and by setting up hosting solutions for clients who prefer to run their applications on their own local servers. Beyond deployment, I provide reliable remote assistance and ongoing support for every project I deliver. I’m fully equipped to assist clients wherever they are, using tools such as Office 365, Slack, AnyDesk, and many other essential solutions that keep developers and clients connected and productive.",
      fr: ""
    }
  },
  contact: {
    phone: "+257 68 46 18 41 (WhatsApp)",
    email: "niyca14@gmail.com",
    email2: "artcalo@ksquad.dev",
    github: "github.com/ArtcalO",
    website: "https://sessionize.com/artcalo-artcalo/",
    location: { en: "Gasenyi, Muyaga", fr: "" }
  },
  personal: {
    nationality: { en: "Burundian", fr: "" },
    languages: { en: "Kirundi, French, English", fr: "" },
    hobby: { en: "Basketball", fr: "" },
    religion: { en: "JW", fr: "" }
  },
  interests: [
    { id: "int1", text: { en: "Kirundi Language", fr: "" } },
    { id: "int2", text: { en: "Hacking & testing", fr: "" } },
    { id: "int3", text: { en: "Design", fr: "" } },
    { id: "int4", text: { en: "Drawing", fr: "" } }
  ],
  connect: [
    { id: "con1", platform: { en: "Twitter", fr: "" }, value: "twitter.com/ArtcalO97" },
    { id: "con2", platform: { en: "Facebook", fr: "" }, value: "Carmel Niyungeko" }
  ],
  experience: [
    { id: "exp1", year: "Now", title: { en: "Palladium / Data.Fi", fr: "" }, subtitle: { en: "Software Developer / Help Desk Specialist", fr: "" }, description: { en: "Working hand in hand with the Ministry of Health (MoH) and other stakeholders to strengthen digital health infrastructure, particularly health applications, while leveraging the national health data platform (DHIS2) for data analysis, dashboard development, and process automation.", fr: "" } },
    { id: "exp2", year: "2026", title: { en: "SkyNet-Burundi", fr: "" }, subtitle: { en: "Digital Marketing Instructor for the Talent 4 Startup Programme of Digital Africa", fr: "" }, description: { en: "", fr: "" } },
    { id: "exp3", year: "2025", title: { en: "AI Agents & NLP", fr: "" }, subtitle: { en: "", fr: "" }, description: { en: "Built different AI agents for the microfinance institution MEFI. Built a Kirundi tokenizer from scratch: ktokenizer.ksquad.dev", fr: "" } },
    { id: "exp4", year: "2024", title: { en: "1st Place Winner – Hackathon on VMs", fr: "" }, subtitle: { en: "", fr: "" }, description: { en: "1st place winner at the hackathon organized at the University of Lake Tanganyika as part of the KWIGA Summer School, on June 22–24, 2024. Subject: building an IaaS-like service using the Firecracker Hypervisor.", fr: "" } },
    { id: "exp5", year: "2024", title: { en: "K Squad Leader & CTO at MEFI", fr: "" }, subtitle: { en: "", fr: "" }, description: { en: "", fr: "" } },
    { id: "exp6", year: "2023", title: { en: "Developed eFeza Mobile App", fr: "" }, subtitle: { en: "", fr: "" }, description: { en: "Published on the Play Store as eFeza, under HOGI.", fr: "" } },
    { id: "exp7", year: "2022", title: { en: "CTO at MEFI Opportunity (Microfinance)", fr: "" }, subtitle: { en: "", fr: "" }, description: { en: "Chief Technical Officer at MEFI. In charge of technical issues and decisions; maintaining and extending the MEFI software.", fr: "" } },
    { id: "exp8", year: "2021", title: { en: "Google Hash Code Competition", fr: "" }, subtitle: { en: "", fr: "" }, description: { en: "Participated in Google’s team-based programming competition. Since 2019, worked on many projects, both backend and frontend.", fr: "" } },
    { id: "exp9", year: "2020", title: { en: "Full Stack Developer at HOGI", fr: "" }, subtitle: { en: "", fr: "" }, description: { en: "One of the main developers at HOGI — worked on many projects (backend and frontend) and designed project architecture.", fr: "" } },
    { id: "exp10", year: "2018", title: { en: "Trainer at Africa Code Week", fr: "" }, subtitle: { en: "", fr: "" }, description: { en: "Trained over 90 girls as part of E-Skills For Girls using Java. Participants came from École Internationale de Bujumbura (EIB), BIMS, and Lycée du Saint Esprit (LSE).", fr: "" } }
  ],
  education: [
    { id: "edu1", degree: { en: "Software Engineering", fr: "" }, years: "2019–2021", institution: { en: "ULT Kigobe (University)", fr: "" } },
    { id: "edu2", degree: { en: "Informatique d'Opérateur", fr: "" }, years: "2015–2018", institution: { en: "ETS Kamenge (High School)", fr: "" } },
    { id: "edu3", degree: { en: "Secondary School (8–10è)", fr: "" }, years: "2012–2015", institution: { en: "LM Gihosha", fr: "" } },
    { id: "edu4", degree: { en: "Secondary School (7–8è)", fr: "" }, years: "", institution: { en: "Lycée du Saint Esprit (LSE)", fr: "" } },
    { id: "edu5", degree: { en: "Primary School (5–6è)", fr: "" }, years: "2007–2010", institution: { en: "EP Gihosha", fr: "" } },
    { id: "edu6", degree: { en: "Primary School (1–4è)", fr: "" }, years: "2003–2007", institution: { en: "EP Gasenyi", fr: "" } }
  ],
  skillGroups: [
    {
      id: "sg1", category: { en: "Development & Frameworks", fr: "" },
      skills: [
        { id: "sk1", name: "HTML 5", level: 90 },
        { id: "sk2", name: "CSS", level: 90 },
        { id: "sk3", name: "JavaScript", level: 90 },
        { id: "sk4", name: "Vue.js", level: 90 },
        { id: "sk5", name: "Ionic", level: 90 },
        { id: "sk6", name: "Python", level: 90 },
        { id: "sk7", name: "Django", level: 90 },
        { id: "sk8", name: "DRF", level: 90 }
      ]
    },
    {
      id: "sg2", category: { en: "Tools", fr: "" },
      skills: [
        { id: "sk9", name: "MS Excel", level: 80 },
        { id: "sk10", name: "MS Word", level: 70 },
        { id: "sk11", name: "MS PowerPoint", level: 80 },
        { id: "sk12", name: "Illustrator", level: 60 },
        { id: "sk13", name: "Photoshop", level: 80 }
      ]
    }
  ],
  portfolio: [
    { id: "pf1", title: { en: "Akiwacu Explore – Mobile App", fr: "" }, description: { en: "Akiwacu Explore lets you uncover the hidden beauty of Burundi — from forgotten trails to cultural gems — all in one powerful, free Android app.", fr: "" }, link: "https://apk.burundi-explore.bi/" },
    { id: "pf2", title: { en: "MEFI API & MEFI Info", fr: "" }, description: { en: "Designed the architecture and implemented an API for the microfinance MEFI Opportunity, plus MEFI Info based on SMS integration built with Lumitel.", fr: "" }, link: "" },
    { id: "pf3", title: { en: "SRDI – EBMS Integration", fr: "" }, description: { en: "With my team, designed the architecture and implemented a web-based solution for EBMS and SRDI bill management. SRDI is now in production and works perfectly.", fr: "" }, link: "" },
    { id: "pf4", title: { en: "USSD Integration", fr: "" }, description: { en: "Implemented a USSD-based integration between HOGI and Lumitel, including airtime and SMS-brand integration. Now used by MEFI.", fr: "" }, link: "" },
    { id: "pf5", title: { en: "CHIMIO API & UI", fr: "" }, description: { en: "Designed the architecture of CHIMIO store and bill management, including the EBM system. In production and currently used by CHIMIO.", fr: "" }, link: "" },
    { id: "pf6", title: { en: "Scraper Tool for Leboncoin.fr", fr: "" }, description: { en: "Coded a tool to scrape classified ads from leboncoin.fr at the request of Professor Jean-Luc Menaud (IMT Atlantique) for his research work.", fr: "" }, link: "github.com/ArtcalO/leboncoin-scrapping" },
    { id: "pf7", title: { en: "RC Retraining – Website", fr: "" }, description: { en: "A website for RC Retraining, an enterprise that recycles plastic bags and bottles into art and fashion objects.", fr: "" }, link: "" },
    { id: "pf8", title: { en: "Kiosque API", fr: "" }, description: { en: "Developed an API for BIMBO Super Market to manage different shops, including pharmacies. Still in production.", fr: "" }, link: "" },
    { id: "pf9", title: { en: "Podika – Streaming Web App", fr: "" }, description: { en: "In 2021, implemented a podcasting web app on behalf of Jimbere Magazine. Still running.", fr: "" }, link: "podika.net" },
    { id: "pf10", title: { en: "DIHAN API – Microfinance", fr: "" }, description: { en: "Created an API for DIHAN Microfinance, helping them manage their banking system across multiple operations through a web app. Still in use.", fr: "" }, link: "" },
    { id: "pf11", title: { en: "Vitel API", fr: "" }, description: { en: "API system for EVD and telecom recharge-card management. Vitel is one of the distributors of EVD and telecom recharge cards in Burundi. Still in production.", fr: "" }, link: "" },
    { id: "pf12", title: { en: "AnyPay System", fr: "" }, description: { en: "Implemented a complete system (API & frontend) for enterprises such as Now-Telecom, Nelic-Telecom and Avecom for their airtime management.", fr: "" }, link: "" },
    { id: "pf13", title: { en: "Miss Kayanza Votes System", fr: "" }, description: { en: "Voting system implemented under K Squad.", fr: "" }, link: "" },
    { id: "pf14", title: { en: "K Tickets", fr: "" }, description: { en: "Event ticket management, used at the Miss Kayanza event on 31 Dec. 2023.", fr: "" }, link: "" },
    { id: "pf15", title: { en: "Ibisokozo API & Graph", fr: "" }, description: { en: "API for collecting ibisokozo, exposing both REST and GraphQL endpoints.", fr: "" }, link: "" }
  ],
  speeches: [
    { id: "sp1", year: "2026", event: { en: "Fintech Workshop – 24 April 2026", fr: "" }, title: { en: "What are the barriers to unlocking its full potential, and how can blockchain accelerate its growth for SMEs", fr: "" }, organizers: { en: "", fr: "" }, link: "" },
    { id: "sp2", year: "2026", event: { en: "FGI Jeunesse – 16 February 2026", fr: "" }, title: { en: "Le numérique au cœur de l’Afrique Centrale : moteur d’innovation, levier d’inclusion et vecteur de développement durable pour la jeunesse Africaine", fr: "" }, organizers: { en: "FGI – Forum des jeunes des Etats de la Communauté d’Afrique Centrale sur la Gouvernance de l'Internet", fr: "" }, link: "https://youtu.be/ywJZ8yR8kqI?list=PLlg8We3ePxcMyA01kzpJDzBu3_OADzK2m&t=9256" },
    { id: "sp3", year: "2025", event: { en: "Workshop Talent 4 Startups 2025", fr: "" }, title: { en: "Réussir sa carrière dans le numérique : stratégies, erreurs à éviter et opportunités", fr: "" }, organizers: { en: "", fr: "" }, link: "" },
    { id: "sp4", year: "2025", event: { en: "SecureNet Summit 4th Edition – 17 Oct. 2025 (Special Guest)", fr: "" }, title: { en: "Désinformation et intelligence artificielle : impacts sur la société et réponses possibles", fr: "" }, organizers: { en: "Free Tech Institute, Vovota Company, Internet Society Foundation", fr: "" }, link: "" },
    { id: "sp5", year: "2024", event: { en: "Blockchain Technology – 1 June 2024", fr: "" }, title: { en: "Empowering Transformation through Blockchain Technology: Analysis and Discussions", fr: "" }, organizers: { en: "Free Tech Institute, ICP Global", fr: "" }, link: "" },
    { id: "sp6", year: "2024", event: { en: "Blockchain Technology – 10 Oct. 2024", fr: "" }, title: { en: "Sécurité informatique face à l'Internet des objets et à la technologie Blockchain", fr: "" }, organizers: { en: "Free Tech Institute, Internet Society Foundation", fr: "" }, link: "" },
    { id: "sp7", year: "2020–2024", event: { en: "@DevFest", fr: "" }, title: { en: "", fr: "" }, organizers: { en: "GDG, Google", fr: "" }, link: "https://sessionize.com/artcalo-artcalo/" }
  ]
};
