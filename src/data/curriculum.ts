/**
 * Concordance Career Exploration Workbook — single source of content.
 * Every string here is transcribed from the printed 48-page workbook.
 * Nothing on this page may be invented, paraphrased, or expanded.
 */

export type SectionId = "01" | "02" | "03" | "04" | "05" | "06" | "07";

export type WorkbookSection = {
  id: SectionId;
  title: string;
  desc: string;
  pages: string;
  /** When set, this section is completed on another tab of the site. */
  routesTo?: { label: string; to: string; what: string };
};

export const WORKBOOK_SECTIONS: WorkbookSection[] = [
  { id: "01", title: "Introduction", desc: "Learn what's in this workbook and how it will help you.", pages: "pp. 2–9" },
  { id: "02", title: "A Job or a Career?", desc: "Learn the difference between getting a job and building a career.", pages: "pp. 10–14" },
  { id: "03", title: "Building Blocks of a Career", desc: "Read about the important success factors for building a career.", pages: "pp. 15–23" },
  {
    id: "04",
    title: "Quick Career Exploration Exercise",
    desc: "See how your preferences may align to potential career areas.",
    pages: "pp. 24–27",
    routesTo: { label: "Go to the Assessment", to: "/assessment", what: "The Career Assessment tab runs this exercise for you and adds the Related Questions from page 27 at the end." },
  },
  { id: "05", title: "Explore Potential Career Opportunities", desc: "Explore potential career opportunity areas as well as general experience and education requirements.", pages: "pp. 28–39" },
  {
    id: "06",
    title: "Choose a Career Path",
    desc: "Ready to start thinking about your career goals? Get started here.",
    pages: "pp. 40–45",
    routesTo: { label: "Go to the Action Plan", to: "/action-plan", what: "Start with the Career Research Worksheet below, then the Action Plan tab builds your career plan from it." },
  },
  {
    id: "07",
    title: "Prepare to Talk with Your Career Coach",
    desc: "Summarize what you've learned and make a list of questions for your Career Coach as you think about next steps at Concordance.",
    pages: "pp. 46–47",
    routesTo: { label: "Go to the Action Plan", to: "/action-plan", what: "The coach conversation prep sheet lives on the Action Plan tab. Your answers from this workbook carry over." },
  },
];

/* ------------------------------------------------------------------ */
/* Session schedule — the ONLY copy. Career Exploration page reads it. */
/* ------------------------------------------------------------------ */

export type ScheduleEntry = {
  day: string;
  title: string;
  desc: string;
  time: string;
  /** Workbook sections covered in this session. */
  sections: SectionId[];
};

export const SCHEDULE: ScheduleEntry[] = [
  { day: "Tuesday", title: "Session 1 · Defining Career & Reflection", desc: "Workbook sections 1–2. Intro to the course and your workbook.", time: "45 min", sections: ["01", "02"] },
  { day: "Tuesday", title: "Session 2 · Goals & Building Blocks", desc: "Workbook section 3. Short and long-term goal practice.", time: "45 min", sections: ["03"] },
  { day: "Wednesday", title: "Session 3 · Strengths, Values & Pathways", desc: "Workbook section 4. Intro to the Concordance career pathways.", time: "45 min", sections: ["04"] },
  { day: "Thursday", title: "Session 4 · Choose Your Pathway", desc: "Workbook section 5. Review the pathways and commit to one.", time: "45 min", sections: ["05"] },
  { day: "Friday", title: "Session 5 · Research Your Future", desc: "Workbook sections 6–7. Online research using laptops + resume guide.", time: "45 min", sections: ["06", "07"] },
];

/* ------------------------------------------------------------------ */
/* 01 — Introduction (pp. 2–9)                                         */
/* ------------------------------------------------------------------ */

export const INTRO_PARAGRAPHS = [
  "Have you stopped to think about what life will be like one month, six months, one year or more from now? What will you have created for yourself in the future? What successes will you have? What kind of person will you become?",
  "Some people have clear goals. They want to get a job, go back to school, be healthy, and make good choices about who they surround themselves with to best support who they want to become.",
  "Other people may not know what their goals are right away. That's okay. At Concordance, we are here to help you grow and thrive on your journey.",
  "This workbook contains information to help you think BIG. Beyond surviving — we want to help you thrive. What if you could build a career that, over time, would give you the knowledge and skills needed to achieve even greater purpose, financial security, and job stability than you thought possible?",
];

export const INTRO_LIST_HEADING = "Here's what you'll find inside this workbook:";

