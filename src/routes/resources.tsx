import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink, MapPin, GraduationCap, Briefcase, Globe } from "lucide-react";
import { useState } from "react";
import { classifyTier, rankByTier, TIER3_COPY } from "@/lib/tiers";
import { TierBadge } from "@/components/TieredResults";

export const Route = createFileRoute("/resources")({
  head: () => ({
    meta: [
      { title: "Resources & Partner Programs — Concordance" },
      { name: "description", content: "Trusted partner programs, fair-chance employers, training, apprenticeships, and online learning for reentry and career growth." },
    ],
  }),
  component: Page,
});

type R = { name: string; desc: string; url?: string; contact?: string; cert?: boolean; note?: string };
type Cat = { name: string; items: R[] };
type Region = { id: string; label: string; icon: React.ReactNode; intro: string; cats: Cat[] };

const MISSOURI: Cat[] = [
  { name: "Community & Technical Colleges", items: [
    { name: "St. Louis Community College — HAZMAT / CDL Class B", desc: "Free felony-friendly program offered ~twice a year. Requires info session, drug test, license, GED/HiSET, and court release form.", contact: "Michael Anderson · canderson340@stlcc.edu", cert: true },
    { name: "St. Louis Community College — Environmental Remediation Tech", desc: "Free felony-friendly program. Requires info session, drug test, license, GED/HiSET, and court release form.", contact: "Michael Anderson · canderson340@stlcc.edu", cert: true },
    { name: "St. Louis Community College — CDL Class A (Forest Park)", desc: "Tuition, DOT physical & medical fees covered by ARPA grant for qualifying MO residents. Self-pay $6,175. Must have CDL-A learner's permit.", contact: "Bahi Talundzic · italundzic@stlcc.edu", cert: true },
    { name: "St. Louis Community College — HiSET Education Classes", desc: "Free HiSET (high school equivalency) classes.", contact: "Lesley D. English-Abram · labram@stlcc.edu", cert: true },
    { name: "St. Charles Community College — HiSET Education", desc: "Free HiSET prep classes.", contact: "Mandy Rose · arose@stchas.edu", cert: true },
  ]},
  { name: "Training & Certifications", items: [
    { name: "160 Driving Academy — CDL Class A", desc: "Private CDL Class A training program.", contact: "Sara Watson · swatson@160drivingacademy.com", cert: true },
    { name: "Missouri Credentialing Board — Peer Support Specialist", desc: "Certification track for Peer Support Specialist and related credentials.", contact: "Kimberly Crouch · kimberly.crouch@missouricb.com", cert: true },
  ]},
  { name: "Entrepreneurship", items: [
    { name: "Small Business Development Center (STL Partnership)", desc: "No-cost/low-cost workshops and business counseling.", contact: "Colleen Mulvihill · cmulvihill@stlpartnership.com" },
    { name: "St. Louis Small Business Empowerment Center", desc: "Coaching, networking, and access to financial support for new entrepreneurs." },
  ]},
  { name: "Online Hub", items: [
    { name: "Missouri Apprentice Connect", desc: "Access to diverse trades apprenticeships, including paid programs.", url: "https://www.moapprenticeconnect.com/" },
  ]},
];

