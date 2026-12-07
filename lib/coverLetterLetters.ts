/**
 * One complete, role-specific example cover letter per role slug.
 *
 * Every applicant, employer and achievement here is fictional and
 * illustrative. Target employers are deliberately generic ("a regional
 * credit union") so no letter makes a claim about a real company.
 * Each letter is built around a different situation from that role's daily
 * work so the /cover-letter-examples/<role> pages do not share text.
 */

export interface ExampleLetter {
  /** Who the fictional applicant is, one short line. */
  candidate: string;
  /** The role-specific situation the letter is written for. */
  scenario: string;
  /** 4 or 5 paragraphs, plain text, no greeting line and no sign-off. */
  paragraphs: string[];
  /** 3 short notes on why this particular letter works. */
  whyItWorks: string[];
}

export const EXAMPLE_LETTERS: Record<string, ExampleLetter> = {
  // ── Engineering ────────────────────────────────────────────────────────────
  "software-engineer": {
    candidate: "Mid-level: four years as a software engineer at a property management SaaS company",
    scenario: "Applying to a Software Engineer opening at a Series C insurance technology company rebuilding its quoting service",
    paragraphs: [
      "Every Monday morning last spring, the rent-roll endpoint at the property management platform where I work started timing out for our largest customers. I asked to own the fix. What began as a slow query became the most useful design problem of my four years as an engineer, and it has the same shape as the quoting rebuild your posting describes.",
      "The root cause was a calculation that ran synchronously inside the request and fanned out to three other services. I proposed moving it into a small Go service that precomputed results on a schedule and served them from a cache, falling back to a live calculation when data was stale. Two senior engineers preferred adding indexes to the monolith. We wrote up both options, load tested each against replayed production traffic, and chose the service because the indexes only bought a few months. p95 latency on that endpoint fell from 2.1 seconds to 380 milliseconds.",
      "The less visible work mattered as much. I added contract tests between the new service and its callers, wired them into CI, and wrote the runbook on-call engineers use when the cache falls behind. In eight months it has paged someone twice, and both times the runbook was enough.",
      "Day to day I write Go and TypeScript and deploy with Docker on Kubernetes. Quoting has stricter correctness requirements than rent calculations, which is part of the appeal. I want to work where getting the number right matters as much as returning it quickly.",
      "I would be glad to walk your team through that design doc and hear where your quoting service stands today.",
    ],
    whyItWorks: [
      "It opens on a production problem rather than a self-description, which is the system-design evidence software engineering reviewers screen for.",
      "It names the option the team rejected and why, so the reader sees a defended trade-off instead of a bare outcome.",
      "The fit argument comes from the employer's need for correct quotes, not from praise for the company.",
    ],
  },

  "frontend-developer": {
    candidate: "Career switcher: former print designer, now two years as a frontend developer at an e-commerce agency",
    scenario: "Applying to a Frontend Developer role at an online grocery delivery company focused on mobile web performance",
    paragraphs: [
      "Before I wrote code I laid out catalogs for a print shop, so I came to frontend work caring about what a person actually sees. Two years at an e-commerce agency taught me the other half: what the browser has to do before they see it.",
      "My most recent client was a regional outdoor gear retailer whose product listing page scored poorly on Core Web Vitals. Largest Contentful Paint on mid-range Android phones sat at 4.8 seconds. I traced most of it to a hero carousel library that shipped 140 KB of JavaScript to render one image. I replaced it with a static, responsive image and a lightweight React component that loaded the remaining slides after interaction, then split the filter panel into its own chunk. LCP dropped to 2.1 seconds and the main bundle shrank by 38 percent.",
      "The same audit turned up an accessibility problem nobody had reported. The filter drawer trapped keyboard focus, so a screen reader user could open it and never get out. I rebuilt it against the WCAG dialog pattern, tested it with VoiceOver and NVDA, and added the fix to our shared component library so every client got it.",
      "Your posting says most of your orders are placed on phones, often in store aisles with weak signal. That is exactly the user I have been optimizing for, and I would like to bring the same habits to a product where every extra second shows up at checkout.",
      "I can share the before and after performance traces from that project whenever it would be useful.",
    ],
    whyItWorks: [
      "It proves the applicant understands the browser beneath React, with bundle cost and paint timing rather than a list of frameworks.",
      "The accessibility fix shows judgment beyond the ticket, and it was pushed into a shared component library where it scales.",
      "The career switch is framed as an asset in one sentence instead of being apologized for.",
    ],
  },

  "backend-developer": {
    candidate: "Experienced: six years as a backend developer, the last three on a payments processing team",
    scenario: "Applying to a Senior Backend Developer opening at a B2B invoicing platform that is adding automatic payment collection",
    paragraphs: [
      "Duplicate charges are the bug that teaches you idempotency for good. Three years ago a network timeout between our API and a card processor caused a client retry, and 214 customers were billed twice in one afternoon. I led the fix and have owned that part of our payments path ever since.",
      "The repair had three layers. Every write endpoint now requires an idempotency key, stored in PostgreSQL behind a unique constraint so a retried request returns the original result instead of creating a second charge. The Kafka consumers that settle payments were rewritten to tolerate at-least-once delivery by checking a processed-events table before acting. Finally, a nightly reconciliation job compares our ledger against processor reports and opens a ticket on any mismatch rather than silently correcting it.",
      "Since then we have had zero duplicate charges across roughly 40 million transactions. I also added per-merchant rate limiting in Redis after one integration partner's retry loop nearly took down checkout for everyone else, and built the dashboards that tell on-call which merchant is misbehaving.",
      "Moving from invoicing into collection means your system will start moving money on a customer's behalf, and the failure modes change completely when it does. I would like to help design that path so that retries, partial failures and processor outages are handled before the first real invoice is paid.",
      "If it would help, I can talk through how we structured the reconciliation job and what I would do differently now.",
    ],
    whyItWorks: [
      "It leads with a failure and its consequences, matching what backend reviewers probe: consistency, retries and failure modes.",
      "Each technical choice is tied to a specific failure it prevents, which reads as engineering judgment rather than keyword matching.",
      "It connects to the employer's next step, moving money, and names the risk it brings without inventing facts about the company.",
    ],
  },

  "full-stack-developer": {
    candidate: "Three years of experience, first as the only developer at a food bank network, then at an early-stage startup",
    scenario: "Applying to a Full-Stack Developer role at a seed-stage company building scheduling software for independent dental clinics",
    paragraphs: [
      "For my first eighteen months as a developer there was nobody to hand anything off to. I was the only engineer at a regional food bank network, and when the volunteer coordinators asked for a way to fill weekend shifts, I built the whole thing.",
      "The app is a React frontend on a Node.js and TypeScript API backed by PostgreSQL. Volunteers sign in with emailed magic links because many of them are retirees who will not keep a password. Coordinators see open shifts by site, and a waitlist promotes the next person automatically when someone cancels. I containerized it with Docker, set up CI that runs Playwright end-to-end tests on every pull request, and deployed it to a managed cloud host on a budget of about $60 a month. No-shows fell by a third in the first season, mostly because of reminder emails I added after watching coordinators make phone calls on Friday nights.",
      "To be honest about my balance: I am stronger on the backend. I am comfortable designing schemas, writing API contracts and debugging slow queries. On the frontend I build clean, accessible forms and tables, but I lean on a designer for anything more visual.",
      "Dental front desks juggle cancellations, waitlists and reminders the same way those coordinators did, and a small team means the person who builds the booking flow also answers when it breaks. That is the kind of ownership I have had from the start.",
      "I would like to show you the scheduling app and talk about what your first version needs.",
    ],
    whyItWorks: [
      "It walks one feature from login to deployment, which is the clearest evidence of genuine end-to-end ownership.",
      "It states which half of the stack is stronger, answering the question full-stack reviewers are already asking.",
      "The parallel between volunteer shifts and dental appointments is drawn from the work itself, not asserted.",
    ],
  },

  "ios-developer": {
    candidate: "Experienced: five years building iOS apps, most recently at a consumer fitness app company",
    scenario: "Applying to an iOS Developer role at a regional bank building its first native mobile app in-house",
    paragraphs: [
      "You cannot hotfix an iOS app, which I learned the uncomfortable way two years ago when a release crashed on launch for every user still on an older OS version. A SwiftUI modifier we had adopted behaved differently there, and our test devices were all current.",
      "Because we used phased release in App Store Connect, the build had reached only about 2 percent of users when crash reports spiked. I paused the rollout, disabled the new screen behind a server-side flag so affected users could open the app again, and shipped a corrected build through expedited review the next day. Afterward I set up a TestFlight matrix that covers the oldest OS we support, and made phased release and a kill switch mandatory for every feature that touches launch.",
      "Most of my day-to-day work is less dramatic. I write Swift with SwiftUI for new screens and UIKit where we still need it, structure features around MVVM with Combine, and spend time in Instruments. Last year I tracked an 80 MB memory climb during workouts to a retain cycle in a Combine subscription and fixed it with a weak capture. I also own our VoiceOver and Dynamic Type support, which matters when your users are tired and holding a phone mid-run.",
      "A banking app raises every one of these stakes. Customers will not tolerate a crash while moving money, and accessibility is a requirement rather than a nice extra. I would like to help your team build release discipline into the app from its first version.",
    ],
    whyItWorks: [
      "It answers the specific iOS screening question: how do you ship and roll back a release you cannot hotfix.",
      "The memory leak story names the tool and the cause, which is far more convincing than claiming memory management skill.",
      "It links the applicant's habits to a banking context where crashes and accessibility carry real consequences.",
    ],
  },

  "android-developer": {
    candidate: "New grad: MS in Computer Science, with a summer internship on a public transit agency's Android app",
    scenario: "Applying to a Junior Android Developer role at a field service software company whose technicians use low-cost rugged devices",
    paragraphs: [
      "The bug report that taught me the most last summer said only this: \"Trip planner forgets my destination.\" It took me two days to reproduce, because it only happened on phones with little memory.",
      "I was interning on the Android app of a mid-size transit agency, and my project was migrating the trip planner screen from XML layouts to Jetpack Compose. The reported bug was process death. On a low-RAM phone, switching to the camera to scan a fare card killed our app in the background, and the screen state lived only in memory. I moved it into a ViewModel backed by SavedStateHandle, then tested by forcing process death with developer options on every device in the team's drawer of old phones, including two that were five years old. The fix shipped in my final week.",
      "The rest of the internship was steady Kotlin work. I added a Room cache so riders could see saved routes without signal, used Coroutines to keep database reads off the main thread, and wrote unit tests for the route ranking logic, which had none. My graduate coursework filled in the theory, including a project on dependency injection with Hilt.",
      "Your posting says technicians work in basements and rural sites on rugged, budget hardware. That is the same environment that produced my favorite bug: limited memory, unreliable connectivity, and users who cannot afford to lose their work. I want to keep building for that kind of device.",
      "I would welcome the chance to show you the Compose migration and the tests behind it.",
    ],
    whyItWorks: [
      "A new grad leads with one specific bug instead of coursework, showing lifecycle understanding that Android reviewers probe for.",
      "Testing across a drawer of old phones speaks directly to fragmentation, the defining Android problem.",
      "The closing ties low-memory, offline conditions to the employer's own users, so the fit is concrete.",
    ],
  },

  "machine-learning-engineer": {
    candidate: "Three years as an ML engineer at an online furniture marketplace, owning search ranking in production",
    scenario: "Applying to an ML Engineer role on the fraud detection team of a consumer lending startup",
    paragraphs: [
      "The model I am proudest of is not the one with the best offline metrics. It is the one that kept working after launch, because we built the monitoring before we built the model.",
      "At an online furniture marketplace I own the search ranking system end to end. Last year we replaced a gradient boosted ranker with a two-tower neural model in PyTorch. Offline NDCG improved by 9 percent, but our serving budget was 40 milliseconds at p99 and the first version took 110. I distilled it into a smaller model, precomputed item embeddings nightly, and moved scoring onto a lighter serving path. It shipped at 31 milliseconds, and a three-week A/B test showed a 4 percent lift in add-to-cart from search.",
      "Before launch I set up feature drift monitoring and per-feature null checks in the serving pipeline. Six weeks in, an upstream schema change started sending a price feature as empty for a third of listings. The model did not crash. It quietly ranked those listings worse. The null-rate alert fired within an hour, and we rolled back the feature pipeline before conversion moved. That incident is why I treat data pipelines as part of the model.",
      "Fraud detection raises every one of these concerns. Latency sits inside a loan decision, the data shifts because fraudsters adapt, and a silently degraded model approves the wrong applications. I want to work on a problem where production ownership is the whole job, not an afterthought to training.",
      "I would be glad to discuss how I would approach retraining cadence for a fraud model with your team.",
    ],
    whyItWorks: [
      "It separates ML engineering from data science by putting serving latency and monitoring ahead of model accuracy.",
      "The silent data failure shows the candidate has kept a model healthy after launch, the core screening question for this role.",
      "Every transferable point is mapped onto fraud, including adversarial drift, without claims about the employer.",
    ],
  },

  "devops-engineer": {
    candidate: "Career switcher: six years as a Linux systems administrator, the last three in a DevOps role at the same company",
    scenario: "Applying to a DevOps Engineer role at a healthcare scheduling SaaS company moving to daily deployments",
    paragraphs: [
      "When I moved from systems administration into DevOps, a production deploy at my company took two hours and a 46-step checklist on a shared wiki page. We shipped on Thursday nights and hoped. Three years later a deploy takes 12 minutes, runs on every merge to main, and nobody has opened that wiki page in a year.",
      "Getting there meant rebuilding the foundation. I moved our infrastructure into Terraform module by module, starting with the pieces that changed most often, and put every environment under GitOps so the cluster state in Kubernetes always matched the repository. CI builds and scans Docker images, and promotion to production is a pull request with an approval, not a person typing commands. Deploy frequency went from weekly to several times a day, and failed deploys now roll back automatically.",
      "Not every fix was automation. We had a cron job that restarted a leaky worker every six hours, and the obvious move was to make it smarter. Instead I spent a week with the application team finding the leak, and we deleted the cron job. Removing toil beats scripting around it. I also right-sized our node pools using Prometheus utilization data, which cut our monthly cloud bill by about $8,400.",
      "Your posting mentions a goal of daily releases while keeping audit trails your healthcare customers can review. Pull-request-based promotion gives you both: every change to production has an author, a reviewer and a timestamp. I would like to help you get there.",
    ],
    whyItWorks: [
      "It opens with a before-and-after on deployment speed, the metric DevOps roles are measured on.",
      "The deleted cron job shows the candidate reduces toil instead of automating around it, exactly what reviewers screen for.",
      "It ties GitOps to the employer's audit needs, turning a technical practice into a business answer.",
    ],
  },

  "cloud-engineer": {
    candidate: "Experienced: five years as a cloud engineer focused on AWS at a digital media company",
    scenario: "Applying to a Cloud Engineer role at a mid-size manufacturer moving its workloads out of an on-premises data center",
    paragraphs: [
      "Sixty workloads, one data center lease ending in fourteen months, and a finance team that wanted to know the monthly bill before anything moved. That was my brief two years ago, and it is close to the situation your posting describes.",
      "I started with a landing zone, not with servers. Using Terraform, I set up separate AWS accounts for production, staging and shared services, a VPC design with private subnets and a single controlled egress path, and IAM roles scoped per application instead of the broad admin access the on-premises team was used to. Only after that existed did we start moving workloads, in waves grouped by dependency.",
      "Cost was a first-class requirement. I tagged every resource by application and owner from day one, so the first monthly bill could be broken down line by line. We moved batch jobs to scheduled serverless functions and bought savings plans only after three months of real usage data. The migration finished six weeks before the lease ended, and running costs came in 18 percent under the estimate finance had approved.",
      "Disaster recovery was the part I insisted on testing for real. We ran a failover drill into a second region with the application owners watching, found two services with hard-coded endpoints, fixed them, and ran it again. Recovery time went from undefined to 40 minutes.",
      "Manufacturing systems often include older software that was never meant to leave the building. I hold the AWS Solutions Architect Professional certification and would like to bring a tested, cost-visible approach to your migration.",
    ],
    whyItWorks: [
      "It shows depth in one cloud through specific layers (accounts, networking, IAM) rather than shallow mentions of three providers.",
      "Cost appears as a requirement from the start, matching what hiring managers want from cloud engineers.",
      "The repeated failover drill shows reliability claims were tested, not just designed.",
    ],
  },

  "site-reliability-engineer": {
    candidate: "Experienced: six years in infrastructure, four as a site reliability engineer at an online travel booking company",
    scenario: "Applying to a Site Reliability Engineer role at a B2B analytics platform formalizing its SLOs and on-call rotation",
    paragraphs: [
      "At 2:14 on a Saturday morning, checkout started returning errors for every customer. An internal TLS certificate had expired on a service nobody considered critical. I was incident commander for the 47 minutes that followed, and I learned more from the postmortem than from the incident.",
      "The fix that night was simple: rotate the certificate. The postmortem asked why we had depended on a person remembering a date. We found 31 more certificates with the same exposure. I moved all of them to automated issuance, added an alert that fires 21 days before any expiry, and wrote the runbook for when renewal fails. We kept the review blameless, and the engineer who had owned that certificate ended up writing half the automation.",
      "That incident also pushed us to define real SLOs. I worked with product owners to set a 99.9 percent availability objective for checkout, measured from the load balancer rather than from inside the service, and wrote an error budget policy everyone signed. Six months later we burned the budget during a database migration, and the policy froze feature releases for nine days. It was uncomfortable, and it worked: the next quarter had the fewest pages in two years.",
      "I also track toil directly. When I joined, on-call averaged 30 pages a week. After cutting noisy alerts and automating the three most common manual fixes, it averages nine.",
      "Your team is formalizing SLOs and building a rotation people can sustain. I have done both and would be glad to compare notes on what made the policy stick.",
    ],
    whyItWorks: [
      "It evidences incident handling through a real postmortem and the systemic change it produced, the core SRE screen.",
      "The error budget story includes the moment the policy cost something, which proves it was real.",
      "Toil is measured in pages per week, a concrete number most applicants leave out.",
    ],
  },

  "cybersecurity-analyst": {
    candidate: "Early career: two years as a SOC analyst at a managed security services provider",
    scenario: "Applying to a Cybersecurity Analyst role on the in-house security team of a regional credit union",
    paragraphs: [
      "The alert looked like routine noise: a sign-in from a new country to a client's finance mailbox. Twenty minutes later I had found an inbox rule forwarding every message with \"invoice\" in the subject to an outside address. That is the kind of case I want to keep working, closer to one organization than a managed provider allows.",
      "In two years on a SOC shift team I have triaged several thousand alerts across about forty client environments. For that mailbox case I followed our incident response playbook: disabled the session, removed the forwarding rule, reset credentials, and pulled sign-in and mail logs to scope what left. Containment took 38 minutes from first alert. The client's finance team caught a fraudulent payment request the next morning because we had warned them what to look for.",
      "Afterward I wrote a SIEM detection for new external forwarding rules created within an hour of an unusual sign-in, mapped it to the relevant MITRE ATT&CK techniques, and tuned it against three months of historical logs. It now runs for all of our clients and has caught four similar compromises. I also cut false positives on our phishing detections by about 70 percent by tuning sender reputation thresholds, which gave analysts back hours per shift.",
      "Credit unions hold exactly what these attackers want, and members expect their institution to notice before they do. I would like to bring practical detection and response experience to a team that knows its own environment deeply. I hold the Security+ certification and am working toward GCIH.",
    ],
    whyItWorks: [
      "It leads with a real detection and response case, which reviewers weigh above certification lists.",
      "The candidate turned one incident into a durable detection and measured its results, showing growth beyond triage.",
      "Certifications appear once, at the end, as support rather than as the main argument.",
    ],
  },

  "data-engineer": {
    candidate: "Four years as a data engineer at a subscription meal kit company",
    scenario: "Applying to a Data Engineer role at a consumer subscription business whose finance team relies on a daily revenue model",
    paragraphs: [
      "For three months our daily revenue table was wrong by a small, shifting amount, and nobody noticed because it was never wrong by much. Finance found it during a quarterly true-up. Tracking it down changed how I build pipelines.",
      "The cause was late-arriving data. Our mobile app batched refund events when phones were offline, so some landed two or three days after the day they belonged to, and our daily Airflow job only processed yesterday's partition. I rebuilt the revenue models in dbt as incremental models with a five-day lookback, so each run reprocesses recent partitions and picks up stragglers. I also added row-count and sum-reconciliation tests against the payments source, and they now block the downstream dashboards if they fail.",
      "Fixing that exposed a second problem. Upstream teams could rename or retype a column in the app database, and our Spark ingestion jobs would load nulls without complaint. I introduced schema contracts for the twelve tables finance depends on. A breaking change now fails in the producing team's CI, before it reaches the warehouse, rather than in a finance report a month later.",
      "Along the way I reclustered our largest Snowflake tables by event date and customer, which cut warehouse spend for those models by about a quarter.",
      "Your posting emphasizes trust in the numbers the finance team reports to the board. I care far more about correct data than clever pipelines, and I would like to bring that to your revenue models.",
    ],
    whyItWorks: [
      "It centers on late data and schema evolution, the exact failure modes data engineering reviewers ask about.",
      "Each fix moves detection earlier in the chain, showing the candidate values correctness over cleverness.",
      "Warehouse cost appears briefly, signaling awareness of an increasingly common part of the job.",
    ],
  },

  // ── Data & Analytics ───────────────────────────────────────────────────────
  "data-scientist": {
    candidate: "New grad: PhD in epidemiology, plus a summer data science internship at an online education company",
    scenario: "Applying to a Data Scientist role on the experimentation team of a consumer personal finance app",
    paragraphs: [
      "The most valuable thing I did last summer was tell a product team that their winning experiment had not won.",
      "I was interning in data science at an online education company. A test of a redesigned course page showed a 6 percent lift in enrollments with a p-value well under 0.05, and the team was ready to ship. Before signing off I checked the assignment counts. Treatment had 4 percent more users than control, far more than chance would explain in a 50/50 split. The cause was a redirect that dropped some control users before they were logged. We fixed the bug and reran the test for two weeks. The lift was 0.8 percent and not significant.",
      "That habit comes from my doctoral training. My dissertation used observational health records to estimate the effect of a community screening program, which meant spending most of my time on what could go wrong: confounding, selection bias, and the gap between a correlation and a causal claim. I used propensity score matching and difference-in-differences in Python and R, and learned to report results with honest uncertainty instead of a single confident number.",
      "A personal finance app makes choices that affect people's money, so a false positive is not just a wasted sprint. I would like to help your experimentation team design tests that are powered properly, checked for sample ratio problems before anyone reads the result, and explained clearly to the product managers who have to act on them.",
      "I would be glad to walk through the internship analysis in detail.",
    ],
    whyItWorks: [
      "It opens on catching a false positive, the specific skill experimentation teams screen data scientists for.",
      "The PhD is framed through causal inference methods that transfer, rather than through its subject matter.",
      "It explains why false positives cost more in finance, which shows the candidate thinks about consequences.",
    ],
  },

  "data-analyst": {
    candidate: "Career switcher: five years managing a retail store, then eighteen months as a data analyst at a home services company",
    scenario: "Applying to a Data Analyst role at a regional chain of fitness studios",
    paragraphs: [
      "When I managed a shoe store, I spent Sunday nights in a spreadsheet trying to work out why some weeks were slow. I eventually took a SQL course to stop guessing, and eighteen months ago I moved into analytics full time.",
      "My first real project as an analyst at a home services company started with a question from our COO: \"Why are cancellations up?\" Before writing any SQL I asked what she meant. We agreed on a definition: the share of new subscribers who cancel within 90 days, grouped by the month they joined. Once that was fixed, a cohort analysis showed the overall rate had barely moved. The rise came entirely from customers whose first service visit was rescheduled at least once.",
      "I built a Tableau dashboard tracking 90-day cancellation by first-visit outcome, and operations changed the scheduling rules so first visits could not be bumped for routine jobs. Within two quarters, 90-day cancellations for new customers fell from 19 percent to 13 percent. The dashboard is still reviewed in the weekly ops meeting.",
      "Fitness memberships have the same shape: the first few weeks decide who stays. I would like to help your studio managers see which early experiences predict retention, in a form they can use on Monday morning. My retail background means I know what it is like to read a report on the shop floor with ten minutes to spare.",
      "I can bring a sample of that dashboard and the queries behind it to an interview.",
    ],
    whyItWorks: [
      "It shows the candidate turning a vague question into a defined metric before touching data, which data analyst reviewers look for.",
      "The result is a decision that changed and a number that moved, not just a dashboard that was built.",
      "The retail background is tied to the end user of the analysis, making the career switch relevant.",
    ],
  },

  // ── Product & Design ───────────────────────────────────────────────────────
  "product-manager": {
    candidate: "Experienced: five years as a product manager at a B2B HR software company",
    scenario: "Applying to a Product Manager role at an accounting platform for small businesses",
    paragraphs: [
      "Our most requested feature two years ago was a custom report builder. We did not build it, and that decision is the best evidence I can offer of how I work as a product manager.",
      "The requests came mainly from sales, attached to deals, and the roadmap pressure was real. Before committing, I ran fourteen interviews with administrators at existing customers and asked each to show me the last report they had exported and what they did with it. Eleven described one of three reports: headcount by department, turnover by quarter, and time-off liability. Most were rebuilding the same three spreadsheets every month. A full builder would have taken two quarters. Three well-designed templates with scheduled email delivery took five weeks.",
      "We shipped the templates, and I set a clear measure for whether they were enough: if more than 20 percent of active admins still exported raw data each month, we would revisit the builder. Raw exports fell by 64 percent, and customers who used scheduled reports renewed at a noticeably higher rate than those who did not. Sales was unhappy for a quarter. Then the templates started appearing in their demos.",
      "Small business owners do not want to configure their accounting software. They want the answer their accountant will ask for. I would like to bring the same discipline to your roadmap: finding the job behind the request, and being explicit about what we choose not to build and how we will know if that was a mistake.",
      "I would be glad to share the interview synthesis from that project.",
    ],
    whyItWorks: [
      "It leads with what the PM chose not to build, which is the product judgment reviewers most want to see.",
      "The decision has a stated reversal condition, showing outcomes were measured rather than assumed.",
      "It shows influence without authority by describing how sales came around.",
    ],
  },

  "ux-designer": {
    candidate: "Three years as an in-house product designer at a regional electric and gas utility",
    scenario: "Applying to a UX Designer role at a telehealth startup serving older adults",
    paragraphs: [
      "Utility customers rarely open our app because they want to. They open it because a bill looks wrong or the power is out. Designing for people who arrive stressed, and who are often over sixty, has shaped everything about how I work.",
      "Last year I led the redesign of our bill payment flow. Support data showed a steady stream of calls from customers who had enrolled in autopay and still paid manually, sometimes twice. I ran moderated usability tests with eight customers, five of them over 65, and asked them to explain the payment screen in their own words. None could tell whether autopay was on. The toggle used a color change alone, and the confirmation text sat below the fold on a typical phone.",
      "I prototyped three alternatives in Figma and tested them with a second round of participants. The winner replaced the toggle with a plain status line, \"Autopay is on. Your next payment is March 14,\" and a separate button to change it. It also met WCAG contrast at larger text sizes. After launch, payment-related support calls dropped by 22 percent over the next quarter. I added the status pattern and its accessibility notes to our design system so other teams would use it.",
      "Your patients are booking care, often while unwell, sometimes with a family member helping. I would like to bring research-led, accessible design to that flow. My portfolio includes the full case study, with both rounds of testing and the designs we rejected.",
    ],
    whyItWorks: [
      "It shows research and iteration, including rejected designs, which reviewers screen portfolios for.",
      "The quoted status line makes the design decision concrete enough to picture.",
      "The user population overlaps with the employer's, so the transferable insight is specific.",
    ],
  },

  "technical-program-manager": {
    candidate: "Career switcher: five years as a backend engineer, then three years as a technical program manager at an e-commerce company",
    scenario: "Applying to a Technical Program Manager role at a logistics software company consolidating three warehouse management systems",
    paragraphs: [
      "Nine teams, one shared database, and a data center contract that would not be renewed. When my company decided to move off its last on-premises database cluster, I was the program manager accountable for the date, and none of the nine teams reported to me.",
      "My engineering background shaped how I planned it. Instead of asking teams for status, I read each service's dependency graph and built a migration order on dependencies, not on team readiness. That surfaced the real risk early: the identity service had to move first, and its team was committed to a compliance project for the same quarter. I raised it with both engineering directors in week three, with a written comparison of two options and the date each implied.",
      "We agreed to split the identity work. A small slice that unblocked everyone else moved first, and the rest waited until after the compliance deadline. I published a RACI for every cutover, ran a single weekly risk review instead of nine status meetings, and kept one page showing each dependency in green, yellow or red. Two cutovers slipped by a week. The program finished nine days before the contract ended, with no customer-facing downtime.",
      "Consolidating three warehouse systems carries the same kind of hidden coupling: shared inventory records, scanners that expect old message formats, and teams with their own priorities. I would like to bring the same approach to your consolidation: find the dependency that will slip the date, and make the trade-off visible while there is still time to choose.",
    ],
    whyItWorks: [
      "It answers the core TPM screening question: how a cross-team dependency was surfaced and resolved before the date slipped.",
      "The engineering background is shown working in the plan, not claimed in a sentence.",
      "It admits two cutovers slipped, which makes the on-time finish more believable.",
    ],
  },

  // ── Architecture & IT ──────────────────────────────────────────────────────
  "solutions-architect": {
    candidate: "Experienced: six years in technical roles, the last three as a solutions architect at a data integration software vendor",
    scenario: "Applying to a Solutions Architect role at a cloud contact center software company selling to healthcare systems",
    paragraphs: [
      "The proof of concept that won my largest deal had nothing to do with features. A hospital network's CISO would not approve us until she understood exactly where patient data would sit at every step, and my job was to explain that to her and to her integration engineers in the same meeting.",
      "That network wanted to sync patient demographics from its EHR into our platform for scheduling analytics. I designed the integration around a pattern I could defend to both audiences: data stayed in their AWS account, our service processed it through a private connection, and nothing identifying left their environment. I built a working proof of concept in two weeks against their test environment, then wrote a twelve-page architecture document with data flow diagrams, an encryption summary and a failure-mode table.",
      "The security review took one session instead of the usual three. The engineers trusted the design because it handled their real edge cases, including duplicate patient records and their weekend maintenance windows. The CISO approved it because every question she asked had an answer on paper. The deal closed at about $1.1 million over three years, and that document became our template for healthcare customers.",
      "I also built the cost model we used in pre-sales, so customers could see infrastructure costs at their own volumes before signing.",
      "Selling contact center software to health systems means facing the same CISO in every deal. I would like to help your sales team arrive with a design that is already defensible, and stay through implementation so it gets built as promised.",
    ],
    whyItWorks: [
      "It shows the candidate defending one design to engineers and an executive together, which is what this role is screened on.",
      "Documentation is treated as a deliverable that shortened the security review, proving its value.",
      "The deal value is the candidate's own result, giving commercial weight without claims about the target company.",
    ],
  },

  "it-manager": {
    candidate: "Experienced: eight years in IT, four as IT lead at a 300-person architecture firm",
    scenario: "Applying to an IT Manager role at a multi-site engineering firm with about 450 employees",
    paragraphs: [
      "Four years ago my firm's IT budget went mostly to keeping old things alive. A file server, an on-premises email server and three VPN appliances accounted for most helpdesk tickets and nearly all of our after-hours outages. Today none of them exist, and the budget is 14 percent lower.",
      "I planned the retirement over eighteen months so that project deadlines, which architects treat as sacred, were never at risk. Email moved to a cloud suite first, after a pilot with the two partners most likely to complain. Files moved next, with a cleanup of permissions nobody had reviewed in a decade. We replaced the VPN with identity-based access tied to single sign-on and enforced MFA for every account, including the shared accounts the plotter room had used for years.",
      "Vendor management paid for much of it. I consolidated eleven software and support contracts into five, renegotiated our managed print agreement after documenting actual page volumes, and saved about $62,000 a year. I used part of that to hire a second helpdesk technician, which brought average first response from six hours to under one and let us offer a real SLA to staff.",
      "I also ran our first full disaster recovery test, restoring a project file share to a cloud environment in under four hours with a partner watching the clock.",
      "An engineering firm across several offices brings more endpoints, more licensing, and more people who need large files fast. I would like to bring the same budget discipline and calm planning to your team.",
    ],
    whyItWorks: [
      "It leads with budget and outage numbers, which drive IT manager hiring more than technical depth.",
      "Vendor negotiation and helpdesk SLAs show the operational side of the job, not just the migration.",
      "Pacing the work around project deadlines shows the candidate understands the business IT serves.",
    ],
  },

  // ── Business & Operations ──────────────────────────────────────────────────
  "business-analyst": {
    candidate: "New grad: BS in Management Information Systems, with a two-semester co-op at a county permitting office",
    scenario: "Applying to an entry-level Business Analyst role at a regional insurance carrier modernizing claims intake",
    paragraphs: [
      "During my co-op, the clerks and the building inspectors at our county permitting office each described the same process in a completely different way. Both were right. Getting them to agree on one version was my first real lesson in business analysis.",
      "The office wanted to replace paper permit applications with an online form. I interviewed six clerks and four inspectors and found that clerks thought an application was complete when every field was filled in, while inspectors considered it complete only when the site plan showed setbacks. That mismatch explained why about a third of applications were sent back after intake. I used SQL against the permit database to confirm it: 31 percent of applications from the previous year had been returned at least once, most for missing site plan details.",
      "I mapped the current and proposed processes in swimlane diagrams and brought clerks and inspectors into one workshop to walk the proposed flow together. We agreed on a definition of complete that both groups signed, and I wrote it into the business requirements document as validation rules for the new form. I then helped run user acceptance testing with twelve applicants from local contractors. In the first two months after launch, the return rate fell to 12 percent.",
      "Claims intake has the same tension between the people who receive information and the people who later rely on it. I would like to start my career doing that translation work for your modernization effort.",
    ],
    whyItWorks: [
      "It shows the candidate eliciting requirements from two groups who disagreed, the core BA screening question.",
      "SQL is used to test a hypothesis, which places the candidate among more technical BAs.",
      "Co-op work is described with the same rigor as full-time experience, appropriate for a new grad.",
    ],
  },

  "project-manager": {
    candidate: "Five years as a project manager at a digital marketing agency, PMP certified",
    scenario: "Applying to a Project Manager role on the customer implementation team of a B2B software company",
    paragraphs: [
      "Eight weeks before a client's website relaunch, our risk register had four red items and the budget was 70 percent spent with 55 percent of the work done. The launch date was tied to a trade show the client had already paid for, so moving it was not an option.",
      "I stopped asking the team for percentages and rebuilt the remaining plan from actual task estimates. That made the problem specific: the product configurator, at the client's request, had grown from four options to eleven, and none of the change requests had gone through formal approval. I took this to the client's marketing director with two options. Launch with the original four configurator options and add the rest in a second phase, or keep everything and move the date. I gave her a revised Gantt chart and the budget impact for each.",
      "She chose the phased approach. I documented it as a formal change, reallocated two developers from QA support to the configurator, and moved status reporting from weekly to twice weekly so nothing could surprise either side again. The site launched three days before the show, at 4 percent over the original budget, and phase two shipped five weeks later. The client renewed their retainer for another year.",
      "Software implementations slip for the same reason that project did: scope grows quietly through reasonable requests. I would like to bring the same change management discipline to your implementation team, along with the habit of giving customers real options instead of bad news.",
    ],
    whyItWorks: [
      "It shows how a slipping project was recovered, specifically what was cut and renegotiated, which reviewers probe for.",
      "The root cause is unmanaged change requests, demonstrating change control rather than simply naming it.",
      "Budget variance is stated honestly, which reads as more credible than a perfect outcome.",
    ],
  },

  "operations-manager": {
    candidate: "Experienced: seven years in warehouse operations, three as shift operations manager at a consumer goods distribution center",
    scenario: "Applying to an Operations Manager role at a mail-order pharmacy fulfillment center",
    paragraphs: [
      "A fix that only holds while the manager is watching is not really a fix. The pick error reduction I led two years ago is the one I point to because the numbers are still where we left them.",
      "When I took over second shift at our distribution center, pick errors ran at 0.9 percent of order lines, which meant hundreds of wrong items a week and a steady cost in returns and reshipments. Rather than retrain everyone, I spent two weeks on the floor with a clipboard. Most errors came from three things: similar-looking products in neighboring slots, a scanner prompt that let pickers confirm by quantity instead of scanning the item, and new hires getting the hardest zones on day one.",
      "We re-slotted 140 lookalike SKUs, worked with IT to require a scan on every pick, and rewrote the onboarding SOP so new pickers started in single-SKU zones for their first two weeks. I set up a daily error dashboard by zone and reviewed it with leads at every shift start. Within three months errors fell to 0.3 percent. Two years later they are at 0.25, and the onboarding SOP has been adopted by the day shift as well.",
      "The same project cut overtime spending on reshipments by about $90,000 a year, which helped justify a second quality control station.",
      "In pharmacy fulfillment, a wrong item is a patient safety issue, not a return. I would like to bring floor-level root cause work and Lean discipline to your operation.",
    ],
    whyItWorks: [
      "It addresses the specific screening question: did the improvement still hold months later.",
      "Root causes come from time on the floor, showing the candidate diagnoses before prescribing.",
      "It recognizes that errors carry higher stakes in pharmacy, connecting the work to the employer's context.",
    ],
  },

  "supply-chain-analyst": {
    candidate: "Early career: two years as a supply chain analyst at a home appliance manufacturer",
    scenario: "Applying to a Supply Chain Analyst role at a mid-size outdoor furniture company with seasonal demand",
    paragraphs: [
      "Last March, a port delay held up three containers of compressors we needed for our best-selling refrigerator line. I had built our safety stock model six months earlier, and that week showed me where it was right and where it was not.",
      "The model set safety stock by SKU using demand variability and supplier lead time variability, both pulled from SAP. For most components it held: we had about four weeks of cover and production never stopped on those lines. The weak spot was a single-source part with a lead time I had assumed was stable because it had been for two years. That assumption cost us nine days of lost production on one line.",
      "I did two things afterward. I added a lead time risk factor for single-source and ocean-freight parts, which raised safety stock on 38 SKUs and lowered it on more than 200 low-risk ones, so total inventory value went down slightly. I also built a weekly lead time tracker in Excel from purchase order data and presented it in our S&OP meeting, so procurement could see supplier drift before it became a shortage.",
      "Our forecast accuracy improved over the year too. Mean absolute percentage error at the SKU level fell from 34 percent to 24 percent after I separated promotional demand from baseline.",
      "Outdoor furniture concentrates most of its demand into a few months, so getting inventory wrong costs either the season or a warehouse full of patio chairs. I would like to bring a forecasting and safety stock approach that has been tested against a real disruption.",
    ],
    whyItWorks: [
      "It shows how the candidate handled a genuine supply disruption, which reviewers specifically screen for.",
      "The letter admits a modeling assumption that failed and explains the correction, which builds credibility.",
      "It frames the inventory and service level trade-off directly in the employer's seasonal context.",
    ],
  },

  "management-consultant": {
    candidate: "New MBA grad: former mechanical engineer, with a summer associate internship at an operations consulting firm",
    scenario: "Applying to a full-time Associate role at a boutique operations consulting firm serving healthcare and industrial clients",
    paragraphs: [
      "My summer case started with a hospital system's CFO asking why supply costs per surgical case had risen 11 percent in two years when volumes were flat. We had six weeks to answer, and I owned the hypothesis that turned out to matter.",
      "Our team built a hypothesis tree with three branches: price increases from suppliers, a shift in case mix toward complex procedures, and variation in what individual surgeons used. I took the third. I interviewed eight perioperative nurses and four surgeons, then built a model in Excel comparing supply cost per case by surgeon for the five highest-volume procedures. For knee replacements alone, cost per case varied by 2.4 times across surgeons, driven mostly by implant choice rather than outcomes.",
      "Pricing and case mix explained about a third of the increase. Variation explained most of the rest. I drafted the section of the final deck that recommended surgeon-level cost benchmarking with a clinical review panel, and benchmarked the approach against two peer systems that had published similar programs. The CFO took it to the medical executive committee, which approved a pilot for orthopedics.",
      "Six years as a mechanical engineer taught me to structure a problem before solving it, and to be comfortable with a spreadsheet at midnight. The MBA taught me to put the answer on the first slide.",
      "Your firm's focus on operations in healthcare and industrial clients matches both halves of my background. I would like to join as an associate and keep doing this kind of work.",
    ],
    whyItWorks: [
      "It shows hypothesis-driven structure on a real case, which is what consulting reviewers screen for.",
      "The candidate owns one branch and quantifies it, giving a clear sense of individual contribution on a team engagement.",
      "The engineering background is reduced to two sentences tied directly to consulting skills.",
    ],
  },

  // ── Finance ────────────────────────────────────────────────────────────────
  "financial-analyst": {
    candidate: "Three years as a financial analyst at a regional chain of auto service centers",
    scenario: "Applying to a Financial Analyst role at a regional restaurant group evaluating new locations",
    paragraphs: [
      "Labor costs at four of our 22 service centers ran over budget for six straight months, and the monthly variance report kept describing the gap without explaining it. When I took over that report, I made explaining it my first priority.",
      "I broke labor variance into rate, hours and mix, then went one level further and matched scheduled hours to repair orders by hour of day. The four locations had the same thing in common: they used an old scheduling template that staffed technicians evenly across the day, while their repair orders peaked heavily before 11 a.m. Technicians were idle in the afternoon and on overtime in the morning. Operations rolled out a peak-weighted template, and labor as a share of revenue at those sites fell from 41 percent to 36 percent within a quarter.",
      "I also own the model we use to evaluate new locations. It projects revenue from local vehicle counts and comparable site ramp curves, builds a five-year P&L and cash flow, and calculates a DCF valuation with scenarios for slower ramp and higher rent. Last year it flagged that a proposed site only cleared our return threshold under the optimistic case, and leadership passed on it.",
      "Restaurant groups share the core problems: labor scheduled against uneven demand, and new locations that need a disciplined go or no-go decision. I would like to bring both the variance analysis and the site model to your team. I passed Level II of the CFA exam in August.",
    ],
    whyItWorks: [
      "It goes beyond reporting a variance to explaining what drove it, which is where financial analysts differentiate.",
      "The site model is described by its structure and by a decision it changed, showing model quality and influence.",
      "Both examples map onto a restaurant group's main financial questions without claims about the employer.",
    ],
  },

  "investment-banker": {
    candidate: "Second-year analyst in the healthcare group of a middle-market investment bank",
    scenario: "Applying to a lateral Analyst position at a sector-focused middle-market bank advising healthcare services companies",
    paragraphs: [
      "The deal that taught me the most this year was a sell-side process for a dental laboratory business with about $28 million in EBITDA. I was the only analyst on it from engagement letter to signing.",
      "I built the operating model from the company's monthly financials and lab-level data, which meant normalizing three years of owner add-backs that management and our diligence provider initially disagreed on. I drafted most of the CIM, including the market section on dental lab consolidation, and ran the comparable companies and precedent transactions analysis we used to frame valuation for the sellers. To anticipate how sponsors would bid, I built an LBO showing the leverage and entry multiple a buyer would need to reach typical return thresholds.",
      "That LBO turned out to matter. Two first-round bids came in below the range our comps implied, and both bidders cited integration costs. Using the model, we showed the sellers that a buyer could pay more and still hit its target returns if a planned lab consolidation was treated as synergy rather than risk. The MD used that framing in second-round calls, and the deal signed at a multiple about one turn above the first-round midpoint.",
      "I managed the data room through more than 400 diligence requests and kept a tracker the deal team relied on every day.",
      "I would like to stay in healthcare services, where sector depth matters in every pitch, and your bank's focus offers far more deal flow in that space than a generalist group.",
    ],
    whyItWorks: [
      "It shows real deal exposure, with clearly defined analyst responsibilities across the process.",
      "The LBO is linked to an outcome, proving the technical work influenced the deal rather than just supporting it.",
      "The lateral move is justified by sector focus, a reason banking reviewers find credible.",
    ],
  },

  "accounting-manager": {
    candidate: "Experienced: eight years in accounting, including three as a senior accountant and two as assistant controller, CPA",
    scenario: "Applying to an Accounting Manager role at a growing SaaS company preparing for its first financial statement audit",
    paragraphs: [
      "Our auditors found a material weakness in revenue cutoff the year I became assistant controller. Fixing it, and shortening our close at the same time, is the work I would bring to your first audit.",
      "The weakness came from multi-year contracts that were invoiced annually but recognized monthly, with recognition tracked in a spreadsheet maintained by one person. When she was on leave at year end, three contracts were recognized in the wrong period. I moved recognition into our ERP's revenue module, documented the process, and designed two controls: a monthly reconciliation of deferred revenue to the contract register, and a secondary review of every contract over $50,000 before booking. The next audit closed the finding with no new exceptions.",
      "During the same year I led the work to shorten month-end close from eleven business days to six. Most of the gain came from moving reconciliations for cash, prepaid expenses and accruals into the first two days, standardizing journal entry support so reviews did not stall on questions, and building a close checklist with owners and due dates that the whole team could see. I manage three accountants, covering accounts payable, accounts receivable and the general ledger, and I review all of their reconciliations.",
      "A first audit at a SaaS company almost always comes down to revenue recognition and documented controls, often before the company is ready for SOX. I would like to help your team build the controls and close discipline that make that audit uneventful.",
    ],
    whyItWorks: [
      "It addresses a material control weakness directly, which reviewers specifically ask accounting managers about.",
      "Close cycle ownership is shown through specific changes, not just a before-and-after number.",
      "It connects the candidate's revenue recognition experience to the most likely problem area in a first SaaS audit.",
    ],
  },

  "fp-and-a-analyst": {
    candidate: "Four years in finance, two as an FP&A analyst at a home health services company",
    scenario: "Applying to a Senior FP&A Analyst role at a multi-site veterinary clinic group",
    paragraphs: [
      "A forecast is only useful if someone decides something differently because of it. Last spring our VP of Operations decided to delay 14 nurse hires by one quarter, and my headcount model is why.",
      "Our regional directors were each asking for new staff based on their own sense of demand. I replaced the old top-down headcount plan with a driver-based model in Excel that linked hires to patient referrals by region, average visits per patient, and visits each nurse could handle per week, with separate ramp assumptions for new hires. Running it showed that two regions were adequately staffed for the next quarter if referrals followed their seasonal pattern, while a third was understaffed and nobody had asked for help there.",
      "I presented it to the VP and the three regional directors together, with each assumption visible and adjustable in the meeting. They challenged the visits-per-nurse figure, we updated it live, and the conclusion held. Hiring shifted toward the understaffed region and the other two waited. That quarter, labor costs came in 3 percent under budget and missed-visit rates did not rise.",
      "I also built our monthly variance analysis and the KPI dashboard used in board reporting. Over the past year our full-year revenue forecast has stayed within 2 percent of actuals.",
      "Veterinary clinics face a similar puzzle: appointment demand varies by location and season, and veterinarians take time to ramp. I would like to work as a business partner to your clinic leaders, building models they trust enough to use.",
    ],
    whyItWorks: [
      "It opens with an operational decision that changed because of the analysis, the key FP&A screening point.",
      "The live adjustment in the meeting shows business partnering rather than reporting from a distance.",
      "Forecast accuracy is stated plainly as supporting evidence, not as the headline.",
    ],
  },

  // ── Sales & Marketing ──────────────────────────────────────────────────────
  "marketing-manager": {
    candidate: "Experienced: six years in B2B marketing, the last two managing mid-market campaigns at an expense management software company",
    scenario: "Applying to a Marketing Manager role owning the mid-market segment at a payroll software company",
    paragraphs: [
      "Our webinar program used to report success in registrations. When I took it over, I asked a different question: how much closed revenue had a webinar touched? Nobody knew, and that answer changed what we ran next.",
      "I worked with our sales operations lead to fix attribution in the CRM. Every webinar attendee was linked to their account, and opportunities created within 90 days were tagged with a campaign influence. The first quarter of clean data was humbling. Our biggest webinars were broad industry topics that drew large audiences of people who would never buy. The small, product-specific sessions for finance managers drew a fifth as many attendees but influenced most of the pipeline that actually closed.",
      "I cut the broad sessions, ran a monthly series on specific workflows like corporate card reconciliation, and moved half the webinar budget into follow-up sequences built with sales. Over the next two quarters, webinar-influenced pipeline grew 46 percent on the same spend, and the win rate on those opportunities ran higher than the mid-market average. I now present that pipeline number alongside sales in our monthly revenue review.",
      "Payroll buyers in the mid-market are usually finance or HR leaders comparing options under a deadline, much like the buyers I market to today. I would like to own your segment the same way: by connecting every campaign to pipeline that closes, and being willing to cut what looks good but does not.",
    ],
    whyItWorks: [
      "It tackles attribution head on, the issue marketing manager reviewers screen for most.",
      "Cutting the popular webinars shows the candidate optimizes for revenue over vanity metrics.",
      "Presenting pipeline alongside sales signals ownership of a revenue number.",
    ],
  },

  "digital-marketing-specialist": {
    candidate: "Early career: two years as a paid search and social specialist at an e-commerce agency",
    scenario: "Applying to a Digital Marketing Specialist role at an online home goods retailer managing paid acquisition in-house",
    paragraphs: [
      "I manage about $40,000 a month in Google Ads spend for a furniture retail client, against a target cost per acquisition of $85. When I took over the account a year ago, it was running at $132.",
      "The first fix was in the search terms report. Broad match keywords were spending heavily on queries like \"furniture repair near me\" and \"free couch,\" so I built out a negative keyword list of more than 600 terms and restructured campaigns by product category, so bids reflected each category's margin. That alone brought cost per acquisition to about $104.",
      "The rest came from the landing pages. Paid traffic was being sent to category pages with forty products and no clear next step. I worked with the client's designer on dedicated landing pages for the top five categories and ran A/B tests on headline, hero image and whether shipping cost appeared above the fold. The version that showed delivery time and price in the first screen lifted conversion rate by 27 percent. Cost per acquisition now averages $81.",
      "I set up and audited the Google Analytics conversion tracking myself, after finding that the old setup counted newsletter signups as purchases, which had made the account look healthier than it was. I also run paid social retargeting and manage email flows in HubSpot for two smaller clients.",
      "I would like to bring that same attention to channel economics to your in-house team, where I can stay with one brand long enough to see each test through.",
    ],
    whyItWorks: [
      "It leads with real budget managed against a target CAC, exactly what reviewers want to see.",
      "Gains are broken into search, landing page and tracking fixes, showing channel depth.",
      "Catching broken conversion tracking shows the candidate checks whether the numbers are true.",
    ],
  },

  "sales-manager": {
    candidate: "Experienced: seven years in sales, three as a first-line manager of a mid-market team at an HR software company",
    scenario: "Applying to a Sales Manager role leading a mid-market team at a fleet telematics company",
    paragraphs: [
      "My team finished last fiscal year at 112 percent of our $7.2 million number, and my quarterly forecast came within 4 percent of actual in each of the four quarters. Neither of those would have happened if I had given up on one rep in March.",
      "He was in his second year, well liked by customers, and at 41 percent of his quota at the end of the first quarter. Instead of putting him on a plan, I sat in on six of his calls. The pattern was clear: he ran great demos for people who could not sign anything. We worked through MEDDIC qualification on every open deal, focusing on economic buyer and decision process, and he started asking in the first call who else would need to approve. He disqualified about a third of his pipeline, which felt bad for a month and then freed his time for real opportunities. He finished the year at 104 percent.",
      "That same discipline is what makes my forecast reliable. I review every deal over $40,000 weekly against the same criteria, and a deal does not enter commit unless the economic buyer has been on a call. My reps know what I will ask, so their Salesforce notes answer it before I do.",
      "I also rebuilt our territory plan around industry instead of geography last year, which lifted win rate in the two verticals we prioritized.",
      "Telematics is sold to fleet operators who think in cost per vehicle and have little patience for long cycles. I would like to bring coaching, honest forecasting and a qualified pipeline to your mid-market team.",
    ],
    whyItWorks: [
      "It opens with team attainment and forecast accuracy, the two numbers sales manager reviewers check first.",
      "The rep turnaround shows coaching through observed calls and a specific method, not just encouragement.",
      "The forecast discipline is explained in concrete rules that a hiring manager could test.",
    ],
  },

  "account-executive": {
    candidate: "Early career: one year as an SDR, then two years as a mid-market account executive at a field service software company",
    scenario: "Applying to a Mid-Market Account Executive role at a construction project management software vendor",
    paragraphs: [
      "Last year I closed $708,000 against a $600,000 quota, 118 percent attainment, and 45 percent of that pipeline came from accounts I prospected myself. The deal I learned the most from almost did not happen.",
      "It started as an outbound sequence to the operations director at a commercial HVAC contractor with about 200 technicians. Discovery went well, but she kept mentioning that billing delays were the real problem, which was not what she was evaluating us for. I asked if I could speak with their controller. That call revealed they were losing roughly 18 days of cash flow per job waiting for technician paperwork. I reframed the proposal around invoicing speed instead of dispatch, brought in our solutions engineer to show mobile sign-off, and the controller became the champion who took it to the CFO.",
      "The contract closed at $96,000 ACV, our largest new mid-market deal that quarter, in a 74-day cycle. It renewed this year with an upsell to their second branch, and I ran that negotiation as well.",
      "Coming from an SDR role, I still block outbound prospecting time every morning, because I do not want my number to depend on whatever marketing sends me. I keep every opportunity in Salesforce updated against MEDDIC so my manager never has to guess where a deal stands.",
      "Construction firms share many of my current buyers' problems: crews in the field, paperwork lagging behind work, and cash tied up in both. I would like to carry a number for your team.",
    ],
    whyItWorks: [
      "It states attainment with quota size and self-sourced share in the first sentence, as AE reviewers expect.",
      "The deal story shows discovery finding a different buyer and a bigger problem, which is real sales skill.",
      "The renewal and upsell show the candidate stays with accounts after the close.",
    ],
  },

  "growth-hacker": {
    candidate: "Four years in growth roles, most recently leading activation experiments at a habit tracking app",
    scenario: "Applying to a Growth Marketer role at a subscription meal planning app with strong signups but weak activation",
    paragraphs: [
      "We ran 62 growth experiments last year. Fourteen won, and only three of those still mattered six months later. Learning to tell the difference is the most useful thing I can bring to your team.",
      "Most of our early wins were spikes: a discount banner, a push notification timed to New Year, a redesigned paywall that converted well until users who signed up through it churned faster. The experiments that compounded all targeted activation. Our data showed that users who logged a habit on three separate days in their first week were about four times as likely to still be active at day 60. So we redefined activation around that, and made every onboarding test answer one question: does this get more people to day three?",
      "The biggest winner was replacing a seven-screen onboarding survey with one question and an immediate first check-in. Week one activation rose from 22 to 31 percent, and because those users stayed, the effect showed up in 90-day retention and LTV rather than fading. We built a referral loop on top of it, offering a shared streak with a friend, which now accounts for about a fifth of new signups at a CAC close to zero.",
      "Meal planning has a similar shape: the habit forms only if the first week's plan actually gets cooked. I would like to bring a disciplined experiment program to your activation funnel, with a clear definition of what success means and the patience to measure whether it lasts.",
      "I would be glad to share our experiment log, including the failures.",
    ],
    whyItWorks: [
      "It separates compounding wins from one-off spikes, which is exactly what growth reviewers probe.",
      "Experiment velocity is quantified honestly, with the win rate included.",
      "The activation definition shows the candidate chose a metric linked to retention, not a vanity number.",
    ],
  },

  "brand-manager": {
    candidate: "Five years in consumer packaged goods marketing, most recently as associate brand manager for a snack brand",
    scenario: "Applying to a Brand Manager role at a regional craft beverage company relaunching its sparkling water line",
    paragraphs: [
      "Brand work is easy to defend with awareness scores and hard to defend with sales. The repositioning I led last year is the one I am proudest of because it did both.",
      "Our rice cracker line was losing shelf space. Consumer research told us why: shoppers saw it as diet food, while our most loyal buyers were parents packing school lunches who had never been our target. I rewrote the positioning around \"the snack kids trade for,\" commissioned eight focus groups to test it against two alternatives, and briefed our agency on a refreshed pack design and a back-to-school campaign aimed at parents.",
      "I managed the agency through three rounds of creative, held them to the brand guidelines we had just rewritten, and kept the campaign within its $1.4 million budget. Our brand health tracker showed consideration among parents rising from 18 to 27 percent over two quarters. More importantly, I tracked sales velocity per store at the retailers that took the new packs. It rose 16 percent, and two regional grocery chains restored the shelf space they had cut.",
      "I learned to bring a sales number into every brand conversation, because that is what keeps the next campaign funded.",
      "A craft sparkling water line faces a crowded shelf and a buyer who decides in seconds. I would like to help you find out who your most loyal drinkers really are, and build positioning around them that shows up in velocity, not only in recall.",
    ],
    whyItWorks: [
      "It connects brand work to a commercial result, velocity and shelf space, rather than awareness alone.",
      "It shows the full brand manager scope: research, positioning, agency management and budget.",
      "The consumer insight is specific and surprising, which shows real research rather than assumed personas.",
    ],
  },

  // ── People & HR ────────────────────────────────────────────────────────────
  "hr-manager": {
    candidate: "Experienced: eight years in HR, four as HR manager supporting about 400 employees at a food processing plant",
    scenario: "Applying to an HR Manager role at a 600-employee manufacturing plant",
    paragraphs: [
      "The hardest case I have handled involved a complaint against our highest-producing shift supervisor, from three employees who were afraid of losing their jobs for raising it. Every choice in that investigation was a balance between protecting them and treating him fairly.",
      "I moved the three employees to another supervisor's line within a day, at their request and with no loss of hours, so they could keep working while we investigated. I interviewed eleven people over two weeks, documented each interview the same day, and kept the plant manager informed without sharing details he did not need. The findings supported two of the three allegations. With legal counsel, we issued a final written warning, required coaching, and removed his authority over scheduling. Six months later all three employees were still with us, and our engagement survey showed trust in reporting at that plant up 12 points.",
      "That case shaped two policies. I rewrote our anti-retaliation policy in plain language and trained every supervisor on it. I also audited job classifications under the FLSA after realizing that some lead roles were exempt despite spending most of their time on the line. We reclassified 23 positions, paid back overtime, and closed a risk before anyone filed a claim.",
      "I manage HRIS data in Workday, run our annual compensation benchmarking for hourly roles, and redesigned new hire onboarding, which reduced first-90-day turnover from 31 to 19 percent.",
      "A plant your size brings the same tensions on a larger scale, and I would like to bring the same care and judgment to them.",
    ],
    whyItWorks: [
      "It describes a difficult employee relations case handled end to end, which is the key HR manager screening question.",
      "The letter shows the balance between employee advocacy and organizational risk, rather than picking one side.",
      "The FLSA audit shows the candidate prevents compliance issues proactively.",
    ],
  },

  recruiter: {
    candidate: "Career switcher: five years as a high school teacher, then two years as an agency recruiter for engineering roles",
    scenario: "Applying to an in-house Recruiter role at a regional civil engineering services firm",
    paragraphs: [
      "The hiring manager rejected the first nineteen candidates I sent him for a senior structural engineer role. On the twentieth, I stopped sending resumes and asked for an hour of his time instead.",
      "I had been recruiting for engineering firms for about a year, after five years of teaching high school physics. The calibration meeting showed what was wrong: the job description asked for ten years of bridge experience, but what he actually needed was someone who could stamp drawings in our state and mentor two junior engineers. Bridge experience was a nice extra. We rewrote the requirements together, and I rebuilt my Boolean search on LinkedIn Recruiter around state licensure and mentoring history.",
      "The next five candidates I sent produced three interviews and an accepted offer. That role went from 74 days open to filled within three weeks of the reset. I now hold an intake meeting for every new req and repeat it after the first five submittals, and across my desk average time-to-fill has fallen from 61 to 43 days, with offer acceptance at 88 percent.",
      "I run full-cycle searches in Greenhouse, from sourcing and phone screens to interview coordination and offer negotiation. Teaching gave me two habits that help: explaining the same thing clearly to people with very different backgrounds, and following up on every candidate, including the ones who do not get the job.",
      "Your firm is hiring licensed engineers in a tight market, and I would like to bring the same hiring manager partnership to your openings from day one.",
    ],
    whyItWorks: [
      "It addresses the classic recruiter screening scenario of a hiring manager rejecting the pipeline.",
      "Time-to-fill and offer acceptance are both reported, covering throughput and quality.",
      "The teaching background is linked to specific recruiting habits rather than mentioned in passing.",
    ],
  },

  "talent-acquisition-specialist": {
    candidate: "Experienced: five years in talent acquisition, three focused on technical hiring at a semiconductor equipment company",
    scenario: "Applying to a Talent Acquisition Specialist role at a battery manufacturing startup that must hire process engineers ahead of a new plant",
    paragraphs: [
      "The best hire I helped make last year happened four months before the req existed. I had already spoken with her twice by the time the job was approved.",
      "Our company planned a new cleanroom line and knew it would need about twenty process engineers with thin film experience, a profile that few people in the country hold. Instead of waiting for approvals, I built a talent map in a spreadsheet: every company and research lab in the region doing thin film deposition, the teams within them, and roughly 300 named engineers. I reached out to about a third of them with no pitch except a short conversation about the work, and kept notes in our ATS so the relationship was not lost if I left.",
      "When the reqs opened, I had 46 engineers who had already said they would talk. We filled 17 of the 20 roles within four months, and average time-to-hire for that group was 38 days against more than 90 for comparable roles the year before. I also set up a capstone partnership with two university engineering programs, which produced five new graduate hires and a pipeline of interns for the following summer.",
      "I tracked diversity at every stage and expanded outreach to two professional societies for women and underrepresented engineers, which brought the share of women on the final slate from 14 to 29 percent.",
      "A battery startup building its first plant faces the same timing problem at a larger scale. I would like to help you build the pipeline before the plant needs it.",
    ],
    whyItWorks: [
      "It shows a pipeline built before the req opened, the strategic sourcing skill this role is screened for.",
      "Talent mapping is described in enough detail to be credible, including how many people were contacted.",
      "University recruiting and diversity sourcing are each backed by a result, not just listed as activities.",
    ],
  },

  // ── Healthcare ─────────────────────────────────────────────────────────────
  "healthcare-administrator": {
    candidate: "Experienced: six years in healthcare operations, three as practice administrator for a multi-specialty outpatient clinic",
    scenario: "Applying to an Administrator role at an outpatient surgery center",
    paragraphs: [
      "Our clinic was losing about $40,000 a month to denied claims, most of them for prior authorization problems that were caught only after the visit. The fix had to come from the front desk and the clinical team together, and it took both to make it work.",
      "I reviewed six months of denials in our Epic reports and found that 70 percent were for imaging and procedures ordered at a visit, where authorization was requested only after the patient had left. I worked with our medical director and two lead nurses to build a work queue in Epic that flagged authorization-required orders at the point of ordering, and created a short checklist for medical assistants so authorizations could start before checkout. The physicians agreed to it because I showed them their own denial data first, and because it added less than a minute to each visit.",
      "Within two quarters, authorization-related denials fell by 58 percent, and the time from service to payment dropped by eleven days. None of it compromised HIPAA requirements: the new queue used existing role-based access, and I reviewed it with our privacy officer before launch.",
      "I also led our last accreditation survey preparation, including updated policies for infection control and medication storage, and the survey closed with no findings that required a corrective plan. Day to day I manage staff scheduling for 38 employees and a $4.2 million operating budget.",
      "Surgery centers face the same revenue cycle pressures with even higher stakes per case. I would like to bring operational improvement that clinicians support to your center.",
    ],
    whyItWorks: [
      "It shows an operational improvement made inside regulatory constraints, with privacy review included.",
      "It explains how clinicians were brought on board, which reviewers in healthcare administration look for specifically.",
      "Revenue cycle ownership and budget size are both stated, the main factors in this role's scope.",
    ],
  },

  "clinical-data-analyst": {
    candidate: "Career switcher: six years as an ICU nurse, then two years as a clinical data analyst at a community hospital",
    scenario: "Applying to a Clinical Data Analyst role in the quality department of a regional hospital network",
    paragraphs: [
      "Our sepsis bundle compliance report said we were giving antibiotics within an hour of recognition 61 percent of the time. As a former ICU nurse, I knew that number was wrong before I could prove it.",
      "When I moved from bedside nursing into analytics, the first report I inherited was that sepsis measure. The SQL pulled antibiotic administration time from the medication administration record in Epic. But in our emergency department, nurses often gave the first dose from a stock supply during a rapid response and documented it later in a flowsheet, which the query never read. I knew this because I used to do it.",
      "I rewrote the query to pull from both sources, took the earliest valid documented time, and validated the result by manually reviewing 120 charts against the new logic. Agreement was 96 percent, and the remaining cases were documentation gaps rather than query errors. The corrected compliance rate was 78 percent. The quality committee shifted its improvement work from the ED, where the original number had pointed, to the inpatient floors, where the real delays were.",
      "I work in SQL and R, build regulatory reports for the quality team, and use SAS for the state reporting files that still require it. Everything I touch stays within our HIPAA access policies, and I document every data validation decision so an auditor can follow it.",
      "Your quality department reports measures across several hospitals with different documentation habits. I would like to bring clinical knowledge to that data, so the numbers lead your improvement teams to the right place.",
    ],
    whyItWorks: [
      "It shows the candidate understands clinical data quality problems and does not assume EHR data is clean.",
      "Chart review validation demonstrates rigor that regulatory and quality reporting depend on.",
      "Nursing experience becomes the reason the error was found, which makes the career switch the core strength.",
    ],
  },

  // ── Legal ──────────────────────────────────────────────────────────────────
  paralegal: {
    candidate: "Four years as a litigation paralegal at a commercial litigation firm",
    scenario: "Applying to a Litigation Paralegal role at a mid-size employment defense firm",
    paragraphs: [
      "Two days before a court-ordered production deadline, I found that 212 documents marked for production in a breach of contract case still contained privileged emails with the client's in-house counsel. They were caught because I re-ran the privilege search terms against the final production set, a step I now take on every matter.",
      "That case involved about 38,000 documents. I worked with the associate to write the review protocol, set up coding fields in our review platform, and trained two contract reviewers on the issues and privilege calls. During quality control, I noticed that an attachment family had been split, so the parent email had been coded privileged but the attachments had not. I pulled every split family, sent them back for re-review, updated the privilege log, and the production went out on time with nothing that needed clawing back.",
      "Most of my week looks different: e-filing in state and federal courts, tracking deadlines in our case management system, preparing deposition binders and exhibit lists, and checking citations in briefs on Westlaw. Before a recent summary judgment filing I found two cases that had been negatively treated on appeal, and the attorney replaced them before the brief went out.",
      "Employment defense has its own pace: agency charges, short response windows, and personnel files full of sensitive information. I would like to bring my discovery and deadline discipline to your team and learn the employment side of litigation in depth.",
    ],
    whyItWorks: [
      "It shows accuracy under a filing deadline with a specific catch, exactly what paralegal reviewers screen for.",
      "It is clearly a litigation letter, using discovery and privilege details that match the practice area.",
      "The candidate is honest about learning employment law while showing transferable litigation skills.",
    ],
  },

  "compliance-analyst": {
    candidate: "Three years in financial crimes compliance, first as a KYC analyst and then as an AML analyst at a community bank",
    scenario: "Applying to a Compliance Analyst role at a payments fintech preparing for a regulatory exam",
    paragraphs: [
      "When I joined our bank's AML team, the transaction monitoring queue held about 2,400 unreviewed alerts, some more than 60 days old. An exam was nine months away. Clearing that backlog, and making sure it did not come back, is the remediation I would point to first.",
      "I started with a gap analysis comparing our written AML policy against what analysts actually did. The policy required alerts to be dispositioned within 30 days, but nothing in our process measured age, and three of our monitoring scenarios generated almost all the volume while rarely producing a suspicious activity report. I documented the gaps, proposed threshold changes for those scenarios with supporting data, and the BSA officer took them to our risk committee for approval.",
      "With the new thresholds and a temporary review team I helped train, we cleared the backlog in four months. I then built a weekly compliance monitoring report showing alert age, volume by scenario and quality review results, so management would see the next backlog forming. At the exam, the examiners reviewed our remediation file and had no findings related to transaction monitoring.",
      "Before AML, I spent a year on KYC onboarding, including enhanced due diligence for business accounts with complex ownership. That gave me a practical sense of where onboarding gaps turn into monitoring problems later.",
      "A payments company moves money faster than a community bank, so controls have to work without slowing the product. I would like to help your team turn regulatory requirements into controls the business will follow.",
    ],
    whyItWorks: [
      "It names the regulatory frameworks involved and a remediation carried to completion, which is the core screening question.",
      "The gap analysis compares written policy against practice, showing the candidate understands how controls fail in reality.",
      "It anticipates the difference between bank and fintech compliance, showing awareness of the target environment.",
    ],
  },
};
