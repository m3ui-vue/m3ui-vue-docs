// Course content for Margin: lessons (paragraphs, formulas and the interactive piece each one embeds), flashcard
// decks and the automata exercise's test words. Plain data, so the views stay about layout.
import type { ProofStep } from '@m3ui-vue/m3ui-vue/math'

export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'tex'; tex: string; caption?: string }
  | { kind: 'widget'; widget: 'parabola' | 'unit-circle' | 'proof' | 'periodic' }
  | { kind: 'tip'; text: string }

export interface Lesson {
  id: string
  unit: string
  title: string
  minutes: number
  icon: string
  blocks: Block[]
}

export const lessons: Lesson[] = [
  {
    id: 'quadratics',
    unit: 'Algebra',
    title: 'Quadratic functions',
    minutes: 12,
    icon: 'show_chart',
    blocks: [
      { kind: 'p', text: 'A quadratic function has the form below. Its graph is a parabola: it opens upwards when a is positive and downwards when a is negative.' },
      { kind: 'tex', tex: 'f(x) = ax^2 + bx + c' },
      { kind: 'p', text: 'Completing the square gives the vertex form, where (h, k) is the turning point of the curve.' },
      { kind: 'tex', tex: 'f(x) = a(x - h)^2 + k, \\qquad h = -\\frac{b}{2a}' },
      { kind: 'widget', widget: 'parabola' },
      { kind: 'p', text: 'The roots are where the parabola meets the x axis. The discriminant b² − 4ac tells you how many there are before you compute them.' },
      { kind: 'tex', tex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}', caption: 'The quadratic formula' },
      { kind: 'tip', text: 'Move the sliders until the discriminant is zero: the vertex sits exactly on the axis.' },
    ],
  },
  {
    id: 'unit-circle',
    unit: 'Trigonometry',
    title: 'The unit circle',
    minutes: 10,
    icon: 'radio_button_unchecked',
    blocks: [
      { kind: 'p', text: 'On a circle of radius 1, the point at angle θ from the positive x axis has coordinates (cos θ, sin θ). Every identity of basic trigonometry can be read off this picture.' },
      { kind: 'widget', widget: 'unit-circle' },
      { kind: 'p', text: 'Because the point is on the circle, Pythagoras gives the most used identity of all:' },
      { kind: 'tex', tex: '\\sin^2\\theta + \\cos^2\\theta = 1' },
      { kind: 'p', text: 'Tangent is the slope of the radius, so it is undefined at 90° and 270°, where the radius is vertical.' },
      { kind: 'tex', tex: '\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}' },
      { kind: 'tip', text: 'Drag the point to 30°, 45° and 60°: the exact values appear next to the decimals.' },
    ],
  },
  {
    id: 'sqrt2',
    unit: 'Proof',
    title: '√2 is irrational',
    minutes: 8,
    icon: 'format_list_numbered',
    blocks: [
      { kind: 'p', text: 'A classic proof by contradiction, known since ancient Greece. Assume the opposite of what you want to show and follow it until something impossible happens.' },
      { kind: 'widget', widget: 'proof' },
      { kind: 'tip', text: 'Reveal one step at a time and try to say the next one before you see it.' },
    ],
  },
  {
    id: 'periodic',
    unit: 'Chemistry',
    title: 'Reading the periodic table',
    minutes: 9,
    icon: 'science',
    blocks: [
      { kind: 'p', text: 'Elements are ordered by atomic number, the number of protons. Rows are periods: every element in one fills the same outer electron shell. Columns are groups: elements in one behave alike because they have the same number of outer electrons.' },
      { kind: 'widget', widget: 'periodic' },
      { kind: 'p', text: 'Electronegativity, how strongly an atom pulls on shared electrons, grows towards the top right (fluorine is the strongest) and shrinks towards the bottom left.' },
      { kind: 'tip', text: 'Switch the coloring to electronegativity and then to atomic radius: the two trends run in opposite directions.' },
    ],
  },
]

