// The site assistant's "brain": no AI, just search. It looks up the visitor's question in the
// site's own text (assistant-index.json, made at build time by src/integrations/assistant-index.ts)
// and answers with the best-matching passage and a link to where it is on the site.

import MiniSearch, { type SearchResult } from 'minisearch';

export type Chunk = { url: string; page: string; heading: string; text: string; full?: boolean };
export type Answer = { text: string; links: { label: string; url: string }[]; offTopic?: boolean };

export const OFF_TOPIC = "I'm here to answer regarding the website.";

// Words that don't say what a question is about.
const STOP = new Set(
  `a an the and or but if of to in on at by for with from into about as is are was were be been being am do does did done
  have has had i me my we our you your yours he him his she her they them their it its this that these those there here
  what whats which who whom whose why how when where can could would should will shall may might must
  tell know explain give show find share please kindly help use using want need like let us any some all more most much many very
  just also really get got make made say says said see look looking thing things something anything
  today now currently current tomorrow yesterday time
  virendra singh tanwar tanwer mr sir site website page web hey hi hello ok okay yes no not`
    .split(/\s+/)
    .filter(Boolean),
);

// Plain-language words mapped to the words the site actually uses.
const SYNONYMS: [RegExp, string][] = [
  [/\b(contact|reach|email|e-mail|mail|hire|connect|message|talk to|get in touch|phone|number)\b/, 'contact email linkedin'],
  [/\b(job|jobs|work|works|working|role|position|company|companies|employer|career|experience|worked|designation)\b/, 'experience manager role'],
  [/\b(study|studied|degree|education|educated|qualification|college|university|masters|graduate|engineer)\b/, 'education psychology degree'],
  [/\b(certificate|certificates|certification|certifications|certified)\b/, 'certifications'],
  [/\b(course|courses|teach|teaches|teaching|udemy|class|classes|tutorial|learn seo)\b/, 'course udemy abcd'],
  [/\b(youtube|video|videos|channel|podcast|podcasts|vlog)\b/, 'youtube podcast mind marketing'],
  [/\b(where|location|located|live|lives|living|based|city|from)\b/, 'based ahmedabad'],
  [/\b(skill|skills|expertise|expert|good at|speciali[sz]e|strengths?)\b/, 'skills'],
  [/\b(tool|tools|software|stack)\b/, 'tools'],
  [/\b(meetup|meet up|event|events|community|after hours)\b/, 'seo after hours meetup community'],
  [/\b(app|apps|anura|building)\b/, 'anura'],
  [/\b(blog|blogs|article|articles|write up|writeup|writes|posts?)\b/, 'write up writing'],
  [/\b(training|trainer|speaker|speaking|talks?|collaborat\w*)\b/, 'training talks collaborations'],
];

const WHO = /\b(who|about)\b.*\b(virendra|singh|tanwar|tanwer|he|him|you|yourself|author|owner)\b|\b(introduce|introduction|bio|biography|profile)\b/;
const GREETING = /^(hi|hii+|hello|hey|namaste|good (morning|afternoon|evening)|yo|hola)\b[\s!.?]*$/;
const THANKS = /^(thanks?|thank you|thx|ty|great|cool|nice|awesome|ok(ay)?|got it)\b[\s\w!.]{0,20}$/;
const HELP = /\b(what can you do|how (does|do) (this|you) work|what do you know|what can i ask|what can you answer)\b/;
const PERSONAL = /\b(he|his|him|virendra|singh|tanwar|tanwer|you|your)\b/;
// Pages about Virendra himself (not articles or glossary).
const isProfile = (url: string) => !/^\/(write-up|glossary)\/./.test(url);

export const tokenize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\b(\p{L})(?:-(?=\p{L}\b))/gu, '$1') // E-E-A-T -> eeat
    .replace(/\b(\p{L})\.(?=\p{L}\b)/gu, '$1') // M.A. -> ma
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/[\s-]+/)
    .filter(Boolean);
const contentTerms = (s: string) => tokenize(s).filter((t) => !STOP.has(t) && t.length > 1);

export class SiteSearch {
  private index: MiniSearch<Chunk & { id: number }>;
  private chunks: Chunk[];

  constructor(chunks: Chunk[]) {
    this.chunks = chunks;
    this.index = new MiniSearch({
      fields: ['heading', 'text', 'page'],
      storeFields: [],
      tokenize,
      processTerm: (t) => (STOP.has(t) || t.length < 2 ? null : t),
      searchOptions: {
        boost: { heading: 3, page: 2.5 },
        prefix: (t) => t.length > 3,
        fuzzy: (t) => (t.length > 5 ? 0.15 : false),
        combineWith: 'OR',
      },
    });
    this.index.addAll(chunks.map((c, id) => ({ ...c, id })));
  }

