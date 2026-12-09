# Content: the single source of truth

Everything the site says about Sanjay comes from this file. Code in `src/content` mirrors it; change both together.

## Rules

- **Never invent** facts, metrics, dates, testimonials, statistics or achievements. No exceptions.
- **Every metric needs a source** that a visitor can follow: a repository, an evaluation, a test suite or a live demo (D-002).
- **New facts** need a source and Sanjay's confirmation before they appear here as Verified.
- **Missing information is hidden,** never shown as an empty slot or a placeholder.
- **Never publish** the phone number.

**Statuses**
- **Verified:** confirmed by Sanjay. Approved entries carry the date he approved them.
- **Sourced:** found in his own files, waiting for his confirmation. Do not publish yet.
- **Draft:** copy written for this site, waiting for his approval.

**Sources**
- The inventory Sanjay approved on 2026-12-04 for the previous attempt (`~/Desktop/portfolio-kit/docs/CONTENT.md`), built from his résumés, his GitHub repositories and each project's README.
- His résumés in `~/Desktop/rsumes/` (read 2026-12-09).
- His VIT internship report form, for the official name of his programme (read 2026-12-09).
- Project READMEs in `~/Desktop/<project>/` (read 2026-12-09).

These paths are outside this repository; agents without access to them rely on this file.

## Identity

| Field | Value | Status |
|---|---|---|
| Name | R Sanjay | Verified (2026-12-04) |
| Name in the hero | "Sanjay" or "R Sanjay" | Draft: Sanjay chooses |
| Programme | B.Tech, Computer Science and Engineering (Information Security), Vellore Institute of Technology, Vellore | Sourced: the branch is written this way on his VIT internship report form; the résumés say "B.Tech Computer Science and Engineering". Confirm the public wording. |
| Dates | July 2024 to May 2028 (expected graduation) | Verified (2026-12-04) |
| CGPA | 8.58 / 10 | Verified (2026-12-04); showing it is optional |
| Location | Vellore and Chennai, India (IST) | Verified (2026-12-04) |
| Goal, in his words | "I am learning AI/ML and want to become an AI engineer" | Verified (2026-12-04) |
| Interests, from the Phase 0 brief | Software engineering, AI engineering, cybersecurity, open-source development, building useful technology | From Sanjay's brief (2026-12-09) |
| Positioning | AI engineering: "i am intrested in ai engineering so i want portfolio for that" | Verified (2026-12-09), D-028 |
| One-liner | "I'm learning AI/ML to become an AI engineer, and I learn it by building systems that measure themselves." | Verified (2026-12-04) |

**Role line**
- Previously approved: "AI/ML engineering student".
- The hero uses the verified one-liner above.
- Draft alternative, for Sanjay's approval: "I build AI systems that check their own work."

**Bio**
- Verified (2026-12-04): "I'm a B.Tech Computer Science student at VIT Vellore (CGPA 8.58), graduating in May 2028. I build machine-learning systems end to end and test them honestly: a credit-risk model calibrated to real default rates, a compiler that checks what an LLM writes, and local-LLM tools that run fully offline."
- It may need a line about the information security specialization. Draft only with his approval.

## Links

| Link | Value | Status |
|---|---|---|
| GitHub | https://github.com/sanjay7978 | Verified |
| LinkedIn | https://www.linkedin.com/in/r-sanjay-561805374/ | Verified |
| Email | repakasanju2006@gmail.com | Verified for public display (2026-12-04) |
| Résumé | `/resume.pdf`, the PDF Sanjay chooses, with the phone number removed | Needs the file |

## Certifications

| Certification | Issuer | Date | Status |
|---|---|---|---|
| OCI 2025 Certified Generative AI Professional | Oracle | Aug 2026 | Verified |
| Machine Learning Specialization | DeepLearning.AI and Stanford Online | Aug 2026 | Verified |
| OCI AI Foundations Associate | Oracle | Not documented | Verified; date needed |
| AWS Certified Cloud Practitioner | Amazon Web Services | Not documented | Verified; date needed |
| Full Stack Web Development Bootcamp | Udemy | Not documented | Sourced (one résumé only); Sanjay decides whether to show it |