export const INTRO_LIST = [
  "Thoughts on a job versus a career — what's the difference?",
  "Building blocks for a successful career and life journey",
  "Career fields and potential jobs within each to jump-start your career exploration",
  "Questions and exercises to help you think through career exploration",
  "A section to prepare for discussing your career exploration journey with your Career Coach",
];

export const INTRO_CLOSING = [
  "You'll also learn the stories of other Concordance participants who have dreamed BIG and achieved more than they thought possible.",
  "We invite you to take time to read the success stories and career opportunities included here. Know that your Career Coach is available to answer any questions, discuss next steps, and provide you with further research, coaching, and support along the way.",
];

export const INTRO_ATTRIBUTION = "— Your Concordance Education & Employment Team";

export type Story = {
  name: string;
  industry: string;
  education: string;
  startingJob: string;
  /** Either a current job or a stated career goal — the workbook uses both. */
  currentLabel: "CURRENT JOB" | "CAREER GOAL";
  current: string;
  traits: string;
  helped: string;
  future: string;
};

export const STORIES: Story[] = [
  {
    name: "Paul",
    industry: "Transport",
    education: "CDL Class A, MTC Truck Driver Training",
    startingJob: "Warehouse Worker",
    currentLabel: "CURRENT JOB",
    current: "Regional Truck Driver",
    traits:
      "\u201CDetermination, open-mindedness, & willingness to change. I'm a very determined person. I'm always open to learning something new, and I was willing to change my life. I wanted to make sure I was staying sober and living in a world not using or abusing.\u201D",
    helped:
      "\u201CConcordance offered me support, therapy, and life skills that helped me achieve my goals. The Legal Team helped me clear my license which is when I decided to go back to school.\u201D",
    future:
      "\u201CI love that I'm in a field where I can grow and see the world and build my own career. I want to start my own trucking company by next summer.\u201D",
  },
  {
    name: "Toby",
    industry: "Green Climate",
    education: "Environmental Remediation Technician Program, St. Louis Community College",
    startingJob: "Roof Repair Technician",
    currentLabel: "CURRENT JOB",
    current: "Abatement Worker",
    traits:
      "\u201CGratitude, discipline, honesty, and resourcefulness. I've learned to be grateful with what I have. Also, I really had to discipline myself. Not just put all my wants first but put my needs first. I've learned to be honest with myself and the people around me. I'm not afraid to ask questions, find what I need, and go for what I want.\u201D",
    helped:
      "\u201CWhile at Concordance, I took a chance and went back to school then got a job in my field of study. Concordance really helped me get ahead financially, and having a Career Coach was amazing.\u201D",
    future:
      "\u201CI plan to be a supervisor where I work currently full-time as an Abatement Worker. I just signed up for my 401k and see myself with financial stability.\u201D",
  },
  {
    name: "Patrick",
    industry: "Animal Services",
    education: "Groom Tech Training, Kennelwood Pet Resorts",
    startingJob: "Doggy Daycare Specialist",
    currentLabel: "CURRENT JOB",
    current: "Pet Care Professional (promotion)",
    traits:
      "\u201COptimism, kindness, and respect. I'm optimistic about anything and everything. I give a lot of kindness and respect, and I get a lot back in return. The golden rule is important to me.\u201D",
    helped:
      "\u201CIt's overwhelming when you get out of prison. Concordance helped me get access to healthcare quickly, manage my credit score, and drove me to all my appointments. Now I have a car, a full-time career, a high credit score, an apartment, and I've made reparations with the people I care about.\u201D",
    future:
      "\u201CI have a degree in business, and I'd like to explore using this in animal care. I'm considering having a food truck that caters to dogs and people.\u201D",
  },
  {
    name: "Chyna",
    industry: "Green Climate",
    education: "Environmental Remediation Technician Program, St. Louis Community College",
    startingJob: "Chipotle Manager",
    currentLabel: "CAREER GOAL",
    current: "Environmental Remediation Tech",
    traits:
      "\u201CIndependence, optimism, honesty, and supporting others. It was important to me to stick to my goals. Optimism and having an open mind helped open doors for me. Being honest about my journey and experience has helped me understand ... how to imporve. And sharing my wisdom with others helped me stay motivated, heal, and recover.\u201D",
    helped:
      "\u201CConcordance gave me a foundation, a structure, and something to look forwrad to every single day even when I didn't know where to start ... Concordance gave me the purpose to show up for myself.\u201D",
    future:
      "\u201CI see myself being successful, financially stable, and happily giving back to my community, being a supportive system to other people struggling.\u201D",
  },
  {
    name: "Kyle",
    industry: "Health & Social",
    education: "PSS Certification",
    startingJob: "Machine Operator",
    currentLabel: "CAREER GOAL",
    current: "Seeking role as a Peer Support Specialist",
    traits:
      "\u201CWillingness to change, determination, and motivation. Willingness to change and do something different. Determination to change. Motivation to accomplish my sobriety, graduate from Concordance, and get my Peer Support Certification.\u201D",
    helped:
      "\u201CConcordance helped me learn coping skills and build a good foundation rooted in sobriety and mentorship. The team cares about us and motivates us to stay on the right path.\u201D",
    future:
      "\u201CI see myself in the treatment field progressing past a Peer Support role. I want to eventually become an addiction counselor.\u201D",
  },
  {
    name: "Jason",
    industry: "Culinary",
    education: "N/A",
    startingJob: "Server",
    currentLabel: "CURRENT JOB",
    current: "Pizza Cook (promotion)",
    traits:
      "\u201CPatience, resilience, and faith. Patience. Resilience because there were days you were tempted to give up. And having faith that maybe this program could work.\u201D",
    helped: "\u201CConcordance gave me the structure to build a foundation in my life.\u201D",
    future:
      "\u201CI see myself becoming a leader at work with positive feedback from my supervisors. I'm starting a discipleship men's group at my church next year.\u201D",
  },
];