export const sqrt2Proof: ProofStep[] = [
  { tex: '\\sqrt{2} = \\frac{p}{q}', reason: 'Assume it is rational, with p and q whole numbers sharing no factor' },
  { tex: '2 = \\frac{p^2}{q^2} \\Rightarrow p^2 = 2q^2', reason: 'Square both sides and multiply by q²' },
  { text: 'p² is even, so p is even: p = 2k', reason: 'The square of an odd number is odd',
    substeps: [{ tex: '(2m+1)^2 = 4m^2 + 4m + 1', reason: 'Always odd' }] },
  { tex: '4k^2 = 2q^2 \\Rightarrow q^2 = 2k^2', reason: 'Substitute p = 2k' },
  { text: 'q² is even, so q is even', reason: 'Same argument as for p' },
  { text: 'p and q are both even: they share the factor 2', reason: 'This contradicts the assumption, so √2 is not rational ∎' },
]

export interface Card {
  id: string
  front: string
  back: string
  /** Typeset the back with KaTeX */
  tex?: boolean
}
export interface Deck {
  id: string
  title: string
  icon: string
  color: 'primary' | 'secondary' | 'tertiary'
  cards: Card[]
}

export const decks: Deck[] = [
  {
    id: 'trig',
    title: 'Trig identities',
    icon: 'change_history',
    color: 'primary',
    cards: [
      { id: 't1', front: 'sin² θ + cos² θ', back: '1', tex: false },
      { id: 't2', front: 'tan θ', back: '\\frac{\\sin\\theta}{\\cos\\theta}', tex: true },
      { id: 't3', front: 'sin 2θ', back: '2\\sin\\theta\\cos\\theta', tex: true },
      { id: 't4', front: 'cos 2θ', back: '\\cos^2\\theta - \\sin^2\\theta', tex: true },
      { id: 't5', front: 'sin 30°', back: '\\frac{1}{2}', tex: true },
      { id: 't6', front: 'cos 45°', back: '\\frac{\\sqrt{2}}{2}', tex: true },
      { id: 't7', front: '1 + tan² θ', back: '\\sec^2\\theta', tex: true },
    ],
  },
  {
    id: 'elements',
    title: 'Element symbols',
    icon: 'science',
    color: 'tertiary',
    cards: [
      { id: 'e1', front: 'Na', back: 'Sodium, from the Latin natrium' },
      { id: 'e2', front: 'Fe', back: 'Iron, from the Latin ferrum' },
      { id: 'e3', front: 'Au', back: 'Gold, from the Latin aurum' },
      { id: 'e4', front: 'K', back: 'Potassium, from the Latin kalium' },
      { id: 'e5', front: 'Pb', back: 'Lead, from the Latin plumbum' },
      { id: 'e6', front: 'Hg', back: 'Mercury, from the Greek hydrargyrum, “liquid silver”' },
      { id: 'e7', front: 'W', back: 'Tungsten, from its German name Wolfram' },
    ],
  },
  {
    id: 'logic',
    title: 'Logic and automata',
    icon: 'conversion_path',
    color: 'secondary',
    cards: [
      { id: 'l1', front: 'DFA', back: 'Deterministic finite automaton: exactly one move per state and symbol' },
      { id: 'l2', front: 'NFA', back: 'Nondeterministic: any number of moves per state and symbol, ε-moves allowed' },
      { id: 'l3', front: 'Subset construction', back: 'Turns an NFA into a DFA whose states are sets of NFA states' },
      { id: 'l4', front: 'De Morgan', back: '¬(p ∧ q) ≡ ¬p ∨ ¬q' },
      { id: 'l5', front: 'Contrapositive of p → q', back: '¬q → ¬p, always equivalent' },
      { id: 'l6', front: 'Regular language', back: 'One accepted by some finite automaton' },
    ],
  },
]

/** The automata exercise: binary strings that end in 01 */
export const automatonTask = {
  title: 'Strings that end in 01',
  text: 'Build a finite automaton over {0, 1} that accepts exactly the strings ending in 01. Add states, drag transitions between them, mark the accepting ones, then check it against the test words.',
  tests: ['01', '101', '001', '1101', '0', '1', '10', '011', '0110', ''],
  answer: (w: string) => w.endsWith('01'),
}