const VIRGINIA: Cat[] = [
  { name: "Workforce & Employment", items: [
    { name: "Virginia Works", desc: "Statewide workforce development agency — job search, coaching, apprenticeships, labor market info.", url: "https://virginiaworks.gov/" },
    { name: "Virginia Has Jobs — Fair Chance Initiative", desc: "Fair chance employer list by industry plus AI, Data, and Career Skills hub.", url: "https://virginiahasjobs.com/fairchance/" },
    { name: "Virginia Career Works — Capital Region", desc: "Resume help, career counseling, placement, hiring events, training referrals.", url: "https://vcwcapital.com/" },
    { name: "Registered Apprenticeship Virginia", desc: "How to become a registered apprentice in Virginia.", url: "https://virginiaworks.gov/explore-registered-apprenticeship/become-a-registered-apprentice/" },
  ]},
  { name: "Colleges & Credentialing", items: [
    { name: "Virginia Community College System (VCCS)", desc: "Workforce credentials, trades training, short-term certifications.", url: "https://www.vccs.edu/", cert: true },
    { name: "Community College Workforce Alliance", desc: "Workforce division of Brightpoint & Reynolds CCs — healthcare, logistics, manufacturing, CDL, IT, trades.", url: "https://ccwatraining.org/", cert: true },
    { name: "FastForward Virginia", desc: "Programming + tuition assistance for high-demand careers: CDL, welding, healthcare, skilled trades.", url: "https://fastforwardva.org/", cert: true },
  ]},
  { name: "Support Services", items: [
    { name: "Goodwill of Central & Coastal Virginia", desc: "Job training, career coaching, digital skills, placement, readiness.", url: "https://www.goodwillvirginia.org/" },
    { name: "VA Dept. for Aging & Rehabilitative Services (DARS)", desc: "Vocational rehab, employment accommodations, career services.", url: "https://www.vadars.org/" },
    { name: "VA Dept. of Veterans Services", desc: "Employment services, benefits navigation, career counseling for veterans.", url: "https://www.dvs.virginia.gov/" },
  ]},
  { name: "Adult Education & Literacy", items: [
    { name: "Virginia Literacy Foundation", desc: "Funding, technical assistance & training for educational nonprofits.", url: "https://www.valiteracy.org/" },
    { name: "Sacred Heart Center (Richmond)", desc: "Adult ed, ESL/Spanish, GED prep, leadership development.", url: "https://shcrichmond.org/" },
    { name: "READ RVA", desc: "Adult basic education, tutoring, community workshops." },
    { name: "Virginia Adult Learning Resource Center", desc: "Equips adult ed providers with skills & resources.", url: "https://valrc.org/" },
    { name: "Henrico County Adult Education", desc: "GED prep, Adult Basic Education, ESL.", url: "https://adulteducation.henricoschools.us/" },
    { name: "Richmond Public Schools Adult & Continuing Ed", desc: "GED prep, adult literacy, ESL, work readiness." },
    { name: "Capital Region Adult Education (CRAEP)", desc: "ABE, ASE, GED, ESL/ELA." },
    { name: "Hanover County Adult Basic Education", desc: "GED prep, ESL, workforce readiness, adult literacy.", url: "https://tgs.hcps.us/adult_education/adult_basic_education" },
    { name: "Chesterfield County Adult Continuing Ed", desc: "ABE, ASE, GED, ESL, workforce readiness, computer skills.", url: "https://www.oneccps.org/page/adult-continuing-education" },
  ]},
];

const SOUTH_CAROLINA: Cat[] = [
  { name: "Workforce & Employment", items: [
    { name: "SC DEW — Back to Work Program", desc: "South Carolina Department of Employment & Workforce reentry employment program.", contact: "Frank Floyd" },
    { name: "SC DEW — Rural Outreach", desc: "Employment services, job fairs, and hiring events for rural communities.", contact: "Mary Baker, Nicole Plata" },
    { name: "SC DEW — Regional Business Consultant", desc: "Employer engagement and workforce connections.", contact: "John Wade" },
    { name: "SC Works — Greater Upstate", desc: "Employment services, Hot Jobs, WOTC, Federal Bonding.", contact: "Kayla Kirby", cert: true },
    { name: "SC Works — Greenville", desc: "Employment services, Hot Jobs, WOTC, Federal Bonding.", contact: "Jessica Farley", cert: true },
    { name: "DSS — SNAP to Work Program", desc: "Workforce engagement tied to SNAP benefits." },
  ]},
  { name: "Training, Education & Apprenticeships", items: [
    { name: "Spartanburg Community College", desc: "Community college programs and certifications.", contact: "Mary Beth Walters", cert: true },
    { name: "Greenville Technical College", desc: "Technical certifications and degree programs.", contact: "Larry Miller", cert: true },
    { name: "Goodwill (Upstate SC)", desc: "Job training, certifications, job fairs.", contact: "Tracy Bledsoe, Melissa Cheek", cert: true },
    { name: "Apprenticeship Carolina", desc: "Registered apprenticeships across South Carolina.", contact: "Kathy Dickson, Larry Roberson", cert: true },
    { name: "Greenville Literacy", desc: "Adult literacy and education support.", contact: "Louisa Harris", cert: true },
    { name: "Eckerd Connects", desc: "Workforce and reentry services.", contact: "Nyroba Leamon", cert: true },
  ]},
  { name: "Support Services", items: [
    { name: "SC Vocational Rehabilitation", desc: "Back to Work, support services, Social Security benefits support.", contact: "Jennie Thomas" },
    { name: "Greenville Human Relations — Financial Literacy", desc: "Financial literacy programming.", contact: "Bradley Robinson" },
  ]},
];

