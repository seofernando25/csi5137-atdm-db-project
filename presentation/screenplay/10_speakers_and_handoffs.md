# Speakers and handoffs

Three people, one argument. This file decides who owns what, how the talk passes from
one speaker to the next without anyone announcing it, and how to speak the script without
sounding like you are reading it.

## 1. Roles

The parts are cast by subject, not by slide count. Each person owns what they can answer
best in Q&A.

| Speaker | Owns | Register | Q&A owner for |
|---|---|---|---|
| **A** | The opening vote, the oracle problem, metamorphic testing, CODDTest | Dry, sets puzzles, lets the room think | Oracles in general, CODDTest, "is this just differential testing?" |
| **B** | DDLCheck, Radar, the live demo | Hands-on, the one who runs things, likes the error messages | Schemas, metadata, indexes, the demo, the setup |
| **C** | Transactions, WriteCheck, the Troc disclosure, the ending | Careful and visual, slows down for the hard part | Isolation, serializability, Troc vs WriteCheck |

Put whoever is most comfortable in silence on C: the twins (S23) and the ending (S26)
both need someone who can stand still and not fill a pause.

**Names.** Replace A/B/C with first names in `04_script.md` once cast. Nobody introduces
the next person by name during the talk. Names go on the title slide (S03), all three
together, and that is enough.

## 2. Handoffs

There are only two handoffs (H1, H2), plus the class question that C leads (S25). No one
says "and now X will talk about Y". Each handoff uses an **object** that stays on screen
across the change of speaker, and the incoming speaker's first sentence **picks up that
object**, not the previous speaker.

### H1 · A → B · 06:00 · "the table nobody touched"

- **On screen:** the one-row table from CODDTest's example stays where it is. B clicks,
  and the table rises off the page to show a stack of cards under it (its build history),
  still blank.
- **A's last line** is a fact (CODDTest's results), not a pointer: "…partly because
  that's where they started looking." A steps back half a pace and hands over the clicker
  during the sentence, not after it.
- **B's first line** is about the object: "Every example so far had the table created
  once and then left alone."
- **Why it works:** the subject moves from the query to the table under the query, which
  is a physical move the audience can see. There is no gap to announce.

### H2 · B → C · 11:50 · "the clock"

- **On screen:** after Radar's numbers, the row of icons comes back (pencil, crane,
  index tab) and a fourth icon, a clock, drops in. C clicks it.
- **B's last line** is Radar's head-to-head result, which ends B's material.
- **C's first line:** "Everything so far happened one query at a time."
- **Why it works:** the clock arriving makes the change of subject visible before anyone
  speaks. C's line explains the icon, and the icon introduces C.

### S25 · C → the class · 16:30 · "the fifth slot"

- **On screen:** the four icons and an empty fifth slot, outlined in blue.
- **C asks a real question and waits for 5 full seconds.** Take one answer and say one
  honest sentence back: "Yeah, that'd work: you'd compare X with and without Y" if it
  fits, or "Hm, I think that one can legitimately change the answer, because…" if it
  doesn't.
- **Fallback if the room is quiet:** "We argued about this one. The order you insert the
  rows in. Unless the query asks for an order, it shouldn't change what you get back."

### Moments where the other two speakers matter

- **While someone else is talking**, the other two stand still, off to the side, facing
  the screen or the speaker. No phones, no notes, no whispering.
- **S14 (the demo):** A stands nearest the laptop with the fallback video queued. If B
  says "let's see the recording", A clicks without saying anything.
- **S15 (the vote payoff):** B looks at the room when saying "if you voted right…". A,
  who ran the vote, can nod. That one look connects the two halves better than any line.

## 3. How to speak this script

The lines in `04_script.md` are **written to be said**, but they are a draft of your own
words, not a text to recite. The professor will hear the difference.

1. **Learn the beats, not the sentences.** Each scene has a "Beats" line (three to five
   points in order). Rehearse from that. Use the suggested lines only to find phrasings
   you like.
2. **Must-say lines (◆) are exact.** They carry a fact (a number, the Troc disclosure,
   the root cause the paper gives). Say them as written. Everything else can change.
3. **Rehearse out loud, three times, with a timer**, at the checkpoints in
   `02_timing.md`. After the second run, cross out every suggested line you never
   actually say. Those lines were ours, not yours.
4. **Allowed and encouraged:** "um" once or twice, restarting a sentence, "actually",
   "basically", pointing at the screen, looking at the slide while it builds.
5. **Not allowed:** reading from a phone or paper, reading the slide aloud, apologising
   for the time, "as you can see", "moving on", "to summarise".
6. **Pauses are scripted** where the timing table counts them (the vote, S22's two
   seconds, the twins, the class question). Anywhere else, if you lose your place, look
   at the screen. The slide shows what you are explaining, so it doubles as your
   prompt.
