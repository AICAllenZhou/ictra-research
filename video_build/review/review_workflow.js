export const meta = {
  name: 'waicy-video-review',
  description: 'Score one version of the ICTRA videos against the WAICY rubric, fact-check every claim, and plan the next version',
  phases: [{title: 'Judge'}, {title: 'Fact-check'}, {title: 'Compare'}, {title: 'Plan'}],
}

const A = args
const V = A.version
const PK = A.packet
const SB = PK + '\\storyboard.md'

const JUDGE = {type: 'object', properties: {
  scores: {type: 'array', items: {type: 'object', properties: {
    criterion: {type: 'string'}, score: {type: 'number'}, max: {type: 'number'}, band: {type: 'string'},
    evidence: {type: 'string'}, gaps: {type: 'array', items: {type: 'string'}}},
    required: ['criterion', 'score', 'max', 'band', 'evidence', 'gaps']}},
  total: {type: 'number'},
  strengths: {type: 'array', items: {type: 'string'}},
  fixes: {type: 'array', items: {type: 'object', properties: {
    criterion: {type: 'string'}, change: {type: 'string'}, where: {type: 'string'}, expected_gain: {type: 'number'}},
    required: ['criterion', 'change', 'where', 'expected_gain']}},
  confusions: {type: 'array', items: {type: 'string'}}},
  required: ['scores', 'total', 'strengths', 'fixes', 'confusions']}

const FACT = {type: 'object', properties: {
  claims: {type: 'array', items: {type: 'object', properties: {
    where: {type: 'string'}, claim: {type: 'string'},
    status: {type: 'string', enum: ['verified', 'wrong', 'unsupported', 'misleading', 'imprecise']},
    source: {type: 'string'}, fix: {type: 'string'}},
    required: ['where', 'claim', 'status', 'source', 'fix']}},
  style_issues: {type: 'array', items: {type: 'string'}},
  summary: {type: 'string'}},
  required: ['claims', 'style_issues', 'summary']}

const COMPARE = {type: 'object', properties: {
  criteria: {type: 'array', items: {type: 'object', properties: {
    criterion: {type: 'string'}, better: {type: 'string', enum: ['new', 'old', 'same']}, why: {type: 'string'}},
    required: ['criterion', 'better', 'why']}},
  overall: {type: 'string', enum: ['new', 'old', 'same']},
  regressions: {type: 'array', items: {type: 'string'}}},
  required: ['criteria', 'overall', 'regressions']}

const PLAN = {type: 'object', properties: {
  items: {type: 'array', items: {type: 'object', properties: {
    id: {type: 'string'}, priority: {type: 'number'}, criterion: {type: 'string'}, change: {type: 'string'},
    where: {type: 'string'}, exact_text: {type: 'string'}, seconds_delta: {type: 'number'}, why: {type: 'string'},
    sources: {type: 'string'}},
    required: ['id', 'priority', 'criterion', 'change', 'where', 'exact_text', 'seconds_delta', 'why', 'sources']}},
  keep: {type: 'array', items: {type: 'string'}},
  notes: {type: 'string'}},
  required: ['items', 'keep', 'notes']}

const CONSTRAINTS = `Production constraints (fixes must respect them): no new recordings of the students (existing footage can be trimmed, reordered or dropped, and the team has some unused takes); a synthetic narrator voice may add short factual lines but should be used sparingly; on-screen graphics, text, diagrams and animation can be added or changed freely; both videos together must stay at or under 6:30 (now ${A.total}); every number must come from the team's own results or a cited published source; no em dashes in on-screen text or captions. ${A.known || ''}`

const PERSONAS = [
  ['ai_researcher', 'an AI and machine-learning researcher who has judged student AI competitions. You care whether the AI is real and well explained (data, features, model, training, evaluation, the Five Big Ideas), and whether the technical claims are rigorous.'],
  ['clinician', 'a clinician and health-technology researcher in epilepsy monitoring. You care whether the problem is real and important, whether the claims are clinically honest, whether ethics, safety and unintended consequences are handled, and whether the outcome would matter to patients and caregivers.'],
  ['educator', 'a high-school teacher and experienced general judge who is not an AI specialist. You care whether a non-expert can follow the story, whether visuals and sound design help understanding, whether the team clearly separates its own work from the work of others, and whether the idea feels fresh.'],
  ['head_judge', 'the head judge who calibrates the panel. You have seen hundreds of WAICY entries and score relative to the international finals, where the best high-school AI Showcase projects in the world compete. You are the strictest judge on the panel.'],
]