/* ------------------------------------------------------------------ */
/* 02 — A Job or a Career? (pp. 10–14)                                 */
/* ------------------------------------------------------------------ */

export const JOB_CAREER_INTRO = [
  "Pause and think about what the next few months might look like for you. There are probably several things you need to take care of in the short-term. Things like where to live, how you'll get from one place to another, and where you'll get a job to support yourself financially.",
  "You need income to meet your basic needs. We also want you to consider something even bigger than getting job that pays the bills. You have the opportunity right now to begin building a future that can be anything you want it to be. What if, in addition to taking care of you short-term needs like getting a job, you also considered how you might build a career that enables you to grow and thrive in this new phase of your life?",
  "What's the difference between a job and a career? Explore the information below to find out.",
];

export const JOB_CAREER_ROWS: { job: string; career: string }[] = [
  {
    job: "Focus is on earning income for immediate needs — usually housing, transportation, food, and more",
    career: "Energy is put into building knowledge and skills over time to achieve a professional and/or financial goal",
  },
  { job: "Earns a paycheck that typically does not change much over time", career: "Earns a paycheck that typically grows over time" },
  { job: "Short-term view", career: "Long-term view" },
  { job: "Requires general skills and education/training", career: "Requires specialized skills and increasing education/training" },
  {
    job: "Can feel satisfying, but can also feel less fulfilling if the work isn't enjoyable",
    career: "Can feel very satisfying, especially when the work aligns with your interests, increasing confidence as you achieve your goals",
  },
];

export const JOB_CAREER_AFTER =
  "As you can see, there are several differences between getting a job and building a career. Both will earn a paycheck, but they are not the same thing.";

export const LOOKING_FORWARD = [
  "You can create any kind of life you want. You have an opportunity right now to create a strong foundation for yourself.",
  "In the following pages we'll look at success factors for building a career, then introduce you to potential career fields and job opportunities that you can explore as you begin your journey with Concordance and beyond.",
  "We're here for you.",
];

/* ------------------------------------------------------------------ */
/* 03 — Building Blocks (pp. 15–23)                                    */
/* ------------------------------------------------------------------ */

export const WERE_BUILDERS = [
  "As a child, did you ever build anything out of blocks, Legos, dirt or sand?",
  "Children seem to automatically understand that for something to get bigger, grander, they must build it.",
  "So, they stack blocks to make a tower. Attach layer upon layer of Legos to make a castle. Add scoop after scoop of dirt or sand to a pile to make a mountain.",
  "In the same way, we can view pursuing a career as a building project. A journey. As a plant that grows from a seedling into a strong, shady tree.",
  "It doesn't happen immediately, but with investment and time, we can create a bigger, bolder future for ourselves.",
  "So how to you do it?",
  "In these pages, we'll think about the building blocks of success you'll need as you envision your future.",
];

export const INTRODUCING_BLOCKS = [
  "Think about what you've learned in Concordance classes so far. To build a successful career you need more than good luck and a dream. There are several important success factors that will support your career journey. You can think of these as the \u201Cbuilding blocks\u201D of your career. Without them, you may not achieve your goal. With them, you'll be better equipped to sustain effort over time and keep moving toward your goals.",
];

