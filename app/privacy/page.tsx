/**
 * app/privacy/page.tsx
 *
 * Privacy Policy. Metadata lives in ./layout.tsx.
 *
 * Layout: a compact hero, then the policy beside a sticky table of contents
 * (a collapsible list above the text on small screens). The text is set in a
 * ~70ch measure for long reading. Presentation only: the wording in SECTIONS
 * is the policy and must not be edited here for layout reasons.
 */

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { PAD, INNER, PageHero, pad2 } from "@/components/page/Layout";
import { Reveal } from "@/components/page/Reveal";
import TocNav from "@/components/page/TocNav";

/** Parses **bold** markers into <strong>. */
function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={j} className="font-semibold text-slate-100">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  );
}

/** "Label: text" at the start of a paragraph; the label is set in a stronger weight. */
const LABEL = /^([A-Z][^:.\n]{1,70}): ([\s\S]+)$/;

/**
 * Renders a section's text: blank lines separate paragraphs, "- " lines
 * become a list, other multi-line blocks keep their line breaks, and a short
 * leading "Label:" is emphasised. The words themselves are untouched.
 */
function renderContent(text: string) {
  return text.split("\n\n").map((block, b) => {
    const lines = block.split("\n");
    if (lines.every((l) => l.startsWith("- "))) {
      return (
        <ul key={b} className="space-y-2 pl-1">
          {lines.map((l, i) => (
            <li key={i} className="flex gap-3">
              <span aria-hidden="true" className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-accent" />
              <span>{inline(l.slice(2))}</span>
            </li>
          ))}
        </ul>
      );
    }
    if (lines.length > 1) {
      return (
        <p key={b} className="space-y-1.5">
          {lines.map((l, i) => (
            <span key={i} className="block">
              {inline(l)}
            </span>
          ))}
        </p>
      );
    }
    const m = block.match(LABEL);
    if (m && m[1].split(" ").length <= 8 && (m[1].match(/\*\*/g)?.length ?? 0) % 2 === 0) {
      return (
        <p key={b}>
          <span className="font-semibold text-slate-100">{inline(m[1])}:</span> {inline(m[2])}
        </p>
      );
    }
    return <p key={b}>{inline(block)}</p>;
  });
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const SECTIONS = [
  {
    title: "Introduction and scope",
    content: `This Privacy Policy (**Policy**) describes how Preciprocal (**we**, **us**, or **our**) collects, uses, discloses, and protects personal information about you (**User**, **you**, or **your**) when you access or use the Preciprocal platform, including all associated websites, applications, and services (collectively, the **Service**).

By accessing or using the Service, you acknowledge that you have read and understood this Policy. If you do not agree with this Policy, please do not use the Service.

This Policy applies to all users of the Service globally. Where applicable, we describe additional rights available to users in specific jurisdictions, including the European Economic Area (EEA), United Kingdom, and California.

This Policy is incorporated into and forms part of our Terms of Service.`,
  },
  {
    title: "Information we collect",
    content: `We collect the following categories of personal information:

Account Information: When you register, we collect your name, email address, and password (stored in hashed form). If you sign in with Google or Facebook instead, we receive your name, email address and profile identifier from that provider rather than a password, and we do not receive your password for that account. After you accept cookies, our website may also show Google's "Sign in with Google" prompt. Google only shares your account details with us if you choose to sign in through it. If you subscribe to a paid plan, our payment processor (Stripe) collects your billing information. We never see or store your full payment card number.

Phone Number: Before a Free account can use its monthly allowance, we ask for a mobile phone number and send a one-time code to it by text message through an SMS delivery provider. We use the number to confirm the account belongs to a real person and so that each number can verify only one account. Paid accounts are not asked. We do not use it for marketing texts and we do not show it to anyone else.

User-Submitted Content: To provide our tools, we collect and process content you voluntarily submit. This includes resume files you upload (PDF and Word, from which we extract the text), job descriptions you paste or import, cover letter and outreach drafts, the text of your LinkedIn profile where you provide it, study plans, interview journal entries describing interviews you have sat, and the applications you track, including employer, role, stage and your own notes.

Application Profile and Work Authorization: To fill application forms for you, we keep the details you choose to save in your profile: contact details, location, links, education, work history, skills, desired pay and start date, your work authorization status, whether you will need visa sponsorship, and your visa or immigration status. You may also choose to save answers to the voluntary equal-opportunity questions employers ask, such as gender, pronouns, race or ethnicity, veteran status and disability status. All of these are optional. We use them only to fill forms you open, so you can check them before you submit, and to show you jobs that suit your work authorization. We do not use your equal-opportunity answers for scoring, ranking or anything else, and we never send them to an employer except in a form you submit yourself.

Voice and Transcripts: Mock interviews are spoken. During a session your voice is processed live by our voice AI provider to run the interview and turn it into a transcript, which we then score to write your feedback. We keep the transcript and the feedback; we do not store audio recordings of your sessions ourselves. We do not use your voice to identify you and we do not build a voiceprint. If you do not want your voice processed, do not start a mock interview. To have a session's transcript and feedback deleted, email support@preciprocal.com.

On-Camera Feedback: If you switch on on-camera feedback for a mock interview, a face-landmark model runs entirely in your browser to work out things like how often you faced the camera and where you were looking. Video frames never leave your device and are not recorded or uploaded. Only a few summary numbers for the session, such as the share of time you faced the camera, are saved with your interview feedback. We do not use this to identify you and we do not create a face template. You can use mock interviews with the camera off.

Calendar Connections: If you connect Google Calendar or Microsoft Outlook, you authorize us to add your scheduled interviews to your calendar and to keep those events up to date. For Google we ask only for permission to see, create, change and delete events on calendars you own, plus your email address to show which account is connected; we read back only the events we created, which carry our own private marker. For Microsoft we ask for permission to read and write your calendar events, plus your basic profile and email address; again we act only on the events we created. The events contain the interview's role, company, time and a link to your job tracker. We store the access tokens encrypted. You can disconnect at any time in Settings, which revokes our access with the provider and deletes the tokens; events already on your calendar stay there.

Usage and Analytics Data: We automatically collect information about how you interact with the Service, including pages and features accessed, session duration, clickstream data, device type and operating system, browser type and version, and IP address.

Session Recordings and Interaction Analytics: If you consent to analytics cookies, we use **Microsoft Clarity** to record how you interact with our pages. This includes mouse movement, scrolling, clicks, and reconstructed session replays showing your navigation through the Service, together with heatmaps and detection of rage clicks and dead clicks. These recordings are used to diagnose usability problems. Microsoft processes this data as described in the Microsoft Privacy Statement. **If you decline analytics cookies, Microsoft Clarity is not loaded and no session recording takes place.**

Page and Section Analytics: We use **Sectira** to measure which pages and which sections of each page are viewed, where visitors arrive from, and which visits lead to a sign-up. Sectira runs for every visitor, including those who decline analytics cookies, because according to Sectira it sets no cookies by default, stores nothing in your browser, and counts visitors anonymously. It does not record video or session replays. Sectira processes this data to provide our reports and, according to Sectira, does not sell it or use it for advertising. Its script is served from t.preciprocal.com, a subdomain we point to Sectira.

Recruiter and Hiring Contact Information: The contact finder returns business contact details for recruiters and hiring managers, such as a name, employer, job title and work email address. That information concerns people who are not our users. We obtain it from commercial business-contact sources, we hold it as business rather than personal-life information, and we make it available to you strictly so you can make a job-related approach. You may not use it for bulk messaging, marketing unrelated to your own application, resale, or any purpose the recipient would not reasonably expect. If you are such a contact and want your details removed, email support@preciprocal.com and we will remove them.

Browser Extension Data: Our browser extension runs only on LinkedIn job pages, supported job boards and employer application pages, and on our own sites. It does not run on any other site and does not track your general browsing.

- On a LinkedIn job you open, it reads the posting's title, company, location and description and sends them to us to show how your resume matches, the employer's E-Verify status and H-1B history, and what the posting says about sponsorship. On LinkedIn's job list, it sends the employer names shown on screen to look up the same records.
- When you choose Auto Apply or Autofill, it fills the form from your saved profile. When you save a job, or an application page confirms you submitted, it adds the job to your tracker.
- To keep the extension working, it reports technical events to us: a random install identifier created when you install it, the extension version, the site it was used on, which feature ran and whether it succeeded, and counts such as how many fields were filled. These reports never contain text you typed or the contents of the page.

Group Packs and Credit Transfers: If you buy a group pack, anyone who joins through your invite link and signs in receives their own credits, and you can see the name of each person who joined and when. If you send credits to someone, we look up the account for the email address you enter, show you that account's name so you can confirm it, and record the transfer for both of you.

Devices and Sign-Ins: We keep a record of the browsers and devices signed in to your account, with the device type and an approximate location (city and country) worked out from the IP address, so you can review them and sign any of them out in Settings.

Success Refund Submissions: If you claim a Success Refund, we collect the materials you submit in support of that claim: a copy of your offer letter, the address of your public post about the Service, and a written testimonial. Your offer letter is used only to verify the claim. It may contain employment and compensation details, and it is never published.

Communications: If you contact us for support or other inquiries, we collect the contents of your messages and your contact information.

Cookies and Tracking Technologies: We use cookies and similar technologies as described in Section 11 of this Policy.

Website Usage Measurement: We record how our website itself is used, including pages opened, sections viewed, scroll depth, clicks, and where your visit came from. This is first-party, stays on our own servers, and is described in full in Section 6.

We do not ask for government identification numbers, financial account details beyond what is required for payment processing, health or medical information, or biometric data. Some information you may choose to give us is sensitive under privacy laws: your immigration or visa status, and, if you save them, your equal-opportunity answers about race or ethnicity, disability, veteran status or gender. We collect these only when you enter them, use them only as described above, and you can change or delete them in your profile at any time. An offer letter you send us for a Success Refund claim may also state your compensation; we do not ask you to redact it, but you may do so provided the employer, role and date remain legible.`,
  },
  {
    title: "Legal bases for processing (GDPR)",
    content: `If you are located in the EEA, United Kingdom, or Switzerland, we process your personal data under the following legal bases:

Performance of a Contract (Article 6(1)(b) GDPR): Processing necessary to provide the Service you have requested, including operating your account, processing payments, and delivering AI-powered tools.

Legitimate Interests (Article 6(1)(f) GDPR): Processing necessary for our legitimate business interests, including improving and securing the Service, preventing fraud, analyzing usage patterns, communicating with you about your account, and sending occasional product update emails, which you can switch off at any time, provided such interests are not overridden by your rights.

Consent (Article 6(1)(a) GDPR): Where we rely on your consent, such as for the use of non-essential cookies. You may withdraw consent at any time without affecting the lawfulness of prior processing.

Explicit Consent for Special Categories (Article 9(2)(a) GDPR): Equal-opportunity answers about race or ethnicity, disability or similar matters are processed only because you choose to save them, which is your explicit consent. You may withdraw it by deleting those answers from your profile.

Legal Obligation (Article 6(1)(c) GDPR): Processing necessary to comply with applicable laws and regulations.

Where we have no applicable legal basis for processing, we will not process your personal data for that purpose.`,
  },
  {
    title: "How we use your information",
    content: `We use the information we collect for the following purposes:

Service Delivery: To operate and provide the Service, including processing your uploaded content through our AI tools, storing your history and outputs, and enabling you to access your account.

Account Management: To create and manage your account, verify your identity, process payments, and communicate with you about your subscription.

Product Improvement: To analyze usage patterns, identify bugs and performance issues, develop new features, and improve the overall quality and reliability of the Service. Usage analytics are aggregated and anonymized where possible.

Security and Fraud Prevention: To detect, investigate, and prevent fraudulent transactions, unauthorized access, and other illegal or harmful activities.

Refund Claims: To assess refund requests. For a first-payment or unused-credits refund this means reviewing the usage recorded on your account for the billing period in question. To apply the limits on how often these refunds are available, we also compare the payment card's fingerprint, a token our payment processor (Stripe) provides that identifies a card without revealing its number, and an identifier derived from your browser and device. For a Success Refund this means verifying the offer letter, public post and testimonial you submit.

Student Trial: To confirm you are a student and that the free trial is used once per person, we verify your student email address with a one-time code and record an identifier derived from your browser and device. We keep the record of the verification so that the trial cannot be claimed again.

Marketing With Your Permission: To publish approved testimonials and success stories, strictly within the permissions you select when you submit them.

Automated Scoring: To produce the scores, rankings and feedback the Service exists to provide, including resume scores against a job description, estimates of how your application compares with a wider applicant pool, and scoring of a mock interview across several dimensions. These are automated and are generated to inform you, not to make a decision about you. We do not use them to decide anything that affects your legal rights, we do not share them with employers, and no employer sees your account. You can ask us to review or explain any score by emailing support@preciprocal.com.

Aggregated Job Insights: When you track applications, we combine their outcomes (for example, whether and how quickly a company replied) with those of other Preciprocal users to show reply rates for employers. These figures are counts across many people. We only show a company's figures once at least ten different users have applied there, we never show what happened to any one person's application, and we never share your individual applications with employers or anyone else.

Employer Records: To show an employer's E-Verify status and H-1B history next to a job, we match the employer's name against records published by US Citizenship and Immigration Services. These records describe employers, not you, and matching them uses only the employer's name.

Forwarded Emails: If you forward emails about your job applications to your Preciprocal address, we read them only to update your job tracker. We keep the subject line and what we found in it, not the email itself. You can change your address at any time, which stops us accepting mail sent to the old one.

Legal Compliance: To comply with applicable laws, regulations, legal processes, and governmental requests.

Communications: To send you the service emails your account depends on, such as sign-up confirmation and email verification, onboarding guidance, password resets, security alerts, payment receipts and renewal reminders, allowance notifications, and correspondence about a refund you have requested, and to send occasional product update emails about new features, which you can switch off at any time. Section 5 sets out in full what we send and what you can opt out of.

AI MODEL TRAINING RESTRICTION: Your resume, cover letters, interview recordings, and other personal content submitted to the Service will NOT be used to train, fine-tune, or improve any AI models without your explicit, affirmative opt-in consent. This restriction applies regardless of whether you are a free or paid user.`,
  },
  {
    title: "Emails and other communications",
    content: `Email is how we reach you about your account, so it is worth being explicit about what we send. Everything we send falls into one of two categories.

**Service Emails.** These exist because you hold an account, and they carry information you need in order to use and pay for the Service. They include:

- A welcome message and an email address verification link when you sign up
- Onboarding guidance explaining how to get started and what your plan includes
- Password resets, sign-in notifications, and security alerts
- Payment receipts, renewal reminders, failed payment notices, and confirmation of plan upgrades, downgrades, cancellations, and one-time pack purchases
- Notifications about your monthly allowance, including when you are approaching or have reached a limit and when the allowance resets
- Correspondence about a refund you have requested, including a Success Refund claim and the testimonial permissions attached to it
- Replies to support requests and other messages you send us
- Notices we are required to give you, such as a material change to this Policy or to our Terms of Service, a security incident, or the closure of your account

Service emails are not marketing, and you cannot unsubscribe from them while your account is open, because without them you would not know that a payment had failed, that an allowance had run out, or that your account had been accessed. If you no longer wish to receive them, you can close your account at any time by emailing support@preciprocal.com.

**Product Update Emails.** Every account receives occasional emails about new features by default. You can switch them off at any time in Settings > Notifications > Product updates, with the link in each of these emails, with your email app's unsubscribe button, or by emailing support@preciprocal.com. Unsubscribing from all optional emails in Settings also switches them off. Switching them off takes effect promptly and does not affect your access to the Service or the service emails described above.

**Free Tool Alerts.** You can ask for an email from three free tools without an account: a reminder from the OPT unemployment calculator, alerts about new jobs at an employer from the employer lookup, and a copy of your report from the ATS checker. We store your email address with only what that alert needs: two dates for the reminder, or the employer's name for job alerts. The report is built from the check result we already hold (see above) and sent once. We may also send these addresses occasional job-search tips. Every one of these emails has a one-click unsubscribe link, which stops all of them and removes the address from our list.

**The address we use.** We send to the email address on your account, including an address provided by a sign-in provider if you registered with one. Keeping that address current is your responsibility; if it stops working we may be unable to reach you about billing or security.

**Delivery and measurement.** A third-party email delivery provider sends these messages on our instructions under a data processing agreement. It processes your email address and the contents of the message only in order to deliver it. We receive delivery information such as whether a message was delivered, opened, or clicked. We use that information to confirm important messages are reaching you and to measure how our marketing performs, not to build a profile of you for sale or disclosure.

**What we will never send.** We will never email you asking for your password or your payment card details. If you receive a message of that kind that appears to come from us, do not reply to it and report it to support@preciprocal.com.

We do not sell your email address, and we do not send you email on behalf of other companies.`,
  },
  {
    title: "Our own website measurement",
    content: `Separately from the third-party analytics in Section 11, we measure how our own website is used, on our own servers, without sending anything to another company. This section explains exactly what that involves, because it is the part of this Policy most likely to matter to someone who declined cookies.

**What we record.** Which pages you open and in what order; how long you spend on each; which sections of a page scroll into view and for how long; how far down a page you scroll; and which links and buttons you click, including the link's own visible text. We record the type of device, the browser and operating system, your screen and window size, your language, and the country and approximate region you are connecting from. We record how you arrived: the site that linked to you, the search engine or social network it was, and any campaign tags on the link.

**What we never record.** We do not record anything you type. There is no session replay, no keystroke capture, no mouse-movement recording, no form contents, and no reading of your clipboard. We do not scan the other tabs or sites you have open, and we place no tracking on any site but our own.

**Your IP address is not stored.** It is read from the connection in order to work out your country and to produce the anonymous identifier described next, and is then discarded. No column in our analytics records holds an IP address.

**How this works if you decline cookies.** Measurement still happens, but with no identifier that can follow you. Instead of a cookie, our server derives a one-way fingerprint from your IP address and browser, combined with a secret value that **changes every day**. The same person visiting on two different days produces two unrelated identifiers that we cannot connect. This lets us count visits honestly without building any lasting record of a person, and it is the basis on which we consider this measurement to be legitimate without consent. Nothing is written to or read from your device.

**How this works if you accept cookies.** We additionally store a random identifier in your browser, which does let us recognise a returning visitor and join up visits made on different days. That is the only practical difference, and it is the part that requires your consent. Withdrawing consent through the **Cookie preferences** link in the footer deletes that identifier immediately.

**Global Privacy Control.** If your browser sends a Global Privacy Control signal we will not store the persistent identifier, even if you previously accepted cookies.

**If you create an account.** When you follow a link from this website to our app and go on to register, we connect the browsing that led you there with the account you create, so we can tell which pages and which explanations actually help people decide. From that point the record stops being anonymous to us: it is linked to you as an identified user, and the parts of this Policy covering your account data apply to it, including your right to ask for a copy or for deletion.

We do this on the basis of our legitimate interest in understanding which of our pages are useful, and you may object to it at any time by emailing support@preciprocal.com, which does not affect your account or your use of the Service. If you never create an account, no such link is ever made and the record stays anonymous as described above.

**Where it goes.** Into our own database, used by our internal business reporting. It is not sold, not shared with advertising networks, and not sent to any analytics company.

**Creator referral links.** If you arrive on our website through a creator's link (an address ending in ?ref= and the creator's name), we store that creator's name and the time you arrived in your browser's local storage for 60 days, and record one visit for that creator without any personal details. When you follow a link into the app, the creator's name goes with it, so that if you create an account the creator is credited. If you later pay for a subscription, the creator earns a share of that payment; they see only totals and never your name, email or what you do in the app. This storage exists only to credit the creator whose link you followed, so it is not covered by the cookie banner. You can clear it by clearing your browser's site data for preciprocal.com.

**The free ATS resume checker.** When you use the free checker on our website without an account, your resume file is sent to our AI model provider to be scored and is not stored. The result you are shown (your scores and the feedback on your resume) is saved for 30 days so that you see it again when you come back, and so that each visitor gets one free check. To recognise a returning visit we set a cookie holding a random identifier, and we store a one-way hash of your IP address and of your browser's user agent, made with a fixed secret value. The hash cannot be turned back into your IP address. If you return without the cookie, a match on the hash shows only your scores, not the feedback, because an IP address can be shared by many people on the same network. Results older than 30 days are deleted. This cookie and this record exist only to provide the checker you asked to use, so they are not covered by the cookie banner. To have your saved result deleted sooner, email support@preciprocal.com.

**If you would rather not be measured at all**, email support@preciprocal.com and we will tell you how to exclude yourself.`,
  },
  {
    title: "Disclosure of your information",
    content: `We do not sell, rent, or trade your personal information to third parties for their marketing purposes. We disclose your information only in the following circumstances:

Service Providers: We share information with trusted third-party service providers who assist us in operating the Service, subject to confidentiality obligations. These include:

- **Stripe** (payment processing)
- Hosting and cloud infrastructure providers (serving the Service and storing data, including server logs that contain IP addresses)
- An email delivery provider (sending the service and marketing emails described in Section 5)
- An SMS delivery provider (sending the one-time code that verifies your phone number)
- A business-contact data provider (finding recruiter and hiring contacts when you use the contact finder; we send it the employer's name or web domain, not your details)
- **Google** and **Microsoft**, only if you connect Google Calendar or Outlook (to create and update your interview events)
- **Third-party AI model providers** (large language model APIs, operated by established US-based providers, which process the content you submit in order to generate your results). Under the commercial API terms that govern our use of these services, the content we send is **not used to train their models**. They may keep it for a limited period under those terms, for example to monitor for abuse. We treat the specific identity of these providers as commercially confidential, but will disclose it to you on request in connection with a data subject access request.
- **Google Analytics 4** (aggregate usage analytics, loaded only after you consent)
- **Microsoft Clarity** (session replay and interaction analytics, loaded only after you consent)
- **Sectira** (page and section-level web analytics, cookieless, runs for every visitor as described in Section 2)

Google Analytics, Microsoft Clarity and Sectira are the only third-party analytics providers we use. Google Analytics and Microsoft Clarity are gated behind your cookie consent choice as described in Section 11; Sectira, which sets no cookies, is not. We also operate our own first-party measurement, which sends nothing to any third party and is described in Section 6.

Google User Data: Our use and transfer to any other app of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements. We use Google Calendar access only to create and update the interview events described in Section 2, we do not use it for advertising, we do not sell it, and no person at Preciprocal reads your calendar data except where you ask us to for support, where it is needed for security, or where the law requires it.

Employers: We do not share your profile, resume, scores or application data with employers. An employer receives only what you submit to it yourself.

Public Publication of Testimonials: If you claim a Success Refund, we may publish the testimonial you provide on our website and in our marketing. What appears is governed by the permissions you choose when you submit it, each of which is independent: you may allow your words to be quoted without your name, allow or withhold your role and employer, and allow or withhold a link to your public post. If you withhold your name, we also suppress the link to your public post, because that post would identify you and publishing it would undo the anonymity you asked for. Your offer letter is never published. You may withdraw permission at any time by contacting support@preciprocal.com.

Legal Requirements: We may disclose your information if required to do so by law, regulation, legal process, or governmental request, including to comply with a court order, subpoena, or similar legal obligation.

Protection of Rights: We may disclose information where we believe disclosure is necessary to protect the rights, property, or safety of Preciprocal, our users, or the public, including to prevent fraud or other illegal activity.

Business Transfers: In the event of a merger, acquisition, reorganization, bankruptcy, or sale of all or substantially all of our assets, your information may be transferred to the acquiring entity. We will notify you via email and/or prominent notice on the Service prior to your information becoming subject to a different privacy policy.

With Your Consent: We may share your information with third parties when you have given us explicit consent to do so.

We use established providers whose published data processing terms commit them to protect personal data and to process it only in order to provide their service to us. Where a provider offers a data processing agreement, we accept it and it governs their handling of your information.`,
  },
  {
    title: "Data retention",
    content: `We retain your personal information for as long as necessary to provide the Service and fulfill the purposes described in this Policy, unless a longer retention period is required or permitted by law.

Account Data and Your Content: Kept while your account is open. If you ask us to delete your account, we delete your account information and the content you submitted, except figures already combined with other users' that cannot be linked back to you, and anything we must keep for the reasons below.

Application Profile: Kept while your account is open so forms can be filled, and deleted with your account. You can delete any saved answer, including your equal-opportunity answers, at any time.

Calendar Connections: Access tokens are deleted when you disconnect the calendar or delete your account.

Payment Records: Kept for as long as tax and accounting law requires.

Interview Transcripts: Kept while your account is open so you can revisit a session, and deleted on request or with your account.

Recruiter and Hiring Contact Information: Removed on request from the contact concerned.

Success Refund Materials: Offer letters are used only to verify the claim and are deleted on request. A published testimonial stays published until you withdraw permission, after which we remove it from the places we control.

Usage Analytics: Website measurement records (Section 6) are kept only as long as they are useful for our reporting. Records tied only to a daily anonymous identifier cannot be linked to a person beyond the day they were collected.

Legal Hold: Notwithstanding the above, we may retain certain information for longer periods where necessary to comply with legal obligations, resolve disputes, or enforce our agreements.

You may request deletion of your data at any time as described in Section 10 of this Policy. Please note that deletion requests are subject to our legal retention obligations.`,
  },
  {
    title: "International data transfers",
    content: `Preciprocal is based in the United States. If you access the Service from outside the United States, your information will be transferred to and processed in the United States, where data protection laws may differ from those in your jurisdiction.

For transfers of personal data from the EEA, United Kingdom, or Switzerland to the United States, we rely on the following transfer mechanisms:

Standard Contractual Clauses (SCCs): Where a service provider's data processing terms include the European Commission's Standard Contractual Clauses for transfers to third countries, we rely on them. We have not negotiated separate agreements of our own.

Adequacy Decisions: Where available, we rely on adequacy decisions issued by the European Commission recognizing the destination country as providing adequate data protection.

By using the Service, you acknowledge that your information may be transferred to and processed in the United States and other countries. We take appropriate safeguards to ensure that your personal information receives an adequate level of protection wherever it is processed.`,
  },
  {
    title: "Your rights and choices",
    content: `Depending on your location, you may have the following rights regarding your personal information:

Right of Access: You may request a copy of the personal information we hold about you, including information about how it is used and with whom it is shared.

Right to Rectification: You may request correction of inaccurate or incomplete personal information.

Right to Erasure (**Right to Be Forgotten**): You may request deletion of your personal information, subject to certain exceptions, including where retention is required by law or necessary for legal claims.

Right to Restriction of Processing: You may request that we restrict the processing of your personal information in certain circumstances.

Right to Data Portability: You may request a copy of your personal information in a structured, machine-readable format for transfer to another service.

Right to Object: You may object to our processing of your personal information where we rely on legitimate interests as our legal basis.

Right to Withdraw Consent: Where processing is based on your consent, you may withdraw that consent at any time without affecting the lawfulness of prior processing.

Right to Non-Discrimination: We will not discriminate against you for exercising any of your privacy rights.

California Residents (CCPA/CPRA): In addition to the rights above, California residents have the right to know the categories of personal information collected, sold, or disclosed; the right to opt out of the sale or sharing of personal information (we do not sell personal information); and the right to limit the use of sensitive personal information.

To exercise any of these rights, please contact us at support@preciprocal.com. We will respond to verified requests within 30 days (or within the timeframe required by applicable law). We may need to verify your identity before processing your request. We will not charge a fee for reasonable requests but may charge for excessive or repetitive requests.

If you are in the EEA or UK and believe we have processed your data unlawfully, you have the right to lodge a complaint with your local data protection authority. A list of EEA data protection authorities is available at https://edpb.europa.eu/about-edpb/about-edpb/members_en.`,
  },
  {
    title: "Cookies and tracking technologies",
    content: `We use cookies and similar tracking technologies (collectively, "cookies") to operate and improve the Service. Cookies are small text files stored on your device that help us recognize you and remember your preferences.

Categories of cookies we use:

Strictly Necessary Cookies: Essential for the Service to function. These cookies enable core features such as user authentication, session management, and security. They cannot be disabled without impairing Service functionality.

Analytics Cookies: Help us understand how users interact with the Service. We use **Google Analytics 4** for aggregate usage measurement and **Microsoft Clarity** for session replay and interaction analytics, as described in Section 2.

**These are set only if you consent.** Neither Google Analytics nor Microsoft Clarity is loaded until you opt in. Until you accept analytics cookies, no request is made to Google or Microsoft for analytics. Choosing "Essential only" on our cookie banner, or dismissing it without choosing, means neither is ever loaded. Sectira is separate: it sets no cookies and runs regardless of this choice, as described in Section 2.

Our own first-party measurement, described in Section 6, is different and you should understand the distinction. It continues whether or not you accept, because when you decline it uses no cookie and no persistent identifier at all: it writes nothing to your device and relies on an identifier that is regenerated every day and cannot be traced to you. Accepting analytics cookies adds a single stored identifier that lets us recognise a returning visitor. Declining removes that identifier and leaves only same-day, anonymous counting.

Preference Cookies: Remember your settings and preferences to enhance your experience. These cookies can be declined.

We do NOT use advertising cookies, behavioral tracking cookies, or cross-site tracking technologies. We do not share cookie data with advertising networks, and we have not enabled Google Analytics advertising features or data sharing for advertising purposes.

**Managing and withdrawing your choice:** our cookie banner appears on your first visit. You can change your decision at any time using the **Cookie preferences** link in the footer of any page, which reopens the banner. You may also use your browser settings, noting that blocking all cookies may affect Service functionality, or email support@preciprocal.com.

Withdrawing consent stops further collection but does not by itself delete cookies already stored on your device from a prior opt-in. To remove those, clear cookies through your browser settings.

For more information about cookies and how to manage them, visit www.allaboutcookies.org.`,
  },
  {
    title: "Data security",
    content: `We implement and maintain appropriate technical and organizational security measures designed to protect your personal information against unauthorized access, disclosure, alteration, and destruction. These measures include:

Encryption: Data is sent to and from the Service over encrypted HTTPS connections. Calendar access tokens are stored encrypted.

Access Controls: Administrative access to personal data is limited to the smallest number of people necessary to operate and support the Service, and is granted on a need-to-know basis.

Password Security: Passwords are hashed using industry-standard cryptographic algorithms and are never stored in plain text.

Incident Response: If we become aware of a breach affecting your personal information, we will investigate promptly and notify you, and where required the applicable regulatory authorities, in accordance with applicable law and within the timeframes it sets.

Despite these measures, no security system is impenetrable. We cannot guarantee the absolute security of your information. In the event of a data breach that is likely to result in a risk to your rights and freedoms, we will notify you without undue delay in accordance with applicable law.

You are responsible for maintaining the security of your account credentials and for any activity that occurs under your account.`,
  },
  {
    title: "Children's privacy",
    content: `The Service is not directed to children under the age of 13, and we do not knowingly collect personal information from children under 13. If you are under 13, please do not use the Service or provide any personal information.

If we become aware that we have inadvertently collected personal information from a child under 13 without verifiable parental consent, we will take prompt steps to delete such information from our systems.

If you are a parent or guardian and believe that your child under 13 has provided us with personal information without your consent, please contact us at support@preciprocal.com and we will promptly investigate and, if appropriate, delete the information.

Users between the ages of 13 and 18 should have obtained parental or guardian consent before using the Service, as described in our Terms of Service.`,
  },
  {
    title: "Third-party links and services",
    content: `The Service may contain links to third-party websites, services, or integrations that are not owned or controlled by Preciprocal. This Policy does not apply to such third-party services.

We have no control over and assume no responsibility for the content, privacy policies, or practices of any third-party services. We encourage you to review the privacy policies of any third-party services you access through the Service.

Our inclusion of links to third-party services does not imply endorsement of those services or their privacy practices.`,
  },
  {
    title: "Changes to this policy",
    content: `We may update this Policy from time to time to reflect changes in our practices, the Service, or applicable law. Whenever we do, we post the updated Policy on this page with a revised "Last Updated" date.

Changes that materially expand what personal information we collect, how we use it, or who we share it with take effect no sooner than 14 days after we email you about them at the address associated with your account. Where the law requires your consent for such a change, we will ask for it.

All other changes, including changes that give you more protection, clarify this Policy, or are required by law or to address urgent security concerns, take effect when we post them, and we will tell you about any material ones as soon as practicable.

Information we collected before a change continues to be handled under the Policy in effect when we collected it, unless you agree otherwise.

Your continued use of the Service after the effective date of any changes constitutes your acceptance of the updated Policy. If you do not agree with the updated Policy, you must stop using the Service and may delete your account.

We encourage you to review this Policy periodically to stay informed about how we protect your information.`,
  },
  {
    title: "Contact and data controller information",
    content: `Preciprocal is the data controller for personal information collected through the Service, and is operated from the United States.

For questions, concerns, or requests regarding this Policy or our data practices, please contact us at:

Preciprocal
Email (privacy and general inquiries): support@preciprocal.com

If you require our full registered details or a postal address for a formal data protection request, email support@preciprocal.com and we will provide them.

We will respond to all privacy-related inquiries within 30 days. For data subject requests under GDPR or CCPA, please include sufficient information to verify your identity and clearly describe your request.

If you are not satisfied with our response, you have the right to lodge a complaint with the relevant data protection authority in your jurisdiction.`,
  },
];

const TOC = SECTIONS.map((s) => ({ id: slug(s.title), title: s.title }));

export default function PrivacyPage() {
  return (
    <div data-accent="blue" className="min-h-screen bg-[#050810]">
      <Navbar />

      <main>
        <PageHero
          inlineAccent
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
          title={"Privacy "}
          accent="Policy"
          subhead={
            <>
              <p>
                This Policy explains how Preciprocal collects, uses, and protects your personal information.
              </p>
              <p className="mt-4 font-mono text-[13px] text-slate-400">
                Last updated: December 7, 2026. Effective date: December 7, 2026.
              </p>
            </>
          }
        />

        <section className={`border-t border-white/[0.05] pb-24 pt-10 lg:pt-16 ${PAD}`}>
          <div className={`${INNER} grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)] xl:gap-20`}>
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <TocNav items={TOC} />
            </aside>

            <div className="min-w-0">
              {SECTIONS.map((section, i) => (
                <section
                  key={section.title}
                  id={TOC[i].id}
                  aria-labelledby={`${TOC[i].id}-h`}
                  className="scroll-mt-28 border-b border-white/[0.05] py-10 first:pt-0 last:border-b-0"
                >
                  <Reveal>
                    <h2 id={`${TOC[i].id}-h`} className="flex items-baseline gap-3 text-xl font-semibold leading-snug tracking-[-0.02em] text-white sm:text-2xl">
                      <span className="font-mono text-[13px] font-medium text-accent-soft">{pad2(i + 1)}</span>
                      {section.title}
                    </h2>
                    <div className="mt-5 space-y-5 text-[16px] leading-[1.75] text-slate-300">{renderContent(section.content)}</div>
                  </Reveal>
                </section>
              ))}

              {/* Contact footer */}
              <Reveal className="mt-6 rounded-xl border border-white/[0.07] surface-card p-6">
                <p className="text-[15px] leading-relaxed text-slate-300">
                  Privacy questions? Email us at{" "}
                  <a
                    href="mailto:support@preciprocal.com"
                    className="font-medium text-accent-soft underline decoration-accent/40 underline-offset-4 transition-colors hover:text-white"
                  >
                    support@preciprocal.com
                  </a>{" "}
                  and we will respond within 30 days.
                </p>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}