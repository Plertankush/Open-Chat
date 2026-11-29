import type { ArtifactFamily } from "./family";

/** Professional document types. Each has sections in a fixed order, so a long document is written section by section. */

export type DocumentTypeDef = {
  id: string;
  label: string;
  area: string;
  family: ArtifactFamily;
  /** Section headings, in order. The model writes the outline first, then each section. */
  sections: readonly string[];
  /** Chat block types that fit this document. */
  embeds: readonly string[];
  /** Format ids this type exports to; the first is the default. */
  exports: readonly string[];
  /** True when claims about the outside world need a citation or an "Unverified" mark. */
  cited: boolean;
  /** The file extension the document is stored as when it is not Markdown. */
  storedAs?: string;
};

type Options = { family?: ArtifactFamily; embeds?: string; cited?: boolean; storedAs?: string };

const doc = (id: string, label: string, area: string, sections: string, exportsList: string, options: Options = {}): DocumentTypeDef => ({
  area,
  cited: options.cited ?? false,
  embeds: options.embeds ? options.embeds.split(",") : [],
  exports: exportsList.split(","),
  family: options.family ?? "document",
  id,
  label,
  sections: sections.split("|"),
  storedAs: options.storedAs,
});

export const DOCUMENT_TYPES: readonly DocumentTypeDef[] = [
  doc("prd", "PRD", "Product", "Problem|Goals and non-goals|Users|Requirements (P0/P1/P2)|User stories|Success metrics|Scope and release|Risks|Open questions", "pdf,docx,md", { embeds: "table,checklist" }),
  doc("product-brief", "Product Brief", "Product", "One-line summary|Problem|Audience|Solution|Differentiator|Scope|Success|Next steps", "pdf,md"),
  doc("product-vision", "Product Vision", "Product", "Vision|Mission|Principles|Future picture|Strategy pillars|What we will not do", "pdf,md"),
  doc("brd", "BRD", "Requirements", "Business objective|Stakeholders|Business requirements|Process|Constraints|Cost and benefit|Success criteria|Approval", "docx,pdf,md", { embeds: "table" }),
  doc("srs", "SRS", "Requirements", "Purpose|Overall description|Functional requirements|Non-functional requirements|Interfaces|Constraints|Appendix", "docx,pdf,md", { embeds: "table" }),
  doc("functional-requirements", "Functional Requirements", "Requirements", "ID|Description|Priority|Acceptance criteria|Dependencies", "xlsx,csv,md", { family: "sheet" }),
  doc("product-roadmap", "Product Roadmap", "Planning", "Themes|Now / Next / Later|Milestones|Dependencies", "pdf,md", { embeds: "roadmap" }),
  doc("release-plan", "Release Plan", "Planning", "Scope|Versions|Dates|Rollout|Rollback|Communication", "pdf,ics,md", { embeds: "timeline" }),
  doc("milestone-plan", "Milestone Plan", "Planning", "Milestones|Owners|Dates|Exit criteria", "xlsx,ics,md", { embeds: "task-list" }),
  doc("user-journey", "User Journey", "UX", "Persona|Stages|Actions|Thoughts|Pain points|Opportunities", "pdf,md", { embeds: "user-journey-map,timeline" }),
  doc("user-flow", "User Flow", "UX", "Entry|Steps|Decisions|Errors|Exit", "mermaid,svg,md", { embeds: "flowchart" }),
  doc("user-stories", "User Stories", "UX", "Epics|Stories (as a, I want, so that)|Acceptance criteria|Priority|Estimate", "csv,docx,md", { embeds: "user-story-card,table" }),
  doc("design-specification", "Design Specification", "Design", "Screens|Layout|Components|States|Copy|Responsive rules|Accessibility", "docx,pdf,md"),
  doc("design-system", "Design System", "Design", "Principles|Colour|Type|Spacing|Components|Icons|Motion|Do and don't", "pdf,json,md", { embeds: "color-palette,type-specimen" }),
  doc("system-architecture", "System Architecture", "Architecture", "Context|Containers|Data flow|Key decisions|Non-functional needs|Risks", "pdf,svg,md", { embeds: "architecture-diagram" }),
  doc("technical-architecture", "Technical Architecture", "Architecture", "Stack|Modules|Data|Infrastructure|Security|Scaling|Observability", "docx,pdf,md", { embeds: "architecture-diagram,tech-stack" }),
  doc("technical-specification", "Technical Specification", "Engineering", "Overview|Design|Data model|Interfaces|Edge cases|Test approach|Rollout", "docx,md,pdf", { embeds: "code-block,mermaid-diagram" }),
  doc("api-specification", "OpenAPI Specification", "Engineering", "Base URL|Authentication|Endpoints (method, path, parameters, request, response, errors)|Rate limits|Versioning", "yaml,md", { embeds: "api-endpoint", family: "code", storedAs: "yaml" }),
  doc("database-schema", "Database Schema", "Database", "Tables|Columns|Keys|Indexes|Relations|Migrations", "sql,md", { embeds: "schema-table,er-diagram", family: "code", storedAs: "sql" }),
  doc("er-diagram", "ER Diagram", "Database", "Entities|Fields|Relations", "svg,png,mermaid", { family: "diagram" }),
  doc("implementation-plan", "Implementation Plan", "Development", "Phases|Tasks in order|Dependencies|Estimates|Risks", "md,pdf", { embeds: "roadmap,task-list" }),
  doc("development-tasks", "Development Tasks", "Development", "ID|Title|Description|Acceptance criteria|Estimate|Owner", "csv,xlsx,md", { family: "sheet" }),
  doc("test-plan", "Test Plan", "Quality", "Scope|Strategy|Test cases|Environments|Entry and exit criteria|Risks", "docx,xlsx,md", { embeds: "table" }),
  doc("qa-report", "QA Report", "Quality", "Summary|Coverage|Results|Defects by severity|Verdict|Recommendations", "pdf,md", { embeds: "stat-cards,chart" }),
  doc("bug-report", "Bug Report", "Quality", "Title|Environment|Steps|Expected|Actual|Severity|Evidence|Suggested fix", "md,pdf"),
  doc("market-research", "Market Research", "Research", "Market size|Segments|Trends|Customer needs|Sources", "pdf,md", { cited: true, embeds: "chart" }),
  doc("competitor-analysis", "Competitor Analysis", "Research", "Competitors|Positioning|Feature matrix|Pricing|Strengths and weaknesses|Gaps", "pdf,xlsx,md", { cited: true, embeds: "comparison-table,competitor-card" }),
  doc("business-plan", "Business Plan", "Business", "Summary|Problem and solution|Market|Model|Go-to-market|Team|Financials|Funding|Risks", "docx,pdf,md"),
  doc("business-model-canvas", "Business Model Canvas", "Business", "Key partners|Key activities|Key resources|Value propositions|Customer relationships|Channels|Customer segments|Cost structure|Revenue streams", "pdf,png,md", { embeds: "canvas-board" }),
  doc("financial-model", "Financial Model", "Finance", "Assumptions|Revenue|Costs|Profit and loss|Cash flow|Scenarios", "xlsx,csv", { family: "sheet" }),
  doc("revenue-forecast", "Revenue Forecast", "Finance", "Drivers|Monthly forecast|Scenarios (low, base, high)", "xlsx,pdf,csv", { embeds: "chart", family: "sheet" }),
  doc("go-to-market", "Go-to-Market Strategy", "Strategy", "Ideal customer|Positioning|Channels|Pricing|Launch plan|Metrics|Budget", "pdf,docx,md"),
  doc("positioning-document", "Positioning Document", "Strategy", "Category|Target|Problem|Alternatives|Differentiators|Proof|Messaging", "pdf,md"),
  doc("sop", "SOP", "Operations", "Purpose|Scope|Roles|Steps|Checks|Exceptions|Revision log", "pdf,docx,md", { embeds: "numbered-list,checklist" }),
  doc("operational-plan", "Operational Plan", "Operations", "Goals|Processes|Roles|Resources|Timeline|KPIs|Risks", "pdf,docx,md"),
  doc("security-specification", "Security Specification", "Security", "Assets|Requirements|Authentication and access|Data protection|Logging|Compliance|Incident response", "docx,pdf,md"),
  doc("threat-model", "Threat Model", "Security", "System|Assets|Trust boundaries|Threats (STRIDE)|Mitigations|Residual risk", "pdf,md", { embeds: "architecture-diagram,table" }),
  doc("launch-checklist", "Launch Checklist", "Launch", "Product|Technical|Legal|Marketing|Support|Go or no-go", "pdf,md", { embeds: "checklist" }),
  doc("deployment-plan", "Deployment Plan", "Launch", "Environments|Steps|Configuration|Migration|Rollback|Monitoring|Owners", "md,pdf", { embeds: "checklist,terminal-block" }),
  doc("idea-validation-report", "Idea Validation Report", "Idea and strategy", "Idea|Problem evidence|Who has it|Existing alternatives|Demand signals|Risks|Verdict and next test", "pdf,md", { cited: true, embeds: "evidence-card,weighted-scorecard" }),
  doc("lean-canvas", "Lean Canvas", "Idea and strategy", "Problem|Solution|Key metrics|Unique value proposition|Unfair advantage|Channels|Customer segments|Cost structure|Revenue streams", "pdf,png,md", { embeds: "canvas-board" }),
  doc("swot-analysis", "SWOT Analysis", "Idea and strategy", "Strengths|Weaknesses|Opportunities|Threats|Actions", "pdf,md", { embeds: "swot" }),
  doc("jobs-to-be-done", "Jobs-to-be-Done", "Idea and strategy", "Situation|Motivation|Desired outcome|Barriers|Current solutions", "pdf,md", { embeds: "table" }),
  doc("persona-pack", "Persona Pack", "Idea and strategy", "Personas (goals, frustrations, context)|Scenarios", "pdf,md", { embeds: "persona-card" }),
  doc("okr-plan", "OKR Plan", "Idea and strategy", "Objectives|Key results|Owners|Check-in rhythm", "xlsx,pdf,md", { embeds: "okr" }),
  doc("pricing-strategy", "Pricing Strategy", "Idea and strategy", "Value|Competitor prices|Tiers|Limits|Experiments", "pdf,md", { cited: true, embeds: "pricing-tiers,feature-matrix" }),
  doc("build-vs-buy", "Build-vs-Buy Analysis", "Idea and strategy", "Need|Options|Criteria and weights|Scores|Cost over 3 years|Recommendation", "pdf,md", { cited: true, embeds: "weighted-scorecard,cost-estimate" }),
  doc("assumption-register", "Assumption Register", "Idea and strategy", "Assumption|Risk if wrong|Test|Status", "xlsx,csv,md", { family: "sheet" }),
  doc("risk-register", "Risk Register", "Idea and strategy", "Risk|Likelihood|Impact|Mitigation|Owner", "xlsx,pdf,csv", { embeds: "risk-matrix", family: "sheet" }),
  doc("information-architecture", "Information Architecture", "Product and UX", "Sitemap|Navigation|Content types|Naming", "pdf,svg,md", { embeds: "mindmap" }),
  doc("wireframe-pack", "Wireframe Pack", "Product and UX", "Screens in a flow|Notes per screen", "svg,pdf,png", { embeds: "wireframe", family: "image" }),
  doc("microcopy-deck", "Microcopy Deck", "Product and UX", "Screen|Element|Text|Tone|States and errors", "csv,xlsx,md", { family: "sheet" }),
  doc("accessibility-checklist", "Accessibility Checklist", "Product and UX", "Perceivable|Operable|Understandable|Robust", "pdf,md", { embeds: "checklist" }),
  doc("data-flow-diagram", "Data Flow Diagram", "Product and UX", "Actors|Processes|Stores|Flows|Trust boundaries", "svg,png,mermaid", { family: "diagram" }),
  doc("integration-plan", "Integration Plan", "Product and UX", "Systems|Data exchanged|Method|Auth|Failure handling", "pdf,md", { embeds: "table,sequence-diagram" }),
  doc("decision-log", "Decision Log", "Engineering", "Decision records (context, decision, consequences)", "md,pdf", { embeds: "adr" }),
  doc("migration-plan", "Migration Plan", "Engineering", "Current state|Target|Steps|Data moves|Rollback|Downtime", "pdf,md", { embeds: "steps-list,checklist" }),
  doc("monitoring-plan", "Monitoring Plan", "Engineering", "Signals|Metrics|Alerts|Thresholds|Owners|Dashboards", "md,pdf", { embeds: "table" }),
  doc("performance-budget", "Performance Budget", "Engineering", "Metrics|Budgets per page and API|Measurement|Enforcement", "md,pdf", { embeds: "table" }),
  doc("runbook", "Runbook", "Engineering", "Trigger|Checks|Steps|Escalation|Recovery|After the incident", "md,pdf", { embeds: "steps-list,terminal-block" }),
  doc("readme-pack", "README Pack", "Engineering", "README|Contributing|Setup|Architecture overview", "zip,md", { family: "package" }),
  doc("release-notes", "Release Notes", "Engineering", "Version|Date|Added|Changed|Fixed|Known issues", "md,pdf", { embeds: "changelog" }),
  doc("pitch-deck", "Pitch Deck", "Business", "Problem|Solution|Product|Market|Model|Traction|Team|Ask", "pptx,pdf-slides", { family: "slides" }),
  doc("investor-one-pager", "Investor One-Pager", "Business", "Pitch|Problem|Solution|Market|Traction|Team|Ask", "pdf,md"),
  doc("investor-update", "Investor Update", "Business", "Highlights|Metrics|Wins|Challenges|Asks", "pdf,md", { embeds: "stat-cards" }),
  doc("unit-economics-sheet", "Unit Economics Sheet", "Business", "Price|Costs|CAC|Churn|Margin|LTV|Payback|Scenarios", "xlsx,csv", { embeds: "unit-economics", family: "sheet" }),
  doc("hiring-plan", "Hiring Plan", "Business", "Roles|Why now|Skills|Cost|Order|Alternatives (contractors, tools)", "pdf,xlsx,md", { embeds: "table" }),
  doc("privacy-policy-draft", "Privacy Policy Draft", "Business", "What is collected|Why|Sharing|Retention|Rights|Contact", "pdf,docx,md"),
  doc("developer-handoff", "Developer Handoff Package", "Handoff", "Index|PRD|Architecture|Data schema|API|Tasks|Test plan|Decisions|Open questions|Glossary", "zip,md", { family: "package" }),
  doc("ai-coding-prompt-pack", "AI Coding Prompt Pack", "Handoff", "Prompt per implementation task|Files and context to attach|Acceptance check", "md,zip", { embeds: "prompt-block" }),
  doc("agent-rules-file", "Agent Rules File", "Handoff", "Project summary|Stack|Commands|Conventions|Do and don't|Structure", "md,txt", { family: "code" }),
  doc("project-plan", "Project Plan", "Business", "Goals|Scope|Work breakdown|Schedule|Owners|Risks|Budget", "pdf,xlsx,md", { embeds: "roadmap,task-list,gantt" }),
  doc("meeting-notes", "Meeting Notes", "Business", "Attendees|Agenda|Discussion|Decisions|Action items|Next meeting", "md,pdf,docx", { embeds: "checklist" }),
  doc("proposal", "Proposal", "Business", "Summary|Problem|Proposed solution|Scope and deliverables|Timeline|Pricing|Terms|Next steps", "pdf,docx,md", { embeds: "pricing-tiers,timeline" }),
  doc("use-cases", "Use Cases", "Requirements", "Actors|Preconditions|Main flow|Alternate flows|Postconditions|Business rules", "docx,pdf,md", { embeds: "steps-list,sequence-diagram" }),
  doc("research-report", "Research Report", "Research", "Question|Method|Findings|Analysis|Limits|Conclusion|Sources", "pdf,docx,md", { cited: true, embeds: "chart,evidence-card" }),
  doc("api-docs", "API Documentation", "Engineering", "Overview|Authentication|Endpoints|Errors|Examples|Changelog", "pdf,md", { embeds: "api-endpoint,code-tabs" }),
  doc("webhook-definitions", "Webhook Definitions", "Engineering", "Events|Payload|Signature check|Retries|Examples", "md,pdf", { embeds: "api-endpoint,code-block" }),
  doc("test-cases", "Test Cases", "Quality", "ID|Title|Steps|Expected result|Priority", "csv,xlsx,md", { family: "sheet" }),
  doc("test-report", "Test Report", "Quality", "Run summary|Results|Failures|Environment|Verdict", "pdf,md", { embeds: "table,stat-cards" }),
  doc("db-migration", "Database Migration", "Engineering", "Up|Down|Notes", "sql,md", { family: "code", storedAs: "sql" }),
  doc("project-overview", "Project Intelligence Overview", "Planwise Intelligence", "Idea|Status|Key decisions|Open risks|Next actions|Artifacts", "pdf,md", { embeds: "stat-cards,progress,next-steps" }),
  doc("project-continuity-map", "Project Continuity Map", "Planwise Intelligence", "Timeline of chats|Decisions carried forward|Dropped ideas|Open threads", "pdf,md", { embeds: "timeline,mindmap" }),
  doc("decision-graph", "Decision Intelligence Graph", "Planwise Intelligence", "Decisions|Reasons|Alternatives|Depends on|Reversible", "pdf,md,mermaid", { embeds: "dependency-graph,adr" }),
  doc("product-dependency-graph", "Product Dependency Graph", "Planwise Intelligence", "Features|Depends on|Blocks|Critical path|Impact of a change", "pdf,md,mermaid", { embeds: "dependency-graph,table" }),
  doc("assumption-tracker", "Assumption Tracker", "Planwise Intelligence", "Assumption|Why it matters|Evidence|Status|Test", "xlsx,csv,md", { family: "sheet" }),
  doc("evidence-map", "Evidence Map", "Planwise Intelligence", "Claims|Evidence|Source|Confidence|Gaps", "pdf,md", { cited: true, embeds: "evidence-card,table" }),
  doc("implementation-readiness", "Implementation Readiness Map", "Planwise Intelligence", "Area|Ready|Blockers|Missing artifacts|Verdict", "pdf,md", { embeds: "checklist,score-meter" }),
  doc("idea-map", "Idea Intelligence Map", "Planwise Intelligence", "Core idea|Variants|Audience|Value|Related ideas|Risks", "pdf,md", { embeds: "mindmap,idea-card" }),
  doc("opportunity-radar", "Opportunity Radar", "Planwise Intelligence", "Opportunity|Size|Effort|Fit|Timing", "pdf,md", { embeds: "impact-effort-matrix,chart" }),
  doc("competitor-map", "Competitor Intelligence Map", "Planwise Intelligence", "Competitors|Positioning|Feature gaps|Pricing|Signals", "pdf,md", { cited: true, embeds: "comparison-table,competitor-card" }),
  doc("feature-gap", "Feature Gap Explorer", "Planwise Intelligence", "Feature|Us|Competitors|Gap|Priority", "pdf,xlsx,md", { embeds: "feature-matrix" }),
  doc("product-dna", "Product DNA", "Planwise Intelligence", "Purpose|Audience|Principles|Differentiators|Constraints|Voice", "pdf,md", { embeds: "canvas-board" }),
  doc("mvp-boundary", "MVP Boundary Map", "Planwise Intelligence", "In|Out|Later|Why|Cut rules", "pdf,md", { embeds: "moscow-board" }),
  doc("architecture-risk-radar", "Architecture Risk Radar", "Planwise Intelligence", "Area|Risk|Likelihood|Impact|Mitigation", "pdf,md", { embeds: "risk-matrix,chart" }),
  doc("agent-timeline", "Agent Execution Timeline", "Planwise Intelligence", "Steps|Inputs|Outputs|Time|Status", "pdf,md", { embeds: "timeline" }),
  doc("product-evolution", "Product Evolution Timeline", "Planwise Intelligence", "Versions|Changes|Why|Metrics", "pdf,md", { embeds: "timeline,changelog" }),
  doc("project-export-package", "Project Export Package", "Planwise Intelligence", "Index|Artifacts|Decisions|Open questions", "zip,md", { family: "package" }),
  doc("project-snapshot", "Project Snapshot", "Planwise Intelligence", "State|Artifacts|Decisions|Facts|Open items", "json,zip,md", { embeds: "table" }),
  doc("agent-workflow", "Agent Workflow Definition", "Planwise Intelligence", "Agents|Steps|Handoffs|Tools|Failure handling", "pdf,md,mermaid", { embeds: "flowchart,swimlane" }),
  doc("agent-run-logs", "Agent Run Logs", "Planwise Intelligence", "Time|Agent|Step|Input|Output|Status", "csv,xlsx,md", { family: "sheet" }),
  doc("project-change-log", "Project Change Log", "Planwise Intelligence", "Date|Change|Artifact|Reason", "md,pdf,csv", { embeds: "changelog" }),
];
