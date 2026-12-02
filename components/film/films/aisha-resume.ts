// Aisha's resume, shared by the homepage and resume tailoring films. Every
// name, school, employer and contact detail is fictional (555 phone number,
// example.edu email). It is laid out like a strong student resume, but its
// bullets describe tasks rather than results and its project lines are vague:
// the gaps the films' Analysis and Tailor scenes point at.
import type { ResumeDoc } from "../screens/resume-paper";

export const AISHA_RESUME: ResumeDoc = {
  name: "Aisha Khan",
  contact: [
    { t: "aisha@example.edu", link: true }, { t: "+1 (555) 014-2290" }, { t: "Boston, MA" },
    { t: "LinkedIn", link: true }, { t: "GitHub", link: true }, { t: "Portfolio", link: true },
  ],
  sections: [
    { title: "Education", lines: [
      { head: "Riverside University, Boston, USA", meta: "Sept 2024 - May 2026", role: "Master of Science in Computer Science",
        label: "Relevant Courses:", text: "Distributed Systems, Database Management, Algorithms, Cloud Computing, Software Engineering, Machine Learning" },
      { head: "Westbridge College of Engineering, Pune, India", meta: "Aug 2019 - May 2023", role: "Bachelor of Engineering in Computer Engineering" },
    ] },
    { title: "Professional Experience", lines: [
      { head: "Parcel & Co, Austin, TX", meta: "Jun 2025 - Aug 2025", role: "Software Engineering Intern",
        bullets: ["Helped the team with backend tickets for the shipment tracking service.", "Wrote scripts to clean up data in the address database.", "Attended stand-ups and code reviews with the platform team."] },
      { head: "Riverside University Data Lab, Boston, MA", meta: "Jan 2025 - May 2025", role: "Graduate Research Assistant",
        bullets: ["Assisted with a pipeline that loads sensor readings into PostgreSQL.", "Maintained Python scripts for the lab's weekly reports."] },
      { head: "Kestrel Software, Pune, India", meta: "Jul 2023 - Jul 2024", role: "Associate Software Engineer",
        bullets: ["Worked on services for an order management platform.", "Fixed bugs and wrote documentation for internal tools."] },
    ] },
    { title: "Projects", lines: [
      { head: "Inventory API", meta: "2025", bullets: ["Worked on the backend for a class project.", "Used a database to store items."] },
      { head: "Campus Events App", meta: "2024", bullets: ["Built screens for an events app with a team of four."] },
    ] },
    { title: "Technical Skills", lines: [
      { label: "Languages:", text: "Python, Java, JavaScript, TypeScript, SQL" },
      { label: "Frameworks & APIs:", text: "Spring Boot, React, Node.js, REST APIs, JUnit" },
      { label: "Data & Cloud:", text: "PostgreSQL, MySQL, AWS (EC2, S3), Docker" },
      { label: "Tools:", text: "Git, Linux, Postman, Jira" },
    ] },
  ],
};
