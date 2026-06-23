import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";

export const Route = createFileRoute("/resources")({
  head: () => ({ meta: [{ title: "Second Chance Resources — Concordance" }] }),
  component: Page,
});

type R = { name: string; desc: string; url?: string };
type Cat = { name: string; items: R[] };

const CATEGORIES: Cat[] = [
  { name: "Second Chance Employers", items: [
    { name: "Honest Jobs", desc: "Job board built for people with records.", url: "https://www.honestjobs.com/" },
    { name: "70 Million Jobs", desc: "Career service for Americans with criminal records.", url: "https://www.70millionjobs.com/" },
    { name: "Dave's Killer Bread", desc: "Second-chance employer with national hiring.", url: "https://daveskillerbread.com/second-chance-employment" },
  ]},
  { name: "Felony-Friendly Employers", items: [
    { name: "Nehemiah Manufacturing", desc: "Fair-chance manufacturing employer.", url: "https://nehemiahmfg.com/" },
    { name: "Greyston Bakery", desc: "Open hiring — no background check required.", url: "https://www.greyston.org/" },
    { name: "Fair Chance Pledge Companies", desc: "Companies who pledged to fair-chance hiring.", url: "https://www.beyondthebars.com/" },
  ]},
  { name: "Apprenticeships", items: [
    { name: "Apprenticeship.gov", desc: "Federal registered apprenticeship finder.", url: "https://www.apprenticeship.gov/" },
    { name: "NABTU Apprenticeship Readiness", desc: "Building Trades pre-apprenticeship.", url: "https://nabtu.org/apprenticeship-and-training/" },
    { name: "YouthBuild USA", desc: "Construction training for young adults.", url: "https://youthbuild.org/" },
  ]},
  { name: "Union Programs", items: [
    { name: "AFL-CIO Union Plus", desc: "Find a union near you.", url: "https://aflcio.org/" },
    { name: "Teamsters", desc: "Trucking, warehouse, and logistics careers.", url: "https://teamster.org/" },
    { name: "IBEW", desc: "Electrical trade union and apprenticeships.", url: "https://www.ibew.org/" },
  ]},
  { name: "Construction Careers", items: [
    { name: "Build Your Future", desc: "Construction career exploration & training.", url: "https://www.byf.org/" },
    { name: "NCCER", desc: "National construction credentialing.", url: "https://www.nccer.org/" },
  ]},
  { name: "Manufacturing Careers", items: [
    { name: "MSSC Certifications", desc: "Manufacturing Skills Standards Council credentials.", url: "https://www.msscusa.org/" },
    { name: "Toolingu / SME", desc: "Online manufacturing training.", url: "https://www.toolingu.com/" },
  ]},
  { name: "Transportation Careers", items: [
    { name: "FMCSA Drug & Alcohol Clearinghouse", desc: "Official driver registration.", url: "https://clearinghouse.fmcsa.dot.gov/" },
    { name: "Women in Trucking", desc: "Support & jobs in trucking.", url: "https://www.womenintrucking.org/" },
  ]},
  { name: "CDL Resources", items: [
    { name: "ELDT Training Provider Registry", desc: "Required entry-level driver training providers.", url: "https://tpr.fmcsa.dot.gov/" },
    { name: "CDL Practice Tests", desc: "Free CDL permit practice questions.", url: "https://www.cdl.com/cdl-practice-test" },
  ]},
  { name: "Workforce Development", items: [
    { name: "CareerOneStop", desc: "DOL career, training & job-search portal.", url: "https://www.careeronestop.org/" },
    { name: "Local American Job Center", desc: "Find your local AJC for free services.", url: "https://www.careeronestop.org/LocalHelp/AmericanJobCenters/american-job-centers.aspx" },
  ]},
  { name: "Financial Literacy", items: [
    { name: "MyMoney.gov", desc: "Government financial education hub.", url: "https://www.mymoney.gov/" },
    { name: "FDIC Money Smart", desc: "Free money management curriculum.", url: "https://www.fdic.gov/resources/consumers/money-smart/" },
  ]},
  { name: "Digital Skills", items: [
    { name: "Google Digital Garage", desc: "Free digital skill courses & certificates.", url: "https://grow.google/" },
    { name: "Goodwill Digital Career Accelerator", desc: "Free tech and digital skills training.", url: "https://www.goodwill.org/" },
  ]},
  { name: "Entrepreneurship", items: [
    { name: "SCORE Mentors", desc: "Free small-business mentorship.", url: "https://www.score.org/" },
    { name: "Inmates to Entrepreneurs", desc: "Free entrepreneurship training for justice-involved.", url: "https://www.inmatestoentrepreneurs.org/" },
  ]},
  { name: "Reentry Resources", items: [
    { name: "National Reentry Resource Center", desc: "Comprehensive reentry info & directory.", url: "https://nationalreentryresourcecenter.org/" },
    { name: "Prison Fellowship", desc: "Reentry support & employer connections.", url: "https://www.prisonfellowship.org/" },
  ]},
];

function Page() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Second Chance Resources</h1>
      <p className="text-muted-foreground mt-2">Trusted programs, employers, and tools for reentry, workforce development, and career growth.</p>

      <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CATEGORIES.map((c) => (
          <div key={c.name} className="bg-card border border-border rounded-xl p-5">
            <h2 className="font-semibold text-primary">{c.name}</h2>
            <ul className="mt-3 space-y-3">
              {c.items.map((r) => (
                <li key={r.name}>
                  <a href={r.url} target="_blank" rel="noreferrer" className="group flex items-start gap-2 hover:underline">
                    <ExternalLink className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                    <div>
                      <div className="text-sm font-medium">{r.name}</div>
                      <div className="text-xs text-muted-foreground">{r.desc}</div>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