Credential links: none yet. Show one only when Sanjay provides it.

**Not an internship.** The VIT "Summer Industrial Internship" form records the Oracle certification course as a CDC course. Never present it as industry experience.

## Achievements

- 200+ LeetCode problems, focused on data structures and algorithms. **Verified.**
- "Active participant in VIT hackathons". **Sourced** but vague: needs event names, dates and outcomes before it can appear.
- "Open-source contributor (issues, pull requests, code reviews)". **Sourced** but vague: needs links to real contributions in other people's repositories. Until then the Record section shows only his public repositories and his real GitHub activity.

## Skills

Show only what a project or a certification proves (Sanjay, 2026-12-04). Verified list:

| Group | Skills |
|---|---|
| AI/ML | Python, scikit-learn, XGBoost, SHAP, Ollama, Gemini |
| Web | TypeScript, React, Next.js, FastAPI |
| Data | PostgreSQL, pandas |
| Cloud and DevOps | Docker, AWS, OCI |
| Systems | C++17, UDP sockets, Linux |

If FileGuard and CI Doctor are confirmed, add what they prove (for FileGuard: Swift, SwiftUI, SQLite, macOS FSEvents), counted from their stacks. Terrain heights in the Skills section are computed from project stacks, never typed in.

## Projects: verified (approved 2026-12-04)

Order as approved for the previous site. Featured order for this site is Sanjay's call (see `HANDOFF.md`).

### Credit Risk Engine (`credit-risk-engine`)
- **One-liner:** Scores a loan application, calibrates the probability of default, explains what drove it, applies a versioned policy, and keeps every decision on an audit record.
- **Problem:** Credit models often fail in two ways. They are opaque: a gradient-boosted model gives a score with no auditable reason. They are also miscalibrated: a raw score of 0.66 does not mean a 66% chance of default.
- **Solution:** The engine treats the steps of a credit decision as separate, testable parts. An XGBoost classifier ranks the applicant. Platt scaling, fitted on validation data only, turns the score into a calibrated probability of default. TreeSHAP and reason codes explain it. A versioned decision policy returns approve, manual review or reject, and a PostgreSQL ledger records which model and policy made each decision. Fairness and drift are monitored with subgroup metrics, disparate-impact analysis and the Population Stability Index.
- **Results:** On an untouched test split of 46,127 applications, the Brier score fell from 0.219 to 0.072 after calibration, expected calibration error is 0.0037, and the mean predicted default rate (8.02%) matches the observed rate (8.07%). A challenger model with credit history lifts ROC-AUC from 0.681 to 0.731; it runs in shadow and is not promoted yet.
- **Metrics:** −67% (Brier score after calibration); 0.0037 (expected calibration error); 0.681 → 0.731 (ROC-AUC, champion to challenger); 431 (tests passing).
- **Tech:** Python, XGBoost, SHAP, FastAPI, PostgreSQL, React, Docker.
- **Links:** live demo https://credit-risk-web-23vi.onrender.com (free hosting: the first request after a quiet spell can take up to a minute). The repository is private; Sanjay chose on 2026-12-06 to hide its link until it is public.
- **Hardest problem:** Weighting the rare defaults so XGBoost would learn them made it rank applicants well but broke its probabilities: the raw Brier score was 0.219. Re-fitting the scores with Platt scaling on the validation split's log-odds, never the test split, brought it to 0.072, and the mean predicted default rate now matches the observed one.
- **What I'd do differently:** Train on real bureau data. Home Credit is a public proxy dataset with no currency, and the 10% and 20% approve and review thresholds are illustrative settings, not an approved credit policy.
- **System stages (for its relief):** rank (XGBoost), calibrate (Platt), explain (TreeSHAP), decide (versioned policy), record (PostgreSQL ledger); monitoring for fairness and drift alongside.
- **Media:** `credit-risk-engine.webp` from the previous attempt.

