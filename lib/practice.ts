// Practice mode: rehearse a hard appointment. Fixed scenarios, no AI, so it works offline and is testable.
export type Quality = "strong" | "ok" | "weak";
export type Option = { text: string; q: Quality; why: string };
export type Round = { doctor: string; options: Option[] };
export type Scenario = { id: string; title: string; blurb: string; rounds: Round[] };

const o = (text: string, q: Quality, why: string): Option => ({ text, q, why });

export const SCENARIOS: Scenario[] = [
  {
    id: "normal", title: "\"It's just normal period pain\"", blurb: "You have had painful periods for years. The doctor waves it off.",
    rounds: [
      { doctor: "Lots of girls have painful periods. It's completely normal.", options: [
        o("Okay, sorry to bother you.", "weak", "Apologising hands the conversation back. You are allowed to be here."),
        o("I understand it is common. But this pain makes me miss school. Can we look at why it is this severe?", "strong", "It agrees with what is true, then names the real impact and asks a clear question."),
        o("It really hurts, though.", "ok", "Honest, but it gives the doctor nothing to act on. Add what it stops you doing."),
      ] },
      { doctor: "Just take ibuprofen and come back if it gets worse.", options: [
        o("I have taken ibuprofen for months and it only helps a little. Here is my log. What else can we try?", "strong", "Facts, evidence, and a request for the next step."),
        o("Alright, thanks.", "weak", "Leaves without a plan or a way to know when to return."),
        o("Is there a stronger medicine?", "ok", "A fair question, but the log and what you already tried make it stronger."),
      ] },
      { doctor: "I don't think we need any tests right now.", options: [
        o("Are you sure?", "ok", "It shows doubt, but it is easy to answer with one word."),
        o("Fine, I will leave it.", "weak", "Drops the request. You can ask for the decision to be written down instead."),
        o("Could you note in my chart that I asked about tests, and your reason for not doing them?", "strong", "Calm, respectful, and it creates a record without a fight."),
      ] },
    ],
  },
  {
    id: "stress", title: "\"It's probably stress\"", blurb: "You have tired, aching days that follow your cycle. The doctor blames stress.",
    rounds: [
      { doctor: "You are young and busy. I think it is stress.", options: [
        o("Maybe you are right.", "weak", "Accepts an answer before anything has been checked."),
        o("Stress can play a part. In my log these symptoms follow my cycle. Can we rule out other causes?", "strong", "Shares a real pattern and asks to check other causes."),
        o("I do not feel stressed.", "ok", "It disagrees, but a pattern from your log is stronger than a feeling."),
      ] },
      { doctor: "Let's wait and see how you feel in six months.", options: [
        o("That is a long time.", "ok", "True, but it does not suggest anything else."),
        o("Could we book a follow-up in six to eight weeks, and can you tell me which signs mean I should come sooner?", "strong", "A shorter follow-up and clear warning signs make waiting safe."),
        o("Okay.", "weak", "Six months of symptoms with no plan."),
      ] },
      { doctor: "I don't think you need a specialist.", options: [
        o("I would like a referral to a gynecologist. If you decline, could you write down your reasons?", "strong", "Clear request, respectful, and a record if the answer is no."),
        o("Can I ask someone else?", "ok", "A second opinion is your right, but ask for the referral first."),
        o("I will not ask again.", "weak", "Gives up. Many people need to ask more than once."),
      ] },
    ],
  },
  {
    id: "rushed", title: "The rushed visit", blurb: "You have only a few minutes. Use them well.",
    rounds: [
      { doctor: "We only have a few minutes today.", options: [
        o("I have prepared a one-page summary. May I give it to you so we use the time well?", "strong", "Saves time and puts your evidence in their hands."),
        o("Sorry, I will be quick.", "weak", "Shrinks your concern before you start."),
        o("I have a lot to say.", "ok", "Honest, but it makes the visit longer, not clearer."),
      ] },
      { doctor: "So, what brings you in today?", options: [
        o("Mostly pain, I think. And I am tired.", "weak", "Vague words lead to vague answers."),
        o("Three things: pelvic pain on the left near my period, missed school days, and ibuprofen is not enough.", "strong", "Short, specific, and ordered so nothing is missed."),
        o("My periods hurt a lot and it is getting worse.", "ok", "Clear, but numbers and impact would help."),
      ] },
      { doctor: "Do you have any questions?", options: [
        o("Not really.", "weak", "This is your chance. A prepared question is worth asking."),
        o("What could be causing this, which tests would help, and when should I come back?", "strong", "Three questions that lead to a plan."),
        o("Should I be worried?", "ok", "Natural, but a more specific question gets a more useful answer."),
      ] },
    ],
  },
];

export const POINTS: Record<Quality, number> = { strong: 2, ok: 1, weak: 0 };

export function score(choices: Quality[]): number { return choices.reduce((a, q) => a + POINTS[q], 0); }
export const maxScore = (s: Scenario) => s.rounds.length * 2;

export function verdict(points: number, max: number): { title: string; text: string } {
  const f = max ? points / max : 0;
  if (f >= 0.84) return { title: "Ready to be heard", text: "You were clear, calm and specific. That is what gets a plan." };
  if (f >= 0.5) return { title: "Getting there", text: "Good instincts. Add your facts and ask for the next step each time." };
  return { title: "Keep practising", text: "Try the strong lines out loud. They feel odd at first, then natural." };
}

export function strongLines(s: Scenario): string[] {
  return s.rounds.map((r) => r.options.find((x) => x.q === "strong")!.text);
}