export const INTRODUCING_BLOCKS_AFTER = [
  "As you read these words, you may have questions about their meaning. For examples, what does it mean to have a \u201Clearning mindset\u201D?",
  "Let's take a closer look.",
];

export type BuildingBlock = { id: string; name: string; definition: string };

export const BUILDING_BLOCKS: BuildingBlock[] = [
  { id: "long-term-view", name: "LONG-TERM VIEW", definition: "refers to actions and decisions that prioritize long-term outcomes over short-term ones." },
  {
    id: "interests-strengths-values",
    name: "INTERESTS, STRENGTHS, & VALUES",
    definition:
      "INTERESTS refers to topics or activities someone finds enjoyable. STRENGTHS refers to personal qualities and natural abilities. VALUES refers to beliefs and principles that guide behavior and decision making.",
  },
  { id: "growth-mindset", name: "GROWTH MINDSET", definition: "refers to openness to learning new things and viewing challenges as opportunities for growth." },
  { id: "work-ethic", name: "WORK ETHIC", definition: "refers to the effort a person puts in to meet their responsibilities and achieve their goals." },
  {
    id: "education-experience",
    name: "EDUCATION & EXPERIENCE",
    definition: "EDUCATION refers to acquiring knowledge and skills. EXPERIENCE refers to applying knowledge or skills in real-world situations.",
  },
];

export const DEFINING_BLOCKS_LEAD = "Read the short descriptions of each building block below.";

export const DEFINING_BLOCKS_INVITE =
  "How do these descriptions match your own definitions? If you find it helpful, you can add your own definitions next to each building block above. This way, you can see each one described in your own words in a way that makes sense to you.";

export const RANK_PROMPT =
  "Which of the building blocks do you think are most critical when pursuing a career? Rank them in order of importance. 1 is the most important building block and 5 is the least important building block.";

export const LONG_TERM_VIEW_NOTE =
  "On the previous page we learned that LONG-TERM VIEW refers to actions and decisions that prioritize long-term goals and outcomes over short-term ones. How would your perspective shift if you were thinking about the long-term, not just the short-term? The kind of person who sets long-term goals must have a vision, the discipline to stay committed, and a strategy.";

export const GOALS_PROMPT = "What do you want to accomplish in the next six months? How about the next 1-2 years?";

export const ISV_PROMPT =
  "Now think about your INTERESTS, STRENGTHS, & VALUES. These could be things like, \u201CI like to fix things,\u201D \u201CIt's easy for me to talk with people,\u201D or \u201CI value honesty and transparency.\u201D Consider things that relate to your job search and/or career exploration. List them below.";

export const ISV_PLACEHOLDERS = {
  interests: "I like to fix things",
  strengths: "It's easy for me to talk with people",
  values: "I value honesty and transparency",
};

export const GROWTH_MINDSET_NOTE =
  "Having a GROWTH MINDSET means being open to learning new things and staying optimistic when life comes with setbacks and adversity. It means viewing challenges or obstacles as opportunities to grow and transform as a person.";

export const EDU_PROMPT = "What formal education or training have you had?";

export const EXP_PROMPT =
  "List the work-related EXPERIENCE you've had so far. This could be informal, unpaid experience (like tasks you've completed or skills you've learned) or paid, on-the-job experience (such as line cook, lawn care worker, storeroom stocking, customer service representative, etc.).";

export const EXP_HELPER = "Work you did while incarcerated counts. Kitchen work, groundskeeping, animal care, maintenance — list it.";

export const SORT_PROMPT = "Now categorize your education and work experience into the table below.";

export const KNOWING_FOUNDATION = [
  "What we've done in this last section is attempt to understand the foundation for your career journey so far. As you move into the next section, the goal is to help you understand where you may need more building blocks for the future.",
  "We're all on a journey. No one starts with everything they need. There's a Chinese proverb that says: \u201CA journey of a thousand miles begins with a single step.\u201D",
  "This may seem intimidating, but we all must begin somewhere. Everyone's had a first day on the job or in school. With each new step, we have a new opportunity to gain experience, perspective, and skills. Sometimes those first steps are the most critical.",
  "Think of trees. They all begin with a seed. It's not until years later that they'll show evidence of deep roots, a strong trunk, branches, leaves and potentially fruit. But without that seed having first been planted, there would be no tree offering shade, shelter, or food.",
  "At Concordance, you can connect with your Career Coach and your care team at any time to discuss questions, concerns, goals, ideas, and support needs.",
  "We're here for you!",
];