  answer(question: string): Answer {
    const q = question.toLowerCase().replace(/[’']/g, "'").trim();
    const words = tokenize(q);

    if (!words.length) return { text: OFF_TOPIC, links: [], offTopic: true };
    if (GREETING.test(q)) return { text: 'Hi! Ask me anything about Virendra, his work, or the articles and glossary on this site.', links: [] };
    if (THANKS.test(q) && words.length <= 4) return { text: "You're welcome! Ask me anything else about Virendra or this site.", links: [] };
    if (HELP.test(q)) {
      return {
        text: 'I can answer questions using what is on this website: who Virendra is, his experience, skills, course, videos and how to contact him, plus the topics in his Write Up articles and the SEO glossary. Try "What is E-E-A-T?" or "How can I contact him?"',
        links: [],
      };
    }

    const terms = contentTerms(q);
    const extra = SYNONYMS.filter(([re]) => re.test(q)).map(([, add]) => add);

    // "Who is Virendra?" and friends have no topic words; answer with the profile.
    if (!terms.length || (WHO.test(q) && terms.every((t) => /^(who|about|author|owner|introduce|introduction|bio|biography|profile|person|man)$/.test(t)))) {
      if (WHO.test(q) || PERSONAL.test(q)) return this.profile();
      return { text: OFF_TOPIC, links: [], offTopic: true };
    }

    // Questions about Virendra himself: look in the profile pages first, using the plain-language synonyms.
    if (PERSONAL.test(q) && extra.length) {
      const own = this.index.search([...terms, ...extra].join(' '), { filter: (r) => isProfile(this.chunks[r.id as number].url) });
      if (own.length) return this.compose(own, [...terms, ...extra.join(' ').split(' ')]);
    }
    if (WHO.test(q) && terms.length <= 2 && PERSONAL.test(q)) return this.profile();

    // Need most of the question's own words (or a matched synonym) to be found in one section.
    // "What is X?" questions lean towards the glossary's definitions.
    const define = /^(what('s| is| are| does)|define|meaning of|explain)\b/.test(q);
    const results = this.index.search(terms.join(' '), {
      boostDocument: (id) => (define && this.chunks[id as number].url.startsWith('/glossary/') ? 1.6 : 1),
    });
    const need = terms.length <= 1 ? 1 : terms.length === 2 ? 2 : Math.ceil(terms.length * 0.6);
    const termSet = new Set(terms);
    const covers = (r: SearchResult) => {
      const hit = new Set(r.queryTerms.filter((t) => termSet.has(t)));
      return hit.size >= need;
    };
    const good = results.filter(covers);
    if (!good.length) return { text: OFF_TOPIC, links: [], offTopic: true };
    return this.compose(good, terms);
  }

  /** "Who is Virendra?" */
  private profile(): Answer {
    const id = this.chunks.findIndex((c) => c.heading.startsWith('Who is'));
    if (id < 0) return { text: OFF_TOPIC, links: [], offTopic: true };
    const c = this.chunks[id];
    return { text: c.text, links: [{ label: 'About Virendra', url: c.url }] };
  }

  private compose(results: SearchResult[], terms: string[]): Answer {
    const best = this.chunks[results[0].id as number];
    const label = (c: Chunk) => (isProfile(c.url) && c.heading.length < 60 && c.heading !== c.page ? `${c.page}: ${c.heading.replace(/[.:]$/, '')}` : c.page);
    const links = [{ label: label(best), url: best.url }];
    // One more place to read, from a different page, if it is a close match.
    const other = results.slice(1).find((r) => {
      const c = this.chunks[r.id as number];
      return c.url.split('#')[0] !== best.url.split('#')[0] && r.score > results[0].score * 0.6;
    });
    if (other) {
      const c = this.chunks[other.id as number];
      links.push({ label: label(c), url: c.url });
    }
    let text = excerpt(best.text, terms);
    // A short section (an intro line before a list of sub-headings) borrows the sections after it.
    const id = results[0].id as number;
    for (let i = id + 1; text.length < 200 && i < this.chunks.length && this.chunks[i].url.split('#')[0] === best.url.split('#')[0]; i++) {
      const next = `${this.chunks[i].heading.replace(/^\P{L}+/u, '')}: ${this.chunks[i].text}`;
      if (text.length + next.length > 480) break;
      text += ' ' + next;
    }
    // On profile pages the heading often carries the fact (e.g. the degree above a list of certificates).
    if (!best.full && isProfile(best.url) && best.heading !== best.page && !/[?]/.test(best.heading) && !text.includes(best.heading)) {
      text = `${best.heading.replace(/[.:]$/, '')}. ${text}`;
    }
    return { text, links };
  }
}

/** The most relevant two or three sentences of a section. */
export function excerpt(text: string, terms: string[], max = 420): string {
  if (text.length <= max) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g)?.map((s) => s.trim()) ?? [text];
  const want = terms.map((t) => t.toLowerCase()).filter((t) => t.length > 2);
  const scoreOf = (s: string) => want.reduce((n, t) => n + (s.toLowerCase().includes(t) ? 1 : 0), 0);
  let start = 0;
  let top = -1;
  sentences.forEach((s, i) => {
    const sc = scoreOf(s) - i * 0.01; // earlier wins a tie
    if (sc > top) {
      top = sc;
      start = i;
    }
  });
  let out = '';
  for (let i = start; i < sentences.length && (out + ' ' + sentences[i]).length <= max; i++) out += (out ? ' ' : '') + sentences[i];
  if (!out) out = sentences[start].slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
  // A sentence that introduces a list ("five dimensions:") needs some of the list after it.
  const next = sentences.slice(start).join(' ').slice(out.length).trim();
  if (/:\s*$/.test(out) && next) out += ' ' + next.slice(0, max).replace(/\s+\S*$/, '') + '…';
  return out;
}