### Kelvin (`kelvin`)
- **One-liner:** A hand-written C++17 compiler that turns IoT automation rules, written in its own language or in plain English, into checked code for C, Arduino, Python and JavaScript.
- **Problem:** Programming a smart device means writing C by hand, even for a rule as simple as "if it's hotter than 30 and the door is open, turn on the fan". And when an LLM writes the rule from English, nothing checks that the code means what was asked.
- **Solution:** A team of three; Sanjay's part is the lexer, the parser, the syntax tree, the grammar analysis and the web Studio. All seven compiler phases are written from scratch, with no Lex, Yacc or compiler libraries: a 17-state DFA lexer, an LL(1) recursive-descent parser, semantic analysis, three-address code, an optimizer driven by liveness and available-expressions analysis, and code generation for four targets. Rule analysis finds logic bugs, not just syntax errors: impossible or always-true conditions, dead branches, and two rules fighting over the same device. English goes to a local model (Ollama), Groq or Gemini, and the compiler checks the draft for compilation and meaning, with one guided repair and an offline fallback.
- **Results:** On 30 English rules, each judged by whether its compiled program behaves like a hand-written reference, the checked pipeline is right 96.7% of the time against 90.0% for the unchecked LLM, and 100% of its outputs compile. The grammar has 61 productions and 0 LL(1) conflicts, the optimizer shrinks the example program from 21 to 10 instructions, and 145 tests pass.
- **Metrics:** 0 (LL(1) conflicts in 61 grammar productions); 17 (states in the hand-written lexer DFA); 90.0 → 96.7% (English rules that behave correctly, unchecked LLM to the checked pipeline); 145 (tests passing).
- **Tech:** C++17, Python, JavaScript, Ollama, Gemini, Groq.
- **Links:** https://github.com/sanjay7978/ai-iot-dsl-compiler
- **Team credit:** always state "team of three" and Sanjay's part.
- **Hardest problem:** Keeping the grammar LL(1). A condition like (temperature > 30) and arithmetic like (a + b) both start with a bracket, so separate grammars for them would need more than one token of lookahead. Conditions and arithmetic share one expression grammar, the way C does, and semantic analysis decides what is a number, a state or a truth value. The computed LL(1) table proves it: no cell holds two productions.
- **What I'd do differently:** not documented; hidden.
- **System stages:** sentence or rule, lexer (17-state DFA), LL(1) parser, semantic analysis, three-address code, optimizer, four code generators (C, Arduino, Python, JavaScript); for English input, an LLM draft checked by the compiler, with one guided repair.
- **Media:** `kelvin.webp` from the previous attempt.