/* ------------------------------------------------------------------ */
/* Free-text questions — every id is a storage key                     */
/* ------------------------------------------------------------------ */

export type Question = { id: string; label: string; helper?: string };

/** p. 12 — YOUR TURN: job or career */
export const Q_P12: Question[] = [
  { id: "p12_difference", label: "In your own words, describe the difference between getting a job and building a career." },
  {
    id: "p12_grow_up",
    label: "What did you want to be when you grew up?",
    helper:
      "Maybe when you were younger you wanted to be a teacher, firefighter, artist, or superhero. Below, list what jobs or careers you've found interesting throughout your life.",
  },
  { id: "p12_fit", label: "What was it about those jobs or careers that felt like a possible fit for you? How has it changed since you were a kid?" },
  { id: "p12_admired", label: "Who was someone you admired or respected growing up? What did you admire or respect?" },
  { id: "p12_difference_pursuing", label: "In what ways might pursuing a career be different than getting a job?" },
];

/** p. 13 — YOUR TURN cont.: needs and priorities */
export const P13_LEAD = "Now let's identify your financial, lifestyle, and job/career needs and goals to understand your short-term and long-term priorities.";

export const Q_P13: Question[] = [
  { id: "p13_financial_needs", label: "Think about your immediate financial needs. What are they? (housing, transportation, food, and more)" },
  {
    id: "p13_priorities",
    label: "What are some of your immediate job/career priorities? (Do you have reliable transportation? Are you able to work or take classes at night or on the weekends?)",
  },
  {
    id: "p13_future_finances",
    label: "Is there anything you'd like to be able to accomplish in the future with your finances? (For example: buy a car or house, save for retirement, take a vacation, support a family.)",
  },
  { id: "p13_support", label: "What support do you need now to pursue a career either in the short-term or long-term?" },
];

/** Shared with the Action Plan coach prep sheet — one stored value, not a copy. */
export const Q_COACH_QUESTIONS: Question = {
  id: "p13_coach_questions",
  label: "What questions do you have for your Career Coach about job search and career exploration at Concordance?",
};

/** p. 20 */
export const Q_P20_SUPPORT: Question = {
  id: "p20_supporting",
  label: "What are you doing right now that's supporting you with your long-term goals? Is there anything holding you back?",
};

/** p. 21 */
export const Q_P21: Question[] = [
  { id: "p21_growth_mindset", label: "What are some examples where you've shown a growth mindset in your life, and how that might help you pursue a career?" },
  {
    id: "p21_work_ethic",
    label:
      "What comes to mind when you think of \u201CWORK ETHIC?\u201D What does having a strong work ethic look like to you? List a few characteristics of someone with a strong work ethic as well as the names of anyone in your life who has shown a strong work ethic.",
  },
  { id: "p21_actions", label: "What actions can you take to show a strong work ethic as you pursue a job or build a career?" },
];

/** Ids for every question that counts toward progress. */
export const INPUT_FIELD_IDS: string[] = [
  ...Q_P12.map((q) => q.id),
  ...Q_P13.map((q) => q.id),
  Q_COACH_QUESTIONS.id,
  "p19_ranking",
  "p19_short_goals",
  "p19_long_goals",
  Q_P20_SUPPORT.id,
  "p20_isv",
  ...Q_P21.map((q) => q.id),
  "p22_education",
  "p22_experience",
  "p22_sort",
  "p40_research",
];

/** Which sections require input (the rest complete on read). */
export const SECTION_FIELDS: Record<SectionId, string[]> = {
  "01": [],
  "02": [...Q_P12.map((q) => q.id), ...Q_P13.map((q) => q.id), Q_COACH_QUESTIONS.id],
  "03": ["p19_ranking", "p19_short_goals", "p19_long_goals", Q_P20_SUPPORT.id, "p20_isv", ...Q_P21.map((q) => q.id), "p22_education", "p22_experience", "p22_sort"],
  "04": [],
  "05": [],
  "06": ["p40_research"],
  "07": [],
};

/* ------------------------------------------------------------------ */
/* 05 — Potential Career Fields (pp. 28–39)                            */
/* ------------------------------------------------------------------ */

export const CAREER_FIELDS_INTRO = [
  "There are several career fields you can explore in the Concordance Education and Employment program.",
  "In the following pages you'll read about potential roles available within each career field.",
  "In addition to the potential job titles, you'll see information about the education and training that may be needed to prepare for roles and career progression within the career fields. This information will help you consider options for your career journey.",
];