function judgePrompt(lens) {
  return `You are a judge for the WAICY 2026 AI Showcase track (High School group). Score the team ICTRA's two submission videos (a Presentation Video, then a Demo Video) against the official rubric.

Read first:
- The rubric: ${A.rubric}
- The storyboard of version ${V}: ${SB}. It gives the segment order and timing, who speaks, the exact words spoken (the burned-in captions show the same words), and two stills per segment.
Then open EVERY still listed in the storyboard with the Read tool (JPEG frames of the rendered video at 1440x810). You cannot play the videos; the spoken words plus the stills are the whole content. Graphics animate in over each segment; the second still of a segment shows its end state.

Judging rules:
- Be objective and strict. For each criterion give an integer inside the band whose descriptor the videos fully meet, with evidence cited by segment id (for example "D3"). If the evidence is partial, use the lower band. Do not reward polish that does not address the descriptor. A score in the Outstanding band must meet every part of that descriptor.
- Do NOT judge accents, pronunciation, voice quality, speaking pace or delivery style; the team lead has ruled these out. For Presentation and Communication judge only the structure, clarity, concision and logic of what is said and shown. There is no live Q&A here; do not penalise its absence.
- Judge only what a judge would see in these two videos; you do not have the project's code or report.
- Your lens: you are ${lens} Score ALL seven criteria anyway.

Then give the most valuable fixes (at most 6), each tied to a criterion, with the points you expect it to gain. ${CONSTRAINTS}
Also list "confusions": moments where you, as a judge, were confused, unconvinced or bored, with the segment id.
Return scores for exactly these criteria in this order: Artificial Intelligence (/25), Technical Skills (/25), Problem Statement (/10), Design (/10), AI Ethics (/10), Presentation and Communication (/10), Originality & Creativity (/10). total = the sum.`
}

function factPrompt(comp, file) {
  return `You are the fact-checker for the ICTRA team's WAICY submission videos, version ${V}. Every number and factual claim a viewer sees or hears in the ${comp} video must trace to a source and be stated correctly. Do not modify any file.

Inputs:
- Storyboard (spoken words per segment, and stills): ${SB}. Check only the "${comp} video" section; open its stills to see what actually renders on screen.
- Source of the on-screen text and graphics: ${A.vb}\\motion\\src\\scenes\\${file} (every literal string and number that renders), plus ${A.vb}\\motion\\src\\lib.tsx and ${A.vb}\\motion\\src\\Film.tsx for shared labels. Synthetic narrator lines are the vo(...) calls in ${A.vb}\\build.py.
- Project results, the source of truth (read only): ${A.main}\\results\\locked_test\\RESULTS.md, ${A.main}\\results\\ITERATION_LOG.md, ${A.main}\\docs\\PREREGISTRATION.md, ${A.main}\\docs\\PLAN.md, ${A.main}\\README.md, other files under ${A.main}\\results\\ as needed, and ${A.main}\\website\\ (the published site and its data). ${A.repo} is the same project on the video branch.
- External citations (death statistics, monitoring bed counts, published detector numbers, studies) may be checked on the web.

For every claim give: where (segment id, spoken or on-screen), the claim, the status (verified / wrong / unsupported / misleading / imprecise), the source (file and line, or URL), and the exact fix if it is not verified. Be precise: rounding must be right; "per day" must mean per 24 hours; comparisons must compare like with like (same metric, same kind of data and seizure types) or say plainly that they do not; nothing may overstate (no superlative the source does not support). Also list style issues: em dashes in on-screen text, spelling, numbers that disagree between the two videos or between speech and screen.`
}

phase('Judge')
const judgeP = parallel(PERSONAS.map(([key, lens]) => () =>
  agent(judgePrompt(lens), {label: `judge:${key}`, phase: 'Judge', schema: JUDGE}).then(r => r && ({key, ...r}))))
const factP = parallel([['Presentation', 'pres.tsx'], ['Demo', 'demo.tsx']].map(([comp, file]) => () =>
  agent(factPrompt(comp, file), {label: `facts:${comp}`, phase: 'Fact-check', schema: FACT}).then(r => r && ({comp, ...r}))))