const ONLINE: Cat[] = [
  { name: "Reentry Support", items: [
    { name: "National Reentry Resource Center", desc: "Webinars, articles, and tools to advance reentry knowledge and practice.", url: "https://nationalreentryresourcecenter.org/" },
    { name: "Reentry Academy 101 (YouTube)", desc: "Podcast exploring rebuilding life after incarceration — trials, triumphs, lessons.", url: "https://www.youtube.com/@ReentryAcademy" },
    { name: "Prison Fellowship", desc: "Reentry support and employer connections.", url: "https://www.prisonfellowship.org/" },
  ]},
  { name: "Tech & Digital Skills", items: [
    { name: "freeCodeCamp", desc: "Free coding certifications: HTML, CSS, JavaScript, Python and more.", url: "https://www.freecodecamp.org/", cert: true },
    { name: "Udemy Free Courses", desc: "Thousands of free practical skills courses.", url: "https://www.udemy.com/courses/free/" },
    { name: "DigitalLearn.org", desc: "Public Library Association's hub for digital literacy training.", url: "https://www.digitallearn.org/" },
    { name: "Google Digital Garage / Grow with Google", desc: "Free digital skills courses and certificates.", url: "https://grow.google/" },
  ]},
  { name: "Business & Professional", items: [
    { name: "Udemy — Time Management & Productivity Mastery", desc: "Stay productive, organize your day, build laser focus.", url: "https://www.udemy.com/course/certified-time-management-productivity-focus-mastery/", cert: true },
    { name: "Udemy — Leadership & Team Building Certification", desc: "Build leadership confidence and solve workplace challenges.", url: "https://www.udemy.com/course/leadership-team-building-certification-practical-skills/", cert: true },
    { name: "Udemy — Certified Entrepreneur", desc: "Kick-start, plan, and scale your business.", url: "https://www.udemy.com/course/certified-entrepreneur-launch-grow-your-business/", cert: true },
    { name: "Alison — Supervision Skills", desc: "Conflict resolution and leadership for new managers.", url: "https://alison.com/course/supervision-skills-managing-employee-performance", cert: true },
  ]},
  { name: "Wellness & Life Skills", items: [
    { name: "Yale — The Science of Well-Being", desc: "Famous Yale course on happiness, healthier habits, productivity.", url: "https://online.yale.edu/courses/science-well-being", cert: true },
    { name: "Stanford — Child Nutrition and Cooking", desc: "5-week free course for parents and caregivers.", url: "https://online.stanford.edu/courses/som-y0002-child-nutrition-and-cooking" },
  ]},
  { name: "Fair-Chance Employers (National)", items: [
    { name: "Honest Jobs", desc: "Job board built for people with records.", url: "https://www.honestjobs.com/" },
    { name: "70 Million Jobs", desc: "Career service for Americans with criminal records.", url: "https://www.70millionjobs.com/" },
    { name: "Dave's Killer Bread Foundation", desc: "Second-chance employment leadership.", url: "https://daveskillerbread.com/second-chance-employment" },
    { name: "Nehemiah Manufacturing", desc: "Fair-chance manufacturing employer.", url: "https://nehemiahmfg.com/" },
    { name: "Greyston Bakery", desc: "Open hiring — no background check required.", url: "https://www.greyston.org/" },
  ]},
  { name: "National Workforce & Apprenticeships", items: [
    { name: "Apprenticeship.gov", desc: "Federal registered apprenticeship finder.", url: "https://www.apprenticeship.gov/" },
    { name: "CareerOneStop", desc: "DOL career, training & job-search portal.", url: "https://www.careeronestop.org/" },
    { name: "American Job Center Finder", desc: "Find your local AJC for free in-person services.", url: "https://www.careeronestop.org/LocalHelp/AmericanJobCenters/american-job-centers.aspx" },
    { name: "Build Your Future", desc: "Construction career exploration & training.", url: "https://www.byf.org/" },
    { name: "NCCER", desc: "National construction credentialing.", url: "https://www.nccer.org/", cert: true },
    { name: "MSSC Certifications", desc: "Manufacturing Skills Standards Council credentials.", url: "https://www.msscusa.org/", cert: true },
    { name: "Inmates to Entrepreneurs", desc: "Free entrepreneurship training for justice-involved.", url: "https://www.inmatestoentrepreneurs.org/" },
    { name: "SCORE Mentors", desc: "Free small-business mentorship.", url: "https://www.score.org/" },
  ]},
];