export type FieldRow = { role: string; education: string[]; training: string[]; duration: string };
export type CareerField = { id: string; name: string; blurb: string; quote: string; author: string; jobs: string[]; rows: FieldRow[] };

const HS = "High School Diploma or GED Equivalent";

export const CAREER_FIELDS: CareerField[] = [
  {
    id: "transport",
    name: "Transport",
    blurb: "Transport includes careers that involve moving products and goods. Great for people who like staying busy, working on a team, and have good time management skills.",
    quote: "Keeping things moving gives me purpose, structure, and momentum.",
    author: "Sarah",
    jobs: ["Warehouse Associate", "Forklift Operator", "Supply Chain Coordinator", "Truck Driver"],
    rows: [
      { role: "Warehouse Associate", education: [HS], training: ["OSHA", "Forklift Certification"], duration: "1 to 3 weeks" },
      { role: "Forklift Operator", education: [HS], training: ["Forklift Safety Certification"], duration: "1 to 3 days" },
      { role: "Supply Chain Coordinator", education: [HS], training: ["Certified Planning & Inventory Management (CPIM)", "Certified Logistics Associate (CLA)"], duration: "2 to 6 weeks" },
      { role: "Truck Driver", education: [HS], training: ["Commercial Driver's License (CDL)"], duration: "3 to 10 weeks" },
    ],
  },
  {
    id: "automotive",
    name: "Automotive",
    blurb:
      "Automotive includes careers that involve assembling or operating machinery necessary to build automotives. These positions are great for people who enjoy problem-solving, working with their hands, and having predictable work.",
    quote: "I like playing a role in the bigger picture, and using my hands keeps me grounded.",
    author: "Tony",
    jobs: ["Production Assembler", "Quality Inspector", "Machine Operator"],
    rows: [
      {
        role: "Production Assembler",
        education: [HS],
        training: ["Cert. Prod. Operator", "MSSC Certified Production Tech.", "readySC Certificate of Completion - BMW Battery Module Assembler"],
        duration: "2 weeks to 10 weeks",
      },
      { role: "Quality Inspector", education: [HS], training: ["ASQ Certified Quality Inspector Cert.", "Mechatronics I Certification"], duration: "30 hours to 9 months" },
      { role: "Machine Operator", education: [HS], training: ["Certified Production Operator", "CNC Operator"], duration: "2 weeks to 1 year" },
    ],
  },
  {
    id: "skilled-hands",
    name: "Skilled Hands",
    blurb:
      "Skilled Hands includes specialized skills, most often in trades. Great for hands-on learners, those with a strong work ethic, and natural problem-solvers. Learning a trade specialty often comes with job security, higher income, and the opportunity to join a union.",
    quote: "Building with my hands gives me purpose, and a sense of accomplishment.",
    author: "Marcus",
    jobs: ["Cement Mason", "HVAC Maintenance Apprentice", "Electrician Apprentice", "Welder"],
    rows: [
      { role: "Cement Mason", education: [HS], training: ["OSHA-10", "Cement Mason Apprenticeship"], duration: "3 to 4 years" },
      { role: "HVAC Maintenance Apprentice", education: [HS], training: ["HVAC Maintenance Certificate", "Registered Apprenticeship"], duration: "6 to 12 months" },
      { role: "Electrician Apprentice", education: [HS], training: ["NCCER Core + Electrical L-1", "Registered Electrical Apprenticeship"], duration: "4 to 5 years" },
      { role: "Welder", education: [HS], training: ["OSHA", "Cert. Welder (CW)"], duration: "6 months to 2 years" },
    ],
  },
  {
    id: "culinary",
    name: "Culinary",
    blurb:
      "Culinary includes careers that involve providing food-related services. Great for those who enjoy working with others, creating with their hands, and are willing to work a flexible schedule.",
    quote: "I don't just plan meals. I create moments people remember.",
    author: "Jennifer",
    jobs: ["Produce Manager", "Restaurant/Catering", "Chef"],
    rows: [
      {
        role: "Produce Manager",
        education: [HS, "Food Safety Certification"],
        training: ["Certified Supply Chain Manager", "Forklift Certification", "Certified Purchasing Professional (CPP)"],
        duration: "1 to 3 months",
      },
      {
        role: "Restaurant/Catering",
        education: [HS, "ServSafe Food Handler"],
        training: ["Certified Food Protection Manager (CFPM)", "ServSafe Manager", "ServSafe Alcohol"],
        duration: "0 to 12 months",
      },
      {
        role: "Chef",
        education: [HS, "ServSafe Certifications", "Associates in Culinary Arts"],
        training: ["ServSafe Cert.", "Certificate of Specialization in Culinary Arts", "Associate in Applied Science in Culinary"],
        duration: "1 to 2 years",
      },
    ],
  },
  {
    id: "beauty",
    name: "Beauty",
    blurb:
      "Beauty includes careers that involve providing cosmetic services to people. These positions are great for people who enjoy working with their hands, social interaction and building relationships, and are willing to work a flexible schedule.",
    quote: "Working as a hairdresser allows me to express creativity, build confidence, and make people feel beautiful.",
    author: "Sasha",
    jobs: ["Barber", "Hair Specialist", "Laser Hair Removal Tech", "Massage Therapist"],
    rows: [
      { role: "Barber", education: [HS], training: ["State Barber License"], duration: "9 to 11 months" },
      { role: "Hair Specialist", education: ["10th Grade Education"], training: ["State Cosmetology License"], duration: "11 to 12 months" },
      { role: "Laser Hair Removal Tech", education: ["10th Grade Education"], training: ["State Cosmetology Licenses", "Cosmetic Laser Certificate"], duration: "11 to 12 months" },
      { role: "Massage Therapist", education: [HS], training: ["State License (LMT)", "Board Certification"], duration: "6 months to 1 year" },
    ],
  },
  {
    id: "animal-care",
    name: "Animal Care",
    blurb:
      "Animal Care includes careers that involve providing services for the care and well-being of pets. These positions are great for those who love animals, have patience and empathy, and might have gained animal care experience while incarcerated.",
    quote: "Working with animals gives me peace, structure, and purpose.",
    author: "Tye",
    jobs: ["Pet Grooming", "Animal Care", "Veterinary Tech"],
    rows: [
      {
        role: "Pet Grooming",
        education: [HS],
        training: ["National Dog Groomer's Assoc. of America Cert. (NDGAA)", "International Prof. Groomer's Inc. Cert. (IPG)"],
        duration: "2 to 12 months",
      },
      { role: "Animal Care", education: [HS], training: ["Certified Animal Care Technician (CACT)", "Certified Animal Shelter Mgr. (CASM)"], duration: "2 to 12 months" },
      { role: "Veterinary Tech", education: [HS], training: ["Certified Animal Welfare Admin."], duration: "2 months to 2 years" },
    ],
  },
  {
    id: "green-climate",
    name: "Green Climate",
    blurb:
      "Green Climate includes careers that involve working with nature. Great for those who are impact-driven, work with attention to detail, and enjoy hands-on work outdoors, caring for our planet, and problem-solving.",
    quote: "Working outside gives me a clear mind, active body, and a sense of purpose.",
    author: "John",
    jobs: ["Waste, Recycling, & Environmental", "Solar Technician", "Landscaping & Groundskeeping"],
    rows: [
      { role: "Waste, Recycling, & Environmental", education: [HS], training: ["HAZWOPER 40-hour", "HAZWOPER 20-hour", "DOT/HAZMAT"], duration: "1 to 3 weeks" },
      { role: "Solar Technician", education: [HS], training: ["NABCEP Certification", "Safety Courses", "On-the-Job Training"], duration: "1 to 6 months" },
      {
        role: "Landscaping & Groundskeeping",
        education: ["High School Diploma or GED Equivalent preferred, but not always necessary"],
        training: ["FEMA ICS 100, 200, 700", "SC Non-Commercial Pesticide Applicator", "OSHA 10-Hour"],
        duration: "1 to 4 weeks",
      },
    ],
  },
  {
    id: "health-social",
    name: "Health & Social",
    blurb:
      "Health & Social includes careers that involve providing care and wellbeing services to people. These positions are great for those who are people-oriented, passionate about lifting up their community, and have lived experience to offer empathy to others.",
    quote: "I'm motivated to lead with compassion and feel good when I can serve others.",
    author: "Demetrius",
    jobs: ["Peer Support", "Therapy Management", "Reentry Program Coordinator"],
    rows: [
      { role: "Peer Support", education: [HS, "Lived Experience"], training: ["Certified Peer Support Specialist (CPSS)"], duration: "1 to 2 weeks" },
      {
        role: "Therapy Management",
        education: [HS, "Lived Experience", "May Require Advanced Degree"],
        training: ["Certified Peer Support Specialist (CPSS)", "DAODAS Substance Abuse Specialist Certification"],
        duration: "1 to 2 weeks",
      },
      {
        role: "Reentry Program Coordinator",
        education: [HS, "Lived Experience"],
        training: ["Certified Peer Support Specialist (CPSS)", "National Reentry Workforce Collaborative (NRWC)"],
        duration: "1 week to 3 months",
      },
    ],
  },
  {
    id: "technology",
    name: "Technology",
    blurb:
      "Technology includes careers that involve computer-based skills to maintain or upgrade the technology used by businesses and people. These positions are great for those who are detail-oriented, enjoy technical problem-solving, and can communicate technical language to others.",
    quote: "Working in technology gives me focus, creativity, and a sense of purpose.",
    author: "David",
    jobs: ["IT Support Specialist", "QA Testing", "IT Developer"],
    rows: [
      {
        role: "IT Support Specialist",
        education: [HS, "Associate's Degree"],
        training: ["CompTIA A+ Cert.", "Google IT Support Professional Cert.", "NPower Tech Fundamentals (St. Louis)"],
        duration: "3 to 6 months",
      },
      {
        role: "QA Testing",
        education: [HS, "Associate's Degree", "May Require Advanced Degree"],
        training: ["ISTQB Foundation Level", "Certified Software Tester", "QA Automation"],
        duration: "1 to 12 months",
      },
      {
        role: "IT Developer",
        education: [HS, "Associate's Degree", "May Require Advanced Degree"],
        training: ["Full Stack/Software Development", "Web Development/FrontEnd", "FreeCodeCamp Cert.", "Microsoft Azure Developer Associate"],
        duration: "2 months to 2 years",
      },
    ],
  },
  {
    id: "digital-communications",
    name: "Digital & Communications",
    blurb:
      "Digital & Arts includes careers that use special skills to create written and visual experiences. Great for those who are creative, entrepreneurial, and enjoy social media and/or creative collaboration.",
    quote: "I turn ideas into images that connect and captivate.",
    author: "Katie",
    jobs: ["Content Creation & Social Media", "Digital Marketing", "Freelance, Graphic Design, & Video"],
    rows: [
      { role: "Content Creation & Social Media", education: [HS], training: ["Certified Professional Copywriter (CPC)", "SEO Certification"], duration: "1 to 6 months" },
      {
        role: "Digital Marketing",
        education: [HS, "Associates in Marketing"],
        training: ["Professional Certified Marketer (PCM)", "Google Analytics Certification", "Adobe Certification", "SEO Certification"],
        duration: "2 to 18 months",
      },
      {
        role: "Freelance, Graphic Design, & Video",
        education: [HS],
        training: ["Adobe Premiere Pro Certification", "Video Production Courses", "Professional Certified Marketer (PCM)"],
        duration: "3 months to 2 years",
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* 06 — Career Research Worksheet (p. 40)                              */
/* ------------------------------------------------------------------ */

export const RESEARCH_INTRO =
  "Now that you've had time to explore potential career fields and jobs, use the table below to make a list of the potential career fields and jobs you are interested in learning more about. You can use the information in this workbook, but you don't have to limit yourself to it.";

export const RESEARCH_COLUMNS = [
  { id: "opportunity", label: "Career Opportunity" },
  { id: "jobTitle", label: "Potential Job Title" },
  { id: "education", label: "Education & Experience Needed" },
  { id: "skills", label: "Skills or Major Qualifications Needed" },
  { id: "responsibilities", label: "Job Responsibilities & Tasks" },
  { id: "salary", label: "Salary and/or Wages Information" },
] as const;

/* ------------------------------------------------------------------ */
/* p. 27 — Related Questions (appended to the Assessment)              */
/* ------------------------------------------------------------------ */

export const RELATED_Q_INVEST =
  "Are you willing to invest time into additional education, including credentials obtainment if necessary, to pursue your career goals while in the program?";

export const RELATED_Q_FUTURE = "If you answered \u201Cno,\u201D do you have plans to continue your education to advance your career in the future?";

export const RELATED_Q_PATHWAY = "After learning more about the Concordance pathways, please mark the pathway that you're most interested in:";

export const PATHWAY_OPTIONS = ["Employment", "Education", "SSI/SSDI (talk with Case Manager)"];

export const RELATED_FIELD_IDS = { invest: "p27_invest", future: "p27_future_education", pathway: "p27_pathway" };

/* ------------------------------------------------------------------ */
/* Shared UI copy                                                      */
/* ------------------------------------------------------------------ */

export const SAVE_BANNER = "Your work is saved on this computer only. Download your workbook before you finish for the day.";

export const STORAGE_FAILED = "We can't save your work on this computer. Download your workbook before you close this page.";