### Smart Router (`smart-router`)
- **One-liner:** A learned router that sends each question to the cheapest LLM tier likely to answer it correctly.
- **Problem:** Sending every question to the largest model wastes money on easy questions; sending everything to the smallest fails the hard ones. A router has to predict, per question, which model is good enough.
- **Solution:** Three Qwen3 models (0.6B, 4B and 8B, run with Ollama) answered 1,200 benchmark questions from GSM8K, ARC, TriviaQA and BoolQ, so any router can be scored without new model calls. Questions are embedded with MiniLM. The routers are calibrated classifiers per tier, LinUCB and Thompson-sampling bandits, and a cascade that escalates when confidence is low; each picks the tier that maximises the chance of a correct answer minus a cost penalty. Thumbs-up and thumbs-down feedback updates the router live.
- **Results:** On a 360-question test split, the oracle shows what is possible: 79.2% accuracy at 38% of the large model's cost. The routers are calibrated (expected calibration error 0.034 to 0.047 per tier) and decide in 11.2 ms, but none beats simply always using the large model yet: the best reaches 61.1% against its 62.8%.
- **Metrics:** 79.2% (oracle accuracy at 38% of the large model's cost); ≤ 0.047 (calibration error per tier); 11.2 ms (routing decision per question).
- **Tech:** Python, Ollama, scikit-learn, FastAPI, React.
- **Links:** repository not documented; hidden.
- **Hardest problem:** Transfer to unseen question types. Trained on three skills and tested on the fourth, the router matched the large model on ARC and BoolQ but fell short on GSM8K math (56.7% against 61.0%).
- **What I'd do differently:** Price real models instead of the 1, 4 and 10 cost units, and mix model families: three sizes of Qwen3 may share the same blind spots.
- **System stages:** question, MiniLM embedding, router (calibrated classifiers, bandits, cascade), model tier (0.6B, 4B, 8B), feedback.
- **Media:** `smart-router.webp` from the previous attempt.

### UDP AI Transfer (`udp-ai-transfer`)
- **One-liner:** Reliable file transfer over plain UDP, with a machine-learned retransmission timeout tested against TCP's formula.
- **Problem:** TCP chooses its retransmission timeout with a fixed formula (RFC 6298). Can a model that learns from round-trip times choose better ones, and does a better prediction make a better protocol?
- **Solution:** A reliability layer on UDP sockets: a Selective Repeat sliding window, per-packet timers, cumulative and selective ACKs, CRC-32 per packet and SHA-256 per file. A Random Forest, and later a recalibrated quantile-boosting model, predicts near-future round-trip times behind a safety policy that falls back to the formula. A deterministic proxy adds delay, jitter, loss, duplication, reordering and corruption, so every strategy faces the same network.
- **Results:** 420 transfers of 1 MiB across 7 network profiles, all SHA-256 verified. Averaged over the six lossy networks, the learned timeout combined with RACK loss detection is the only strategy both faster (+4.3% goodput) and less wasteful (0.88× the unnecessary resends) than TCP's formula. Wilcoxon tests on paired trials back the comparison, and 136 tests cover the protocol.
- **Metrics:** 420 (transfers, every file SHA-256 verified); +4.3% (goodput against RFC 6298); 0.88× (unnecessary resends against RFC 6298); 136 (tests).
- **Tech:** Python, UDP sockets, scikit-learn, pandas.
- **Links:** repository not documented; hidden.
- **Ownership:** Sanjay confirmed on 2026-12-04 that this is his own project. The hero image on the project's own site credits another name; do not use that image.
- **Hardest problem:** The timeout backoff compared levels instead of epochs, so a packet resent during an earlier backoff could push the timeout up again after it had been reset. On a 50 ms path it climbed to 1.9 s and a 3 MB transfer took 22 s. Logging the timeout trace exposed it; switching to epochs brought loss recovery from 460 ms to about 60 ms and the transfer to 4.3 s, and a regression test now guards it.
- **What I'd do differently:** Evaluate in a closed loop from the start. Offline, the learned timeout was more accurate than the formula (5.7 against 10.0 ms error), yet online it caused more unnecessary resends: one short timeout during a slow period fires dozens of retransmissions at once.
- **System stages:** sender window, timers and acknowledgements, a lossy proxy, receiver, SHA-256 verification; the learned timeout behind a safety policy.
- **Media:** `udp-ai-transfer.webp` from the previous attempt (taken from the Results section, not the hero).

### DevPulse (`devpulse`)
- **One-liner:** Turns a public GitHub profile into a structured, evidence-based developer report.
- **Problem:** A GitHub profile is hard to judge quickly: forks, tutorial clones and keywords in READMEs make a profile look stronger than the code behind it.
- **Solution:** Enter a GitHub username and DevPulse produces a recruiter-ready report. Its 0 to 100 score is deterministic and rule-based, with evidence for every point and no LLM involved in the number. Technologies are detected from code (dependencies, config files, CI workflows), not from README mentions. Forks, tutorial clones and bulk uploads are discounted, with the reason shown. In the AI insights, every strength cites the repositories that support it.
- **Results:** Live on Vercel. 437 unit tests and 91 end-to-end tests run in CI on every push.
- **Metrics:** 0–100 (rule-based score, evidence for every point); 437 (unit tests); 91 (end-to-end tests).
- **Tech:** Next.js, React, TypeScript, PostgreSQL, Prisma, Gemini, Vitest, Playwright.
- **Links:** https://github.com/sanjay7978/DEV-PULSE and https://dev-pulse-alpha-nine.vercel.app
- **Hardest problem:** Reading a whole profile from GitHub took about 120 REST calls and 300 raw file fetches per analysis. Rewriting the reads on GitHub's GraphQL API brought it down to 5 requests, and analyses are cached in Postgres.
- **What I'd do differently:** Re-analyse stale reports in the background, so a saved report keeps up with the profile instead of staying as it was.
- **System stages:** GitHub GraphQL (5 requests), detection from code, discounting forks and clones, deterministic score with evidence, AI insights that cite repositories, Postgres cache.
- **Media:** `devpulse.webp` from the previous attempt; the README also links a one-minute demo video on the live site.

### Kernel Log Analyzer (`kernel-log-analyzer`)
- **One-liner:** Reads a Linux kernel log and names the probable root cause, the subsystem and the severity, with a small LLM running on the device.
- **Problem:** Kernel logs (dmesg, journalctl -k) are long and noisy. When memory runs out, a storage controller resets or a driver locks up, finding the cause during an incident takes deep kernel knowledge.
- **Solution:** A pipeline that loads a log from a file, a paste or live collection, strips noise, fits it into the model's context and asks Qwen3 8B, running locally through Ollama, for a root cause, subsystem, severity, evidence and fixes as validated JSON. After the answer, every quoted evidence line is looked up in the log, and any command that could change the system is flagged for review. It runs as a Gradio web app or a CLI, and no data leaves the machine.
- **Results:** Runs fully offline on qwen3:8b (about 7.8 GB of memory with a 16K context). 86 tests cover loading, preprocessing, prompts, parsing, the web app and live collection.
- **Tech:** Python, Ollama, Linux, Gradio.
- **Links:** https://github.com/sanjay7978/kernel-log-root-cause-analyzer
- **Hardest problem:** Ollama reads only about half of the context window as prompt and silently drops the middle of a longer one, which removed the instructions at the top. The analyzer now fits the log into the budget before sending: the instructions and schema are never cut, lines around warnings and errors are kept, the earliest and latest events are favoured, and every gap is marked.
- **What I'd do differently:** Build a labelled set of incidents, so the root cause is scored automatically. Today the evaluation checks evidence and subsystem, and a person judges the root cause.
- **System stages:** load (file, paste, live), strip noise, fit to the context budget, local model, validated JSON, evidence lookup, risky-command flags.
- **Media:** none yet.

### CDC Mail Tracker (`cdc-mail-tracker`)
- **One-liner:** Helps VIT students never miss placement (CDC) mails and drives.
- **Problem:** VIT's Career Development Centre announces jobs, internships and hackathons by mail, and students miss drives that are buried in their inbox or that they don't realise they are eligible for.
- **Solution:** The site reads CDC placement mails from a central inbox, extracts the details with AI, checks each student's eligibility (with the exact reason when they don't qualify), and shows a personal dashboard with deadlines, reminders and application tracking. Students never give the site access to their own Gmail.
- **Results:** The interface, the working core and deadline alerts (Telegram and an in-app bell) are built, and everything runs without AI keys through a rule-based fallback. It needs API keys to go live.
- **Tech:** Next.js, FastAPI, PostgreSQL, Gemini, Groq, Gmail API, Telegram bot.
- **Links:** the repository is private and its link stays hidden (Sanjay, 2026-12-06).
- **What I'd do differently:** Test the Telegram bot against the real API before launch: so far it is tested with mocks only.
- **System stages:** central inbox, AI extraction, eligibility check with reasons, personal dashboard, reminders.
- **Status note:** in progress; the résumés describe it as in progress too.

