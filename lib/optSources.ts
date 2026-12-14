/**
 * lib/optSources.ts
 *
 * Every source cited on the /opt guides. Each URL here was opened and the
 * specific claims the pages rely on were read on the page itself (not taken
 * from a search snippet) on the "opt-guides" check date in
 * lib/contentFreshness.ts. Do not add a source without doing the same.
 */

export const SRC = {
  uscisOpt: {
    label: "USCIS: Optional Practical Training (OPT) for F-1 Students",
    href: "https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/optional-practical-training-opt-for-f-1-students",
  },
  uscisI765: { label: "USCIS: Form I-765, filing categories and timing", href: "https://www.uscis.gov/i-765" },
  uscisFees: {
    label: "USCIS Form G-1055 Fee Schedule (edition 10/07/26)",
    href: "https://www.uscis.gov/sites/default/files/document/forms/g-1055.pdf",
  },
  policyManual: {
    label: "USCIS Policy Manual, Volume 2, Part F, Chapter 5: Practical Training",
    href: "https://www.uscis.gov/policy-manual/volume-2-part-f-chapter-5",
  },
  sevpGuidance: {
    label: "SEVP Policy Guidance 1004-03: Update to Optional Practical Training (ICE)",
    href: "https://www.ice.gov/doclib/sevis/pdf/opt_policy_guidance_042010.pdf",
  },
  stemEligibility: {
    label: "Study in the States (DHS): Determining STEM OPT extension eligibility",
    href: "https://studyinthestates.dhs.gov/stem-opt-hub/for-students/students-determining-stem-opt-extension-eligibility",
  },
  stemOverview: {
    label: "Study in the States (DHS): STEM OPT extension overview",
    href: "https://studyinthestates.dhs.gov/stem-opt-hub/additional-resources/stem-opt-extension-overview",
  },
  stemFaq: {
    label: "Study in the States (DHS): STEM OPT frequently asked questions",
    href: "https://studyinthestates.dhs.gov/stem-opt-hub/additional-resources/stem-opt-frequently-asked-questions",
  },
  capGap: {
    label: "Study in the States (DHS): Recent H-1B rule extends F-1 cap-gap extension",
    href: "https://studyinthestates.dhs.gov/2025/04/recent-h-1b-rule-extends-f-1-cap-gap-extension",
  },
  h1bModernizationRule: {
    label: "Federal Register: H-1B modernization final rule, 89 FR 103054 (December 18, 2024)",
    href: "https://public-inspection.federalregister.gov/2024-29354.pdf",
  },
  h1bModernizationRelease: {
    label: "USCIS: DHS strengthens H-1B program (effective January 17, 2025)",
    href: "https://www.uscis.gov/newsroom/news-releases/dhs-strengthens-h-1b-program-allowing-us-employers-to-more-quickly-fill-critical-jobs",
  },
  optFeeNotice: {
    label: "Study in the States (DHS): Proposed rule establishing fees for OPT",
    href: "https://studyinthestates.dhs.gov/2026/10/dhs-publishes-proposed-rule-establishing-fees-for-optional-practical-training",
  },
  optFeePress: {
    label: "DHS press release: proposed OPT fees (October 2026)",
    href: "https://www.dhs.gov/news/2026/10/07/dhs-proposes-fees-foreign-student-work-program-protect-american-jobs",
  },
  optFeeDuane: {
    label: "Duane Morris: details of the proposed $70,000 and $30,000 OPT fees",
    href: "https://blogs.duanemorris.com/immigrationlaw/2026/10/07/dhs-proposes-70000-and-30000-fees-for-f-1-optional-practical-training/",
  },
  h1bCapFee: {
    label: "USCIS: DHS proposes additional H-1B fee ($103,265)",
    href: "https://www.uscis.gov/newsroom/news-releases/dhs-proposes-additional-h-1b-fee",
  },
  h1bCapFeeScope: {
    label: "Fragomen: scope of the proposed $103,265 H-1B fee",
    href: "https://www.fragomen.com/insights/united-states-uscis-proposes-new-fee-of-over-dollar100000-for-h-1b-cap-subject-petitions.html",
  },
  everifySearch: {
    label: "USCIS: E-Verify Employer Search, and what each field means",
    href: "https://www.e-verify.gov/e-verify-employer-search",
  },
  h1bHub: {
    label: "USCIS: H-1B Employer Data Hub",
    href: "https://www.uscis.gov/tools/reports-and-studies/h-1b-employer-data-hub",
  },
  h1bHubGuide: {
    label: "USCIS: Understanding the H-1B Employer Data Hub",
    href: "https://www.uscis.gov/tools/reports-and-studies/h-1b-employer-data-hub/understanding-our-h-1b-employer-data-hub",
  },
  gatechEmployment: {
    label: "Georgia Tech OIE: types of employment on pre- and post-completion OPT",
    href: "https://isss.oie.gatech.edu/node/3541",
  },
  // Added 2026-12-10 for the changing jobs, reporting, qualifying work and
  // travel guides. Each page was opened and the quoted rules read that day.
  iceTraining: {
    label: "ICE SEVP: Practical training for F-1 students",
    href: "https://www.ice.gov/sevis/practical-training",
  },
  uscisStem: {
    label: "USCIS: Optional Practical Training extension for STEM students",
    href: "https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/optional-practical-training-extension-for-stem-students-stem-opt",
  },
  sitsOptHub: {
    label: "Study in the States (DHS): F-1 optional practical training (OPT)",
    href: "https://studyinthestates.dhs.gov/sevis-help-hub/student-records/fm-student-employment/f-1-optional-practical-training-opt",
  },
  sitsOptReporting: {
    label: "Study in the States (DHS): OPT student reporting requirements",
    href: "https://studyinthestates.dhs.gov/sevp-portal-help/maintain-information/opt-student-reporting-requirements",
  },
  sitsPortal: {
    label: "Study in the States (DHS): SEVIS and the SEVP Portal",
    href: "https://studyinthestates.dhs.gov/sevis-help-hub/student-records/fm-student-employment/sevis-and-the-sevp-portal",
  },
  sitsUpdateEmployer: {
    label: "Study in the States (DHS): Update employer information in the SEVP Portal",
    href: "https://studyinthestates.dhs.gov/students/update-employer-information",
  },
  sitsStemStudentReporting: {
    label: "Study in the States (DHS): STEM OPT reporting requirements for students",
    href: "https://studyinthestates.dhs.gov/stem-opt-hub/for-students/students-stem-opt-reporting-requirements",
  },
  sitsStemEmployerReporting: {
    label: "Study in the States (DHS): STEM OPT reporting requirements for employers",
    href: "https://studyinthestates.dhs.gov/stem-opt-hub/for-employers/employers-stem-opt-reporting-requirements",
  },
  ecfr214f: {
    label: "eCFR: 8 CFR 214.2(f), F-1 students (practical training, reporting, re-entry)",
    href: "https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-214/section-214.2",
  },
  iceTravel: {
    label: "ICE SEVP: Travel for F and M students",
    href: "https://www.ice.gov/sevis/travel",
  },
  sitsTravel: {
    label: "Study in the States (DHS): Traveling as an international student",
    href: "https://studyinthestates.dhs.gov/students/study/traveling-as-an-international-student",
  },
  templeUnemployment: {
    label: "Temple University ISSS: OPT unemployment",
    href: "https://global.temple.edu/isss/student-resources/current-students/f-1-student/f-1-employment-options/optional-practical-training-opt/post-completion-opt/opt-unemployment",
  },
  dolWageRule: {
    label: "DOL final rule: Improving Wage Protections, FR Doc. 2026-25225 (published December 11, 2026)",
    href: "https://public-inspection.federalregister.gov/2026-25225.pdf",
  },
} as const;