const compareP = A.prev ? agent(`Compare two versions of the ICTRA team's WAICY 2026 AI Showcase videos: the previous version ${A.prev.version} (storyboard ${A.prev.packet}\\storyboard.md) and the new version ${V} (storyboard ${SB}). The rubric is ${A.rubric}. Read both storyboards fully, then open the stills of every segment whose words, timing or position differ, in both versions, plus any other stills you need. Changes made in the new version (as intended by the editor): ${A.changes || 'not stated'}.
For each of the seven rubric criteria say whether the new version is better ("new"), worse ("old") or the same, and why. List every regression: anything that got worse, a new confusion, lost information, a broken transition, text that is cut off or overlaps, or timing over budget (both videos together must be at most 6:30). Do not judge accent or delivery. Be objective: "same" is correct when a change does not affect a criterion.`, {label: 'compare', phase: 'Compare', schema: COMPARE}) : Promise.resolve(null)

const [judges, facts, compare] = await Promise.all([judgeP, factP, compareP])
const J = judges.filter(Boolean), F = facts.filter(Boolean)
const names = ['Artificial Intelligence', 'Technical Skills', 'Problem Statement', 'Design', 'AI Ethics', 'Presentation and Communication', 'Originality & Creativity']
const perCrit = names.map((n, i) => ({criterion: n, mean: J.length ? Math.round(10 * J.reduce((s, j) => s + (j.scores[i] ? j.scores[i].score : 0), 0) / J.length) / 10 : null}))
const mean = J.length ? Math.round(10 * J.reduce((s, j) => s + j.total, 0) / J.length) / 10 : null
log(`${V}: panel mean ${mean}/100 (${J.map(j => j.key + ' ' + j.total).join(', ')})`)
const bad = F.flatMap(f => f.claims.filter(c => c.status !== 'verified').map(c => ({video: f.comp, ...c})))
log(`fact-check: ${bad.length} claims not verified`)

phase('Plan')
const plan = await agent(`You turn a judging panel's findings into the change plan for the next version of the ICTRA team's WAICY 2026 AI Showcase videos. Version just judged: ${V}, panel mean ${mean}/100.

Panel (4 judges; scores, gaps, fixes, confusions): ${JSON.stringify(J)}
Fact-check, claims that are not verified: ${JSON.stringify(bad)}
Fact-check style issues: ${JSON.stringify(F.map(f => ({video: f.comp, style: f.style_issues})))}
Comparison with the previous version: ${compare ? JSON.stringify(compare) : 'none (first round)'}
History of versions and earlier plans (do not re-propose something already tried and judged worse; do not flip-flop): ${A.history}

Read to ground the plan: the storyboard ${SB}; the scene code ${A.vb}\\motion\\src\\scenes\\pres.tsx and demo.tsx (what is on screen and how it animates); ${A.vb}\\build.py (segment list, cuts, synthetic narration); the transcripts of every student recording including unused takes in ${A.transcripts} (faster-whisper JSON per clip; the first characters of each file name match a clip in C:\\Users\\allen\\Documents\\Projects\\ICTRA\\videos); and the project results (${A.main}\\results\\locked_test\\RESULTS.md, ${A.main}\\results\\ITERATION_LOG.md, ${A.main}\\docs\\PREREGISTRATION.md). Do not modify any file.

Write a plan of at most 6 changes for the next version, ordered by expected rubric gain divided by effort and risk. Rules:
1. Every fact-check item that is wrong, misleading or unsupported comes first, with the exact corrected wording (spoken words in student recordings cannot be changed; they can only be cut, or corrected with on-screen text or a short narrator line).
2. Only feasible changes. ${CONSTRAINTS}
3. Every change names where (segment id and file), exactly what (for new or changed on-screen text or narration give the exact final wording in exact_text; for graphics describe layout and content precisely), the seconds added or removed, the rubric criterion it serves and why, and the source file for every new number.
4. Prefer changes that several judges asked for independently. Ignore advice about accent, voice or delivery. A change must not undo something the judges praised.
Also list what must be kept (what the judges praised), so the next version does not break it.`, {label: 'synthesise', phase: 'Plan', schema: PLAN})

return {version: V, mean, perCrit, totals: J.map(j => ({key: j.key, total: j.total})), judges: J, facts: F, notVerified: bad, compare, plan}