### More on GitHub (index only)
- **F.R.I.D.A.Y.** (https://github.com/sanjay7978/voice-assistant): an offline voice assistant. Faster-Whisper listens, Qwen3 8B on Ollama answers, Piper speaks, all on the device.
- **FitMart** (https://fitmart-omega.vercel.app): a full-stack MERN fitness store with an admin dashboard, Razorpay payments and a workout tracker, live on Vercel.

## Projects: confirmed 2026-12-09, details to extract in Phase 2

Found in Sanjay's folders on 2026-12-09. Sanjay confirmed the same day that they are his and should be included, public or private (D-029, D-030). Full entries (problem, solution, results with sources) are written from each README in Phase 2.1; until then only the summaries below may be used, and no metric appears without its source.

| Project | From its README | Repository remote |
|---|---|---|
| CI Doctor | A free, self-hosted AI agent that fixes failing GitHub Actions checks and proves the fix works before suggesting it: failed check, trim log, classify, reproduce in Docker, LLM patch, rerun tests; a passing fix opens a PR for a human to merge, a failing one feeds the new error back (at most 3 times), and a patch that deletes or skips tests is rejected. Its benchmark fix rate is still "TBD", so no result can be shown. | github.com/sanjay7978/ci-doctor |
| FileGuard | A privacy-first black box recorder for files on macOS: watches only chosen folders and rebuilds each file's story across renames and moves. Swift 6, SwiftUI and AppKit, FSEvents, SQLite with FTS5, CryptoKit. The README reports 242 automated tests and, with linked measurements, 0.08% CPU when idle and 74 to 85 MB while watching 20,000 files. macOS 15 or later on Apple silicon. | github.com/sanjay7978/FileGuard |
| VolEdge | Forecasting Nifty 50 volatility, comparing it with options-implied volatility and backtesting rule-based strategies with Indian trading costs. A research project that never places orders. | github.com/sanjay7978/voledge |
| DriveEase | A multi-branch vehicle rental database on MySQL 8 with business rules in stored functions, procedures, triggers and cursors, and a Flask front end. | github.com/sanjay7978/DriveEase |
| Interactive GUI for bottom-up parsing | LR-family and operator-precedence parsing, a compiler design lab project. | No remote |

Placement (D-029): CI Doctor in Selected work; FileGuard and VolEdge in More projects; DriveEase and the LR parsing GUI in Earlier work. CI Doctor shows no fix rate until its benchmark has one.

## Journey

Verified (2026-12-04):
- **Jul 2024:** joined B.Tech CSE at VIT Vellore
- **Jun 2026:** started DevPulse, now live on Vercel
- **Aug 2026:** Oracle OCI Generative AI Professional and the Machine Learning Specialization
- **Sep 2026:** started the Credit Risk Engine and the Kernel Log Analyzer
- **Oct 2026:** built Kelvin with a team of three, UDP AI Transfer and Smart Router
- **May 2028:** graduation (upcoming)

## Contact copy

- Previously approved headline: "Let's build something". To be rewritten in this site's plainer voice, with Sanjay's approval.
- Previously approved line: "Open to AI/ML engineering internships. The fastest way to reach me is email." It matches the AI-engineering positioning (D-028).

## Never use

- NIDS (network intrusion detection) and Power Splitter: no source exists for either (removed 2026-12-04).
- The phone number.
- The Oracle course presented as an internship.
- Links to the private repositories, until Sanjay makes them public.
- Any claim of open-source contributions or hackathon results without links.
