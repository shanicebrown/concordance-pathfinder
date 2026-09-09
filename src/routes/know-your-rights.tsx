import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, ChevronDown, Info, Phone, X } from "lucide-react";

import { PageHeader, PageShell } from "@/components/ui/page-shell";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import {
  LayerOne,
  LayerPair,
  LayerTwo,
  LinkList,
  PrintButton,
  TalkToAHuman,
} from "@/components/rights/Layers";

/**
 * Know Your Rights.
 *
 * Added to the main navigation under "Anytime" while keeping the in-review
 * banner. The page is reachable from the menu and by direct URL
 * (/know-your-rights). The review notice stays visible until Concordance's
 * legal team clears the plain-language layer.
 *
 * Two content layers, never merged: Layer 1 is official language reproduced
 * character for character, Layer 2 is Concordance's plain-language version,
 * also reproduced exactly. Nothing on this page assesses an individual — the
 * only logic here answers a geography question.
 *
 * NOTE: the source memo contains one further line under Federal Bonding about
 * tax procedure. It has been deliberately left out of this build pending
 * clarification from Concordance. That omission is intentional, not an
 * oversight.
 */

export const Route = createFileRoute("/know-your-rights")({
  head: () => ({
    meta: [
      { title: "Know Your Rights — Hiring Laws and Programs | Concordance" },
      {
        name: "description",
        content:
          "Ban the Box in St. Louis, the WOTC tax credit, and the Federal Bonding Program — the official language and a plain-language version of each.",
      },
      { property: "og:title", content: "Know Your Rights — Hiring Laws and Programs | Concordance" },
      {
        property: "og:description",
        content:
          "Ban the Box in St. Louis, the WOTC tax credit, and the Federal Bonding Program — official language plus plain words.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Page,
});

/* ------------------------------------------------------------------ banner */

const BANNER_TEXT =
  "IN REVIEW — not final. This page is legal information, not legal advice. The plain-language sections are being reviewed by Concordance's legal team. For your own situation, talk to the Concordance Legal Team.";

function ReviewBanner() {
  // Dismissable, but it comes back on the next page load. Nothing is stored.
  const [hidden, setHidden] = useState(false);

  if (hidden) {
    return (
      <div className="no-print sticky top-[73px] z-20 bg-background py-2">
        <Button variant="outline" size="sm" onClick={() => setHidden(false)}>
          <AlertTriangle className="h-4 w-4" /> Show the review notice
        </Button>
      </div>
    );
  }

  return (
    <div className="sticky top-[73px] z-20 border-l-4 border-cta bg-[color-mix(in_srgb,var(--purple-600)_8%,var(--background))] p-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-cta" aria-hidden />
        <p className="t-plain flex-1 font-medium">{BANNER_TEXT}</p>
        <button
          type="button"
          onClick={() => setHidden(true)}
          aria-label="Hide the review notice"
          className="no-print grid h-11 w-11 shrink-0 place-items-center"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

/** Print-only copy of the banner, so a printed section still carries it. */
function PrintBanner() {
  return (
    <p className="hidden border border-black p-3 text-sm font-medium print:block">{BANNER_TEXT}</p>
  );
}

/* ---------------------------------------------------------------- helpers */

function SectionShell({
  id,
  title,
  caption,
  children,
}: {
  id: string;
  title: string;
  caption?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mt-16 scroll-mt-32">
      <PrintBanner />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Heading level={2}>{title}</Heading>
          {caption && <p className="mt-2 text-sm text-ink-muted">{caption}</p>}
        </div>
        <PrintButton targetId={id} label="Print this section" />
      </div>
      {children}
    </section>
  );
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return <Heading level={3} className="mt-10">{children}</Heading>;
}

function Accordion({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-8 border border-border bg-card">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex min-h-12 w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold"
      >
        {title}
        <ChevronDown className={`h-5 w-5 shrink-0 transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="border-t border-border px-5 pb-6 pt-2">{children}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------- page */

function Page() {
  return (
    <PageShell>
      <ReviewBanner />

      <PageHeader
        className="mt-8"
        title="Know Your Rights"
        intro="Three things that can help you get hired. One is a right you have. Two are reasons for an employer to say yes."
      />

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { href: "#ban-the-box", title: "Ban the Box", sub: "When an employer is allowed to ask about your record" },
          { href: "#wotc", title: "Tax Credit (WOTC)", sub: "A tax break an employer gets for hiring you" },
          { href: "#federal-bonding", title: "Federal Bonding", sub: "Free coverage that removes an employer's worry" },
        ].map((c) => (
          <Card key={c.href} variant="interactive" asChild>
            <a href={c.href} className="block">
              <h2 className="t-h3">{c.title}</h2>
              <p className="mt-2 text-ink-muted">{c.sub}</p>
            </a>
          </Card>
        ))}
      </div>

      <p className="mt-6 t-plain">Employers ask three questions in their heads. This page answers all three.</p>

      <div className="mt-4 w-full overflow-x-auto border border-border">
        <table className="w-full text-left">
          <thead className="bg-secondary">
            <tr>
              <th scope="col" className="px-4 py-3 text-base">What an employer worries about</th>
              <th scope="col" className="px-4 py-3 text-base">What helps</th>
              <th scope="col" className="px-4 py-3 text-base">Who it helps</th>
            </tr>
          </thead>
          <tbody className="[&_td]:px-4 [&_td]:py-3 [&_tr:not(:last-child)]:border-b [&_tr]:border-border">
            <tr>
              <td>“I want to ask about your record”</td>
              <td>Ban the Box</td>
              <td>You. It's your right.</td>
            </tr>
            <tr>
              <td>“Why should I take a chance?”</td>
              <td>WOTC tax credit</td>
              <td>Them. Up to $9,600.</td>
            </tr>
            <tr>
              <td>“What if something goes missing?”</td>
              <td>Federal Bonding</td>
              <td>Them. Free.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <BanTheBox />
      <Wotc />
      <FederalBonding />
      <WhatToSay />
      <Sources />
    </PageShell>
  );
}

/* ------------------------------------------------------- 1. BAN THE BOX */

function BanTheBox() {
  return (
    <SectionShell
      id="ban-the-box"
      title="Ban the Box — St. Louis City Ordinance 71074"
      caption="This is a City of St. Louis law. Check the map below to see if it covers where you are applying."
    >
      <SubHeading>1.1 What it does</SubHeading>
      <LayerPair
        official={[
          "Ordinance 71074 prohibits employers in St. Louis city from asking verbally or in writing about criminal history, arrests, charges, or convictions until determining the applicant is otherwise qualified for the job. An employer can only inquire about criminal history after an interview or during the final selection process. If they do, they must meet the requirements laid out below.",
        ]}
        plain={[
          "If you apply for a job in the City of St. Louis, the employer is not allowed to ask about your record right away. Not on the application. Not out loud.",
          "They can only ask after two things have happened: they have interviewed you, and they have decided you can actually do the job. Even then, there are rules they have to follow. Those rules are below.",
        ]}
      />

      <SubHeading>1.2 Where it applies</SubHeading>
      <LayerPair
        official={[
          "Jurisdiction: There is no statewide ban-the-box law. Regulations are city-specific. The only localities within Missouri with similar ordinances to St. Louis City are Kansas City and Columbia. St. Louis County, St. Charles, Franklin County, etc. do not have ban the box initiatives.",
        ]}
        plain={[
          "This is not a Missouri law. It is a city law. That means it depends on where the job is, not where you live.",
          "In Missouri, only three places have a law like this: the City of St. Louis, Kansas City, and Columbia.",
          "St. Louis City and St. Louis County are two different places. A job in the County is not covered, even if it is only a few miles from a job that is. Same with St. Charles and Franklin County.",
          "If the job is not in a covered city, the employer can ask about your record whenever they want. That does not mean you have no options — it means this particular law does not apply. Talk to your coach or the Legal Team.",
        ]}
      />

      <CoverageChecker />

      <SubHeading>1.3 State government jobs</SubHeading>
      <div id="state-government-jobs" className="scroll-mt-32">
        <LayerPair
          official={[
            "Missouri in General - Executive Order 16-04",
            "All employers within the MO executive branch: must remove questions about criminal history from initial applications, unless it would make an applicant ineligible",
          ]}
          plain={[
            "There is a separate rule for jobs with Missouri state government, in what is called the executive branch. Those employers have to take record questions off the first application.",
            "There is one exception. If having a record would legally disqualify you from that specific job, they can still ask.",
          ]}
        />
      </div>

      <SubHeading>1.4 The rules an employer has to follow</SubHeading>
      <ol className="mt-4 space-y-8">
        <li>
          <div className="t-label text-cta">Rule 1</div>
          <LayerPair
            official={[
              "Timing: Employers may ask employees questions regarding their criminal history, arrests, charges, and/or convictions only after they have both interviewed the applicant for the position and determined whether the applicant is otherwise qualified. Inquiries into criminal history may begin only after a final selection pool is compiled.",
            ]}
            citation="Ordinance 71074, page 3 lines 6-17."
            plain={[
              "They have to wait. First they interview you. Then they decide whether you can do the job. Then they narrow it down to their final group of people they are seriously considering. Only after all of that can they ask about your record.",
            ]}
          />
        </li>
        <li>
          <div className="t-label text-cta">Rule 2</div>
          <LayerPair
            official={[
              "Scope: Seeking out publicly available information about an applicant's history is prohibited. If an employer does ask about criminal history, they must do so for all applicants in the final selection pool.",
            ]}
            citation="Ordinance 71074, page 3 lines 18-19 and 6-9."
            plain={[
              "They also are not allowed to go looking your record up on their own before then, even if it is public.",
              "And if they ask about records, they have to ask everyone in that final group. Not just you.",
            ]}
          />
        </li>
        <li>
          <div className="t-label text-cta">Rule 3</div>
          <LayerPair
            official={[
              "Requirements: Individualized assessments are required. An employer may not hire or promote based on an applicant's criminal history unless “it is reasonably related to or bears upon the duties and responsibilities” of the job position, and the employer can demonstrate their decision is based on all relevant information, including frequency, recentness, and severity of criminal history.",
            ]}
            citation="Ordinance 71074, page 3 lines 1-5."
            plain={[
              "They cannot turn you down just because you have a record. Your record has to actually connect to the work you would be doing.",
              "And they have to look at your whole situation, not just the charge. How long ago it happened. How many times. How serious it was.",
              "'Individualized assessment' means they have to look at you as a person, not run your name and stop there.",
            ]}
          />
        </li>
      </ol>

      <SubHeading>1.5 When it does not apply</SubHeading>
      <div className="mt-4 border-2 border-border p-1">
        <LayerOne
          className="border-0"
          paragraphs={[
            "Exceptions:",
            "Does not apply to job positions where federal or state law prohibits employers from employing people with certain criminal histories. Ordinance 71074, page 3 lines 20-22.",
            "Does not apply to employers with less than ten employees. Ordinance 71074, page 2 lines 20-21.",
          ]}
        />
        <LayerTwo
          className="border-0"
          paragraphs={[
            "Two situations where this law does not help you.",
            "First, some jobs are closed by other laws to people with certain records. If a different federal or state law says a person with your record cannot hold that job, this ordinance does not change that.",
            "Second, very small businesses. If the employer has fewer than ten employees, this law does not apply to them.",
            "If you are not sure whether a job falls into one of these, ask the Legal Team before you assume either way.",
          ]}
        />
      </div>

      <SubHeading>1.6 If a job offer is taken back</SubHeading>
      <LayerPair
        official={[
          "While Ordinance 71074 does not specifically mention individuals whose offer is rescinded after a background check, it may be possible for an applicant to rebut a decision by demonstrating that the potential employer did not meet the requirements to discriminate based on criminal history—namely that an applicant's criminal history is neither related to, nor bears upon the duties and responsibilities of the job position.",
          "Complaints about violations should be submitted to the Civil Rights Enforcement Agency, who will choose whether to recommend the case to the Office of the License Collector for employer compliance.",
        ]}
        plain={[
          "This happens: you get the offer, then the background check comes back, then the offer disappears.",
          "The ordinance does not say anything directly about that situation. But you may still be able to push back. The argument is that the employer did not follow the rules — that your record has nothing to do with the actual duties of that job.",
          "This is not something to do alone. Bring it to the Concordance Legal Team first.",
          "Where complaints go: the Civil Rights Enforcement Agency for the City of St. Louis. They decide whether to send it on to the Office of the License Collector.",
        ]}
      />

      <div id="if-this-happens" className="mt-6 border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h4 className="t-h3">If this happens to you</h4>
          <PrintButton targetId="if-this-happens" />
        </div>
        <ol className="mt-4 list-decimal space-y-3 pl-6 t-plain">
          <li>Write down what happened and when, while you still remember it. Names, dates, what was said.</li>
          <li>Keep everything they sent you — the offer, the emails, the letter.</li>
          <li>Bring it to your coach or the Concordance Legal Team before you contact the employer again.</li>
        </ol>
      </div>

      <TalkToAHuman />
    </SectionShell>
  );
}

/* ----------------------------------------- INTERACTIVE 1: Am I covered? */

type Place =
  | "City of St. Louis"
  | "St. Louis County"
  | "Kansas City"
  | "Columbia"
  | "St. Charles"
  | "Franklin County"
  | "Somewhere else in Missouri"
  | "A Missouri state government job"
  | "I'm not sure";

const PLACES: Place[] = [
  "City of St. Louis",
  "St. Louis County",
  "Kansas City",
  "Columbia",
  "St. Charles",
  "Franklin County",
  "Somewhere else in Missouri",
  "A Missouri state government job",
  "I'm not sure",
];

const COVERED: Place[] = ["City of St. Louis", "Kansas City", "Columbia"];
const NOT_COVERED: Place[] = [
  "St. Louis County",
  "St. Charles",
  "Franklin County",
  "Somewhere else in Missouri",
];

/**
 * Answers a geography question and nothing else. It never tells anyone whether
 * they are eligible for a job, protected in their situation, or likely to be
 * hired. Session state only — nothing is stored.
 */
function CoverageChecker() {
  const [answer, setAnswer] = useState<Place | null>(null);

  return (
    <div id="am-i-covered" className="mt-8 border border-border bg-card p-5">
      <h4 className="t-h3">Am I covered?</h4>
      <p className="mt-2 t-plain font-medium">Where is the job located?</p>

      <div className="no-print mt-4 flex flex-wrap gap-3">
        {PLACES.map((p) => (
          <Button
            key={p}
            variant={answer === p ? "solid" : "outline"}
            size="md"
            onClick={() => setAnswer(p)}
            aria-pressed={answer === p}
          >
            {p}
          </Button>
        ))}
      </div>

      {answer && (
        <div className="mt-6">
          <p className="text-sm text-ink-muted">You chose: {answer}</p>

          {COVERED.includes(answer) && (
            <div className="mt-2 border-l-4 border-primary bg-secondary p-4 t-plain">
              <p className="font-semibold">Yes — this city has a ban-the-box law.</p>
              <p className="mt-3">
                Remember the two exceptions: employers with fewer than ten employees, and jobs that other laws close to
                people with certain records.
              </p>
            </div>
          )}

          {NOT_COVERED.includes(answer) && (
            <div className="mt-2 border-l-4 border-border bg-muted p-4 t-plain">
              <p className="font-semibold">
                No — there is no ban-the-box law where this job is. Missouri has no statewide law, so it comes down to
                the city.
              </p>
              <p className="mt-3">
                This does not mean you have no options. It means this particular law does not apply here. Talk to your
                coach or the Concordance Legal Team about your situation.
              </p>
              <p className="mt-3">
                The tax credit and the bonding program on this page still work anywhere in Missouri.
              </p>
            </div>
          )}

          {answer === "A Missouri state government job" && (
            <div className="mt-2 border-l-4 border-primary bg-secondary p-4 t-plain">
              <p>
                There is a separate rule for this. Executive Order 16-04 requires Missouri executive branch employers to
                take record questions off the first application — unless a record would legally disqualify you from that
                job.
              </p>
              <p className="mt-3">
                <a href="#state-government-jobs" className="text-primary underline underline-offset-4">
                  Read 1.3 State government jobs
                </a>
              </p>
              <p className="mt-3">Talk to your coach or the Concordance Legal Team.</p>
            </div>
          )}

          {answer === "I'm not sure" && (
            <div className="mt-2 border-l-4 border-border bg-muted p-4 t-plain">
              <p>
                That is a common thing to be unsure about, and it matters here. St. Louis City and St. Louis County are
                different places with different rules. Check the employer's address on the job posting, and ask your
                coach if you cannot tell. Do not guess.
              </p>
            </div>
          )}

          <p className="mt-4 t-plain font-medium">Talk to your coach or the Concordance Legal Team.</p>

          <div className="no-print mt-4 flex flex-wrap gap-3">
            <Button variant="outline" size="sm" onClick={() => setAnswer(null)}>
              Start over
            </Button>
            <PrintButton targetId="am-i-covered" label="Print this result" />
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- 2. WOTC */

function Wotc() {
  return (
    <SectionShell id="wotc" title="Work Opportunity Tax Credit (WOTC)">
      <div className="mt-6 border-2 border-cta p-1">
        <LayerOne
          className="border-0"
          paragraphs={[
            "IMPORTANT: WOTC no longer applies to employees who begin work for an employer after December 31, 2025. The Missouri State website does not reflect this change; however, the IRS website does. As of early December, there was an ongoing bipartisan effort in Congress to extend the program for another five years, as well as to expand the scope. That said, employers are still able to claim credit based on wages paid before December 31st, 2025. Additionally, WOTC has historically been retroactively extended once renewed. For example, when it lapsed at the end of 2013, it was retroactively extended to include 2014.",
            "The information below pertains to how credit can be claimed for wages paid prior to December 31st, 2025 and may provide an indication of what an extension would look like.",
          ]}
        />
        <LayerTwo
          className="border-0"
          paragraphs={[
            "Read this part first, because the situation changed recently.",
            "This tax credit is paused. It stopped covering people who started a job after December 31, 2025. Employers can still claim it for wages they paid before that date.",
            "Congress has been working on bringing it back. It has lapsed before and come back — and when it came back, it counted for people hired during the gap. That is not a promise. It is what happened last time.",
            "Why this still matters to you: if it comes back and covers this year, the paperwork has to already be done. And the paperwork depends on something only you can do — telling the employer, at the right time. That part is below.",
          ]}
        />
      </div>
      {/* Editable status line — update the month and the wording when re-checked. */}
      <p className="mt-3 text-sm text-ink-muted">
        Status last checked: September 2026 — still paused, not yet renewed. Verify at jobs.mo.gov and irs.gov before
        relying on this.
      </p>

      <SubHeading>2.1 What it is</SubHeading>
      <LayerPair
        official={[
          "Definition: Work opportunity tax credit provides tax incentives for businesses to hire from targeted groups that face barriers to employment during an eligible employee's first year of work. Businesses can earn up to $9,600 in federal business tax credits per employee within a target group. There is no limit to the credits distributed, or to the number of qualifying hires.",
        ]}
        citation="Governed by 26 U.S.C.A. § 51. Credit has a carry forward of 20 years and a carry back of one year. 26 U.S.C.A. § 38."
        plain={[
          "WOTC is a tax break the government gives a business for hiring someone who has had a hard time getting hired. People coming home from incarceration are one of the groups it covers.",
          "Two things to be clear about.",
          "It is money for the employer, not money for you. You do not get a check.",
          "But it is a real reason for an employer to say yes. Depending on the situation it can be worth up to $9,600 to them, for one hire. And there is no cap — they can do it for as many qualifying people as they hire. Hiring you does not use up something they were saving for someone else.",
        ]}
      />

      <SubHeading>2.2 Who counts</SubHeading>
      <LayerPair
        official={[
          "Eligibility: There is state-wide eligibility to apply in Missouri for any private, for-profit business. Qualified “tax-exempt” (501(c)) organizations can participate for eligible veterans. To be eligible, a new hire must be from one of these targeted groups.",
        ]}
        list={[
          "Short-term TANF (Temporary Assistance for Needy Families) recipients",
          "Long-term TANF recipients",
          "18-39 year-old food stamp recipients",
          "Veterans receiving food stamps, disabled veterans, or unemployed veterans",
          "Vocational rehabilitation referrals",
          "18-39 year-old Empowerment Zone or Rural Renewal Country (EZ/RRC) resident",
          "16-17 year-old recipient hired as summer employees",
          "Ex-felons",
          "Supplemental security income recipients",
        ]}
        plain={[
          "The credit only applies if the person hired is in one of the groups on that list. A few of those names are government terms, so here is what they mean.",
          "TANF is cash assistance - some people call it welfare.",
          "Food stamps is SNAP or your EBT card.",
          "Vocational rehabilitation referral means you were sent to the job through a state rehabilitation program.",
          "Supplemental security income is SSI - a disability payment.",
          "Ex-felons is the term the law uses for people with a felony conviction.",
          "You may be in more than one group. That is common, and it can matter, because the amount depends on which group. The employer figures out which one to use. You do not have to.",
          "The business has to be a private, for-profit business. Nonprofits can only use this for certain veterans.",
        ]}
      />

      <SubHeading>2.3 How much it is worth</SubHeading>
      <WorthTable />
      <LayerTwo
        className="border-t"
        paragraphs={[
          "The amount depends on two things: which group the person is in, and how many hours they work.",
          "Under 120 hours, there is no credit at all. At 120 hours it starts. At 400 hours it goes up. So the employer gets more the longer you stay - which is worth knowing.",
          "For most people, including the ex-felon group, the top amount is $2,400.",
          "The bigger numbers on this chart are for specific groups, mostly veterans. The $9,600 is for a veteran who is disabled and has been out of work six months or more.",
          "Almost everyone gets the credit for the first year only. Long-term TANF is the one exception - that one can run two years.",
        ]}
      />

      <SubHeading>2.4 The part that is on you</SubHeading>
      <div className="mt-4 border-4 border-cta p-1">
        <LayerOne
          className="border-0"
          paragraphs={[
            "Relevant Information: Some employers screen for WOTC eligibility in their application. If they do not, an applicant must inform a potential employer of their status prior to being offered the job. Regardless, applicants should be prepared with relevant information for Form 8850, so it can be submitted within 28 days of their start. Relevant information includes: the date applicant gave information about being a targeted group member, the day they were hired, and the day they started the job.",
            "Timeline: The date the applicant informs their employer of eligibility must be prior to the dates the applicant was hired and started the job.",
          ]}
        />
        <LayerTwo
          className="border-0"
          paragraphs={[
            "This is the part nobody tells you, and it is the part that can cost the employer the whole credit.",
            "You have to tell them BEFORE they offer you the job.",
            "Not after. Not when you accept. Not on your first day. Before the offer.",
            "The date you tell them has to come before the date you were hired and before the date you started. If it comes after, the credit is gone, and there is no fixing it later.",
            "Some applications ask about this on their own. If yours does, answer it there. If it does not, you have to bring it up yourself.",
            "Three dates to write down and keep:",
            "the day you told them",
            "the day you were hired",
            "the day you started",
            "The employer needs those for the form, and they only have 28 days from your start date to send it in.",
          ]}
        />
      </div>

      <WotcTimeline />

      <Accordion title="For employers — the paperwork">
        <LayerPair
          official={[
            "Employers should request an account based on intended use with the Missouri WOTC Online System to track and enter applications.",
            "Eligibility Determination - both forms will be reviewed at the same time and must be received before the verification process can begin. A certification or denial for the tax credit will be issued.",
            "Eligible business will submit Form 8850, a “Pre-Screening Notice.” The form must be postmarked within 28 days of the employee's start date.",
            "At the same time, the business also submits Form 9061, “Individual Characteristics.”",
            "Claiming Credit - Credit can be claimed by filing Form 5884, “Work Opportunity Credit” alongside the business's income tax return.",
          ]}
          plain={[
            "Three forms, in order.",
            "Form 8850 - the pre-screening notice. Must be postmarked within 28 days of the employee's start date. This is the deadline that gets missed.",
            "Form 9061 - individual characteristics. Goes in at the same time as 8850. Both are reviewed together, and neither gets looked at until both arrive.",
            "Form 5884 - how the credit is actually claimed, filed with the business tax return.",
            "Employers file through the Missouri WOTC Online System.",
          ]}
        />
        <LinkList
          title="Forms and official pages"
          links={[
            { label: "Form 8850 (Pre-Screening Notice)", href: "https://www.irs.gov/pub/irs-access/f8850_accessible.pdf" },
            {
              label: "Form 9061 (Individual Characteristics)",
              href: "https://www.dol.gov/sites/dolgov/files/ETA/wotc/pdfs/ETA-FORM-9061-(ENGLISH).pdf",
            },
            { label: "Form 5884 (Work Opportunity Credit)", href: "https://www.irs.gov/pub/irs-pdf/f5884.pdf" },
            { label: "Missouri WOTC Online System", href: "https://wotc.dhewd.mo.gov/Logon.aspx" },
            { label: "Missouri WOTC overview", href: "https://jobs.mo.gov/employer/incentives/work-opportunity-tax-credit" },
            {
              label: "IRS WOTC page",
              href: "https://www.irs.gov/businesses/small-businesses-self-employed/work-opportunity-tax-credit",
            },
          ]}
        />
      </Accordion>

      <TalkToAHuman />
    </SectionShell>
  );
}

/** Every figure here comes straight from the official language in 2.3. */
const WORTH_ROWS: { group: string; over400: string; under400: string }[] = [
  {
    group: "All groups except summer youth, disabled veteran, unemployed veteran, and long-term TANF recipients",
    over400: "40% of the first $6,000, maximum $2,400 in credit",
    under400: "25% of the first $6,000 of wages, maximum $1,500 in credit",
  },
  {
    group: "Summer Youth Employees",
    over400: "40% of the first $3,000, maximum credit $1,200",
    under400: "25% of the first $3,000, maximum credit $750",
  },
  {
    group: "Disabled Veterans",
    over400: "40% of the first $12,000, maximum credit $4,800",
    under400: "25% of the first $12,000 in wages, maximum $3,000 in credit",
  },
  {
    group: "Disabled Veteran with Six Months of Unemployment",
    over400: "40% of the first $24,000 in wages, up to a maximum of $9,600",
    under400: "25% of the first $12,000, up to a maximum of $3,000 in credit",
  },
  {
    group: "Unemployed Veteran with Six Months of Unemployment",
    over400: "40% of the first $14,000 in wages, up to $5,600 in credit",
    under400: "25% of the first $14,000 in wages, maximum $3,500 in credit",
  },
  {
    group: "Long-Term TANF Recipients",
    over400:
      "40% of the first $10,000 of wages within the first year, maximum $4,000 in credit. Second year: 50% of the first $10,000, maximum credit $5,000. Maximum for the two years combined is $9,000.",
    under400: "—",
  },
];

function WorthTable() {
  return (
    <div className="mt-4">
      <div className="border border-border bg-card p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
          Official language — unchanged
        </div>
        <p className="t-legal">
          Benefits Per-Eligibility: Tax benefits are calculated according to an individual's eligibility group. All
          groups are only eligible to receive credits for the first year of their work, except Long-term TANF
          recipients, who may receive credit for the first two years.
        </p>
        <div className="mt-4 w-full overflow-x-auto border border-border">
          <table className="w-full text-left t-legal">
            <thead className="bg-secondary">
              <tr>
                <th scope="col" className="px-4 py-3">Group</th>
                <th scope="col" className="px-4 py-3">Worked 400+ hours</th>
                <th scope="col" className="px-4 py-3">Worked 120-399 hours</th>
              </tr>
            </thead>
            <tbody className="[&_td]:px-4 [&_td]:py-3 [&_tr:not(:last-child)]:border-b [&_tr]:border-border">
              {WORTH_ROWS.map((r) => (
                <tr key={r.group}>
                  <th scope="row" className="px-4 py-3 text-left font-semibold">{r.group}</th>
                  <td>{r.over400}</td>
                  <td>{r.under400}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------- INTERACTIVE 2: WOTC timeline */

function WotcTimeline() {
  const [order, setOrder] = useState<"right" | "wrong">("right");

  const steps = [
    { title: "YOU TELL THEM", note: "Before the offer. This has to come first." },
    { title: "THEY OFFER YOU THE JOB", note: "" },
    { title: "YOU GET HIRED", note: "" },
    { title: "YOUR FIRST DAY", note: "The employer has 28 days from here to mail Form 8850." },
  ];

  const shown =
    order === "right"
      ? steps
      : [
          ...steps.slice(1),
          { title: "YOU TELL THEM", note: "Told them after the offer — no credit. Nothing can fix this later." },
        ];

  return (
    <div id="wotc-timeline" className="mt-8 border border-border bg-card p-5">
      <p className="t-plain font-semibold">Order matters. If step 1 happens after step 2, the credit is gone.</p>

      <ol className="mt-5 flex flex-col gap-4 md:flex-row">
        {shown.map((s, i) => {
          const isTell = s.title === "YOU TELL THEM";
          const greyed = order === "wrong" && isTell;
          return (
            <li
              key={s.title}
              className={`flex-1 border p-4 ${
                greyed
                  ? "border-border bg-muted text-ink-muted"
                  : isTell
                    ? "border-primary bg-secondary"
                    : "border-border bg-background"
              }`}
            >
              <div className="text-sm font-medium text-ink-muted">Step {i + 1}</div>
              <div className="mt-1 text-base font-semibold">{s.title}</div>
              {s.note && <p className="mt-2 text-base">{s.note}</p>}
            </li>
          );
        })}
      </ol>

      <div className="no-print mt-5 flex flex-wrap gap-3">
        <Button variant={order === "right" ? "solid" : "outline"} size="sm" onClick={() => setOrder("right")} aria-pressed={order === "right"}>
          Right order
        </Button>
        <Button variant={order === "wrong" ? "solid" : "outline"} size="sm" onClick={() => setOrder("wrong")} aria-pressed={order === "wrong"}>
          Wrong order
        </Button>
      </div>

      <div id="my-three-dates" className="mt-8 border border-border bg-background p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h4 className="t-h3">My three dates</h4>
          <PrintButton targetId="my-three-dates" />
        </div>
        <dl className="mt-4 space-y-6 t-plain">
          {["The day I told them:", "The day I was hired:", "My first day:"].map((label) => (
            <div key={label}>
              <dt className="font-medium">{label}</dt>
              <dd className="write-line mt-2" />
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/* -------------------------------------------------- 3. FEDERAL BONDING */

function FederalBonding() {
  return (
    <SectionShell id="federal-bonding" title="The Federal Bonding Program">
      <SubHeading>3.1 What it is</SubHeading>
      <LayerPair
        official={[
          "Definition: The federal bonding program protects employers against employee dishonesty in an effort to assist ex-offenders and other at-risk people in seeking employment. Federal bonding covers employee theft, forgery, larceny, and embezzlement from $5,000-$25,000 over the first six months of employment with a $0 deductible. Continued bonding can be purchased by the employer if the worker demonstrates job honesty. There is no charge to receive the bond. The bonds can be applied to any job in any state.",
        ]}
        plain={[
          "Some employers hesitate over one specific worry: what if this person takes something.",
          "The Federal Bonding Program answers that worry. It is coverage, like insurance, that protects the employer for the first six months. It covers theft, forgery, larceny and embezzlement, somewhere between $5,000 and $25,000 depending on the bond. The employer pays nothing when they use it, and nothing to get it.",
          "It is free. It works for any job, in any state.",
          "Here is the part to be clear about, because the official wording stings: this bond is not a statement about you. It does not mean anyone thinks you will steal. It is a tool that takes an employer's excuse off the table at no cost to them. Plenty of people use it and never think about it again.",
          "After six months, if the employer wants to keep the coverage going, they can buy it themselves. By then you have a work record with them, which is the point.",
        ]}
      />

      <SubHeading>3.2 Who can get one</SubHeading>
      <LayerPair
        official={[
          "Eligibility: Eligible applicants include “justice-involved individuals,” recovering substance abusers, welfare recipients, people with poor credit, economically disadvantaged individuals who lack work history, individuals dishonorably discharged from the military, and anyone who cannot secure employment without bonding. Self-employed individuals are not eligible for bonding services. All individuals must meet the legal working age set by the State.",
        ]}
        plain={[
          "The list of who can be bonded is wide. It includes people with a record, people in recovery, people receiving assistance, people with bad credit, people with little or no work history, and people who were dishonorably discharged from the military. There is also a catch-all: anyone who cannot get hired without bonding.",
          "Two limits. You cannot bond yourself if you are self-employed - there has to be an employer. And you have to be old enough to work legally in the state.",
          "If you are reading this at Concordance, you almost certainly fit one of these categories. That said, the bonding office makes the decision, not this page.",
        ]}
      />

      <SubHeading>3.3 How to get one</SubHeading>
      <LayerPair
        official={[
          "Employer Verification: The employer must verify they offered a job or promotion to the applicant, that the “at risk” person is legally old enough to work, and that the job is legitimate.",
          "Application Process: In most cases, procuring a bond will be handled over the phone by calling the Missouri State Bonding Coordinator in Jefferson City. The phone number is: 573-753-8242. They can also be emailed at MarkS.Embry@dhewd.mo.gov.",
        ]}
        plain={[
          "The order matters: the job offer comes first, then the bond. You cannot get bonded and then go looking for work.",
          "The employer has to confirm three things - that they offered you the job or a promotion, that you are old enough to work legally, and that the job is real.",
          "Then somebody calls Missouri's State Bonding Coordinator in Jefferson City. Most of this gets handled on the phone.",
          "Either you or the employer can make that call. If you are nervous about it, ask your coach to sit with you while you call, or to make the first call with you.",
        ]}
      />

      {/* Copy and paste is disabled on kiosk machines: this has to be big enough
          to read off the screen and write down by hand, and printable. */}
      <div id="bonding-contact" className="mt-6 border-2 border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h4 className="t-h3 flex items-center gap-2">
            <Phone className="h-5 w-5 text-primary" aria-hidden /> Missouri State Bonding Coordinator
          </h4>
          <PrintButton targetId="bonding-contact" />
        </div>
        <p className="mt-5 text-2xl font-semibold md:text-4xl">Phone: 573-753-8242</p>
        <p className="mt-3 break-all text-xl font-semibold md:text-3xl">Email: MarkS.Embry@dhewd.mo.gov</p>
      </div>

      <SubHeading>3.4 Official pages</SubHeading>
      <LinkList
        title="Federal Bonding — official pages"
        links={[
          { label: "About the Federal Bonding Program", href: "https://bonds4jobs.com/about-us" },
          { label: "Frequently asked questions", href: "https://bonds4jobs.com/about-us/faqs" },
          { label: "Services for job seekers", href: "https://bonds4jobs.com/our-services/job-seekers" },
          { label: "Missouri fact sheet", href: "https://jobs.mo.gov/media/pdf/federal-bonding-fact-sheet-dwd-po-90" },
        ]}
      />

      {/* The source memo has one further line here, about tax procedure. It is
          deliberately omitted pending clarification from Concordance. */}

      <TalkToAHuman />
    </SectionShell>
  );
}

/* ------------------------------- INTERACTIVE 3: What to say to an employer */

const SCRIPTS = [
  {
    id: "script-wotc",
    tab: "Bringing up the tax credit",
    text: "Before we go further, there is something that might help you. There is a federal tax credit called WOTC for employers who hire people in certain groups, and I am in one of them. It does not cost you anything and it does not change my pay. If it is something you want to look into, I can give you the dates you would need. I wanted to mention it now, because it has to be before an offer to count.",
  },
  {
    id: "script-bonding",
    tab: "Bringing up bonding",
    text: "One more thing that might be useful. There is a program called the Federal Bonding Program. If you hire me, it covers you for the first six months at no cost to you. It is free to set up - one phone call to the state. I am happy to make that call myself and bring you what you need.",
  },
  {
    id: "script-record",
    tab: "If they ask about my record early",
    text: "I am glad to talk about my background. My understanding is that here in the City of St. Louis, that part of the conversation comes after the interview. Can we start with whether I am a good fit for the work?",
  },
] as const;

function WhatToSay() {
  const [active, setActive] = useState(0);
  const script = SCRIPTS[active];

  return (
    <section className="mt-16">
      <Heading level={2}>What to say to an employer</Heading>

      <div className="no-print mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Scripts">
        {SCRIPTS.map((s, i) => (
          <Button
            key={s.id}
            role="tab"
            aria-selected={active === i}
            variant={active === i ? "solid" : "outline"}
            size="sm"
            onClick={() => setActive(i)}
          >
            {s.tab}
          </Button>
        ))}
      </div>

      <div id={script.id} className="mt-4 border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="t-h3">{script.tab}</h3>
          <PrintButton targetId={script.id} label="Print" />
        </div>
        <p className="mt-4 t-plain">“{script.text}”</p>
        {script.id === "script-record" && (
          <p className="mt-4 t-plain">
            If the employer keeps pushing, answer honestly and tell your coach afterward. Do not turn a job interview
            into an argument about the law.
          </p>
        )}
      </div>

      <p className="mt-4 flex items-start gap-2 t-plain">
        <Info className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden />
        These are starting points, not scripts you have to follow. Practice them with your coach until they sound like
        you.
      </p>

      <TalkToAHuman />
    </section>
  );
}

/* ---------------------------------------------------------------- sources */

function Sources() {
  return (
    <Accordion title="Where this information comes from">
      <p className="mt-3 text-sm text-ink-muted">Last visited June 8, 2026.</p>

      <LinkList
        title="Ban the Box"
        links={[
          {
            label: "St. Louis City overview",
            href: "https://www.stlouis-mo.gov/government/departments/civil-rights-enforcement/ban-the-box-ordinance-71074.cfm",
          },
          {
            label: "Ordinance 71074 (full text PDF)",
            href: "https://www.stlouis-mo.gov/government/city-laws/upload/legislative/Ordinances/BOAPdf/71074%20Combined.pdf",
          },
          {
            label: "Ordinance record",
            href: "https://www.stlouis-mo.gov/government/city-laws/ordinances/ordinance.cfm?ord=71074",
          },
          { label: "Executive Order 16-04", href: "https://www.sos.mo.gov/library/reference/orders/2016/eo4" },
        ]}
      />

      <LinkList
        title="Work Opportunity Tax Credit"
        links={[
          { label: "Missouri WOTC overview", href: "https://jobs.mo.gov/employer/incentives/work-opportunity-tax-credit" },
          {
            label: "Missouri eligibility and benefits one-pager",
            href: "https://jobs.mo.gov/sites/g/files/zuston471/files/media/pdf/2022/07/dwd-5400_10-2019_wotc_1-pager.pdf",
          },
          {
            label: "IRS WOTC page",
            href: "https://www.irs.gov/businesses/small-businesses-self-employed/work-opportunity-tax-credit",
          },
          { label: "Congressional Research Service report", href: "https://www.congress.gov/crs-product/R43729" },
          { label: "Missouri WOTC Online System", href: "https://wotc.dhewd.mo.gov/Logon.aspx" },
        ]}
      />

      <LinkList
        title="Federal Bonding"
        links={[
          { label: "About the program", href: "https://bonds4jobs.com/about-us" },
          { label: "FAQs", href: "https://bonds4jobs.com/about-us/faqs" },
          { label: "Job seeker services", href: "https://bonds4jobs.com/our-services/job-seekers" },
          { label: "Missouri fact sheet", href: "https://jobs.mo.gov/media/pdf/federal-bonding-fact-sheet-dwd-po-90" },
        ]}
      />

      <div className="mt-6 space-y-2 text-base text-ink-muted">
        <p>
          Ban-the-Box State and Local Laws Chart: Overview, Practical Law Labor &amp; Employment, Westlaw (maintained as
          of June 8, 2026).
        </p>
        <p>I.R.C. § 51 (December 27, 2020). I.R.C. § 38 (December 29, 2022).</p>
      </div>
    </Accordion>
  );
}