const REGIONS: Region[] = [
  { id: "online", label: "National / Online", icon: <Globe className="w-4 h-4" />, intro: "Free programs, certifications, and tools you can access from anywhere.", cats: ONLINE },
  { id: "mo", label: "Missouri", icon: <MapPin className="w-4 h-4" />, intro: "Concordance partner programs in the St. Louis region.", cats: MISSOURI },
  { id: "va", label: "Virginia", icon: <MapPin className="w-4 h-4" />, intro: "Concordance partner programs in the Richmond / Capital region.", cats: VIRGINIA },
  { id: "sc", label: "South Carolina", icon: <MapPin className="w-4 h-4" />, intro: "Concordance partner programs in the Upstate / Greenville region.", cats: SOUTH_CAROLINA },
];

function Page() {
  const [active, setActive] = useState<string>("online");
  const region = REGIONS.find((r) => r.id === active)!;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary grid place-items-center">
          <Briefcase className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Resources & Partner Programs</h1>
          <p className="text-muted-foreground mt-1 max-w-3xl">Vetted programs, fair-chance employers, training, and online learning — organized by region.</p>
        </div>
      </div>

      {/* Region tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {REGIONS.map((r) => (
          <button
            key={r.id}
            onClick={() => setActive(r.id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm border transition ${
              active === r.id
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card border-border hover:bg-accent"
            }`}
          >
            {r.icon}
            {r.label}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-muted-foreground">{region.intro}</p>

      <div className="mt-6 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {region.cats.map((c) => (
          <div key={c.name} className="bg-card border border-border rounded-xl p-5">
            <h2 className="font-semibold text-primary flex items-center gap-2">
              <GraduationCap className="w-4 h-4" /> {c.name}
            </h2>
            <ul className="mt-3 space-y-3">
              {rankByTier(c.items.map((r) => ({ ...r, tier: classifyTier(r.name) }))).map((r) => (
                <li key={r.name} className="border-t border-border/60 pt-3 first:border-0 first:pt-0">
                  {r.url ? (
                    <a href={r.url} target="_blank" rel="noreferrer" className="group flex items-start gap-2 hover:underline">
                      <ExternalLink className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                      <div className="flex-1">
                        <div className="text-sm font-medium">{r.name}</div>
                        <Meta r={r} />
                      </div>
                    </a>
                  ) : (
                    <div className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                      <div className="flex-1">
                        <div className="text-sm font-medium">{r.name}</div>
                        <Meta r={r} />
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function Meta({ r }: { r: R & { tier?: 1 | 2 | 3 } }) {
  return (
    <>
      {r.tier && (
        <div className="mt-1">
          <TierBadge tier={r.tier} />
        </div>
      )}
      <div className="text-xs text-muted-foreground mt-0.5">{r.desc}</div>
      {r.contact && <div className="text-xs text-foreground/70 mt-1">Contact: {r.contact}</div>}
      {r.cert && (
        <span className="inline-block mt-1 text-[10px] uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded">
          Certifications offered
        </span>
      )}
      {r.note && <div className="text-xs text-muted-foreground mt-1 italic">{r.note}</div>}
      {r.tier === 3 && <div className="text-xs text-muted-foreground mt-1">{TIER3_COPY}</div>}
    </>
  );
}
