---
title: "No Light, but Rather Darkness Visible"
subtitle: "The mass of dumps"
author: Sofía Celi
usemathjax: true
tags:
  - notes
---

  <blockquote class="blog-epigraph">
    <p>Fiery the angels fell; deep thunder rolled around their shores; burning with the fires of Urizen.<br>
    And the Angel of Science and Art cried aloud into the sleepless night:<br>
    &ldquo;Why trembles honesty, and like a murderer why seeks he refuge from the light of human eyes? Must the generous tremble &amp; leave his joy, to the idle: to the pestilence! That mock him? Who commanded this? What God! What Angel!&rdquo;</p>
    <cite>&mdash; adapted from William Blake, <a href="https://en.wikisource.org/wiki/America_a_Prophecy"><em>America: A Prophecy</em></a> &amp; <a href="https://en.wikisource.org/wiki/Visions_of_the_Daughters_of_Albion"><em>Visions of the Daughters of Albion</em></a> (via <a href="https://en.wikipedia.org/wiki/Blade_Runner"><em>Blade Runner</em></a>)</cite>
  </blockquote>

As many in the community know by now, one of the AI labs released yesterday (yes, during the Christmas season) a [dump of cryptography notes](https://github.com/anthropics/crypto-notes).
The purpose of the dump remains unclear, and I can only speculate about what they are for and why they even exist.
Truth is that, more than anything, these dumps seem part of a PR machine created to justify the existence of labs with access to unreleased parts of AI, which by any metric have resulted in a huge burning of both [cash](https://www.sequoiacap.com/article/ais-600b-question/) and [the environment](https://www.iea.org/reports/energy-and-ai), and my guess is that they have yet to justify their creation.

For what reason and under what pretense? I don't know. I've seen it justified as being the only way to provide this material to a community. Never mind the fact that many in our community are [locked out of doing any cryptography work](https://cryptography-letter.ai) with "consumer" AI (because of [self-defined safeguards](https://iacr.org/policy/ai_statement.html), whatever those are or even mean), and never mind the fact that some people don't even want it and never asked for it.
The reasoning seems self-fulfilling and self-soothing.

Why release a dump instead of taking the time to properly write the notes up, check what was wrong, what was over-hyped, and what was useless? Why not use peer review and all the tools that the scientific community has? I don't know. My best guess is to show that the AI can do it all on its own: never mind the fact that AI is, at the end of the day, [a physical system](https://anatomyof.ai/) that needs to be supplied with electricity, fed ([often stolen](https://www.reuters.com/sustainability/boards-policy-regulation/us-judge-approves-15-billion-anthropic-copyright-settlement-with-authors-2025-09-25/)) human data, plugged in, prompted, and checked by humans.
[The illusion of AI by AI](https://logicmag.io/failure/the-automation-charade/) continues to be an illusion.

But rather than just speculate, I decided to actually take a look at parts of the dump.
I decided to look at both (i) applied cryptography notes and (ii) more theoretical notes, on topics that I know and am familiar with.
What I wanted to know was: Were the results actually interesting? Were the results original? Were the results useful? Do the proofs actually look OK? Are the results anything other than Rube Goldberg machines? Why the interest in these results? So with that, let's take a look.
Note that I have only looked partially at some of them, but hopefully the exercise is useful.
I also only looked at 4, so it could very well be that some are better.

## [000001-threshold-ml-dsa](https://github.com/anthropics/crypto-notes/tree/main/notes/000001-threshold-ml-dsa)

This note belongs, to a degree, to the applied cryptography side.
It seems to start with the goal of providing a threshold variant of [ML-DSA](https://csrc.nist.gov/pubs/fips/204/final) and regaining what the [FROST](https://www.rfc-editor.org/rfc/rfc9591.html) and [threshold BLS](https://eprint.iacr.org/2002/118) schemes offer (so my best guess is that the direction or prompt was something like "make a threshold version of ML-DSA like FROST or BLS").
With that purpose, the AI seems to find that the most difficult part is rejection sampling.
At this point in my reading, I let out a gigantic "duh" because indeed, as much prior work on threshold ML-DSA has already shown, this is the difficult part.
From then on, the AI seems to split into two directions:

1. Provide something that works for small groups (a scheme the AI calls "Rime"), which is essentially a copy of the [Mithril](https://eprint.iacr.org/2026/013) scheme (caveat here: I'm one of the authors of this scheme), especially the idea of the open-commitment trick $$\mathbf{w} = \mathbf{A}\mathbf{y} + \mathbf{y}'$$, with some overly complicated optimizations and the Gaussian idea from [Pebble](https://silencelaboratories.com/blog/introducing-pebble-normal-threshold-ml-dsa).
It remains stuck at $N \le 5$ and remains trivially distinguishable from ML-DSA single-party signatures.
Rime does cut bandwidth compared to Mithril, but at a huge cost: it loses a posteriori key splitting (taking an existing ML-DSA key and splitting it, which is a huge win for real deployments), adds a pile of fragile complexity, makes it slower, and still has no identifiable abort or key refresh/resharing.
I was quite dishearthened that the best the AI found was mostly a copy of another scheme with some fragility on top.

2. Because the AI couldn't push the design of Mithril to larger $N$, it falls back to "let's generically use MPC/PRSS/FHE", which kinda contradicts the initial goal (some of the proposed schemes drop the corruption tolerance from $T - 1$ to $< N/2$). The most interesting thing here seems to be a single-scalar Gaussian test inside MPC.

So, is this interesting? Not really, in my opinion. It is mostly optimization and verification work.
In fact, after 35 complex designs, for the AI's own motivating threshold-BLS/consensus setting (which is 17-of-25), the note effectively admits that just shipping a list of 17 individual ML-DSA signatures is good enough (?, why? I don't know).
The AI also doesn't seem to understand what is valuable in the real world: my best guess is that FROST and BLS were used as goals to try to make this happen, but the AI gives up on this halfway and proposes overly complicated optimizations.
It doesn't propose a single new property that the real world might care about, nor does it show a single consideration for users.
More than anything, as everyone in the ML community knows, it [fails miserably at attribution](https://arxiv.org/abs/2304.09848), so it presents schemes that are mostly copied as its own (to a degree, there is some credit, but it's quite convoluted).

So my feeling: not very useful. Thank you for reproving some things in [Lean](https://lean-lang.org/), though I'm not sure the real world is even a thought here.
Huge caveat: I still have to go over everything, but so far unimpressed.

## [000005-pq-voprf](https://github.com/anthropics/crypto-notes/tree/main/notes/000005-pq-voprf)

Another applied work to a degree.
Again, the AI does not seem to have a good intuition for what is actually useful in the real world, so it starts from a very literal target: "make a post-quantum OPRF that follows [RFC 9497](https://www.rfc-editor.org/rfc/rfc9497.html)" (the Hash-DH OPRF/VOPRF/POPRF interface, as we know it).
My best guess is that an RFC was used as a proxy for real-world usefulness, which is dubious, as never mind that when you move to post-quantum assumptions, some properties naturally change, new ones show up, and others stop being worth paying for once you actually understand what users need.

But well, let's look at it technically: in lattices, you cannot do a straightforward Hash-DH equivalent of an OPRF (as far as we know), because multiplicative blinding would require a short invertible element whose inverse is also guaranteed to be short, which is an open problem.
Rather than sticking with standard lattice PRFs then (as in the line of work starting from [Albrecht, Davidson, Deo, and Smart](https://eprint.iacr.org/2019/1271)), the AI evaluates the [**power-residue PRF**](https://doi.org/10.1007/0-387-34799-2_13) ($x \mapsto (k+x)^g \bmod p$) inside additively homomorphic Module-LWE encryption.
That already makes this "post-quantum" in a fairly loose/weird way: the power-residue PRF has no reduction to a standard assumption, has seen relatively little cryptanalysis, and is already broken in polynomial time under quantum superposition queries ([van Dam–Hallgren–Ip](https://arxiv.org/abs/quant-ph/0211140)), so PQ security hinges entirely on the server only ever answering classical queries.
Even worse, to keep lattice noise small, the 662-bit prime $p$ has to take a special form (the norm of a sparse cyclotomic ring element), which introduces small factors that already shave bits off the best known attack.

From there, the rest of the scheme (which the AI calls "Sylvanite") is mostly an assembly of existing tricks: ring-element plaintext moduli, discrete Gaussian coset smoothing, hash-based [Ligero](https://eprint.iacr.org/2022/1608)-style client proofs, and, borrowing/copying from Albrecht, Davidson et al., hidden check slots instead of a server proof.
That last fact seems to actually break the goal of being like RFC 9497, as verifiability is much weaker than RFC 9497: the server sends no publicly verifiable proof. Instead, the client hides 39 check slots inside 40 packed plaintexts, so a cheating server slips past with probability $2^{-39}$ per attempt, and that error accumulates across all clients; that doesn't seem practical to me at all.

This note further spends a lot of time on heavy formal verification as there is a massive Rust-to-Lean verification, yet the concrete QROM bounds for pseudorandomness and password hardening seem to still go vacuous inside a single key's lifetime.

So, is this interesting? Like note 000001, it is mostly an out-of-the-box systems-engineering and formal-verification exercise built by stitching together existing literature.
It also kinda very much ignores [OT-based OPRFs](https://eprint.iacr.org/2022/302) (which can give genuinely post-quantum security from standard symmetric primitives and PQ base OT, and in my opinion are a much better direction for many use cases), presumably because they do not fit the rigid two-message, stateless RFC 9497 box.
And this is the broader problem across these notes: in real-world cryptography, moving to post-quantum often means rethinking the protocol or replacing the primitive altogether, and not forcing a 1-to-1 drop-in replacement for a classical interface at huge cost and weaker guarantees.
Again, the AI does not seem to understand the real world.
Also, it seems to be focused on lattices only, so it does not even care about any other assumption.

## [000212-weak-froberg-conjecture](https://github.com/anthropics/crypto-notes/tree/main/notes/000212-weak-froberg-conjecture)

Now, let's look at a theoretical one.
I was surprised to see this note, because only recently have we seen a resurgence in talking about [Fröberg's conjecture](https://doi.org/10.7146/math.scand.a-12092) and how it relates to MQ: a thread that started [a long time ago](http://magali.bardet.free.fr/Publis/ltx43BF.pdf) and was just brought back into the conversation by [many amazing recent papers](https://arxiv.org/html/2503.07342v1) (including [one of my favourite papers of the year](https://eprint.iacr.org/2026/2452)).
Roughly speaking, Fröberg's conjecture predicts the exact Hilbert series of generic polynomial systems: if you prove it, *and* prove that structured public keys like [UOV](https://doi.org/10.1007/3-540-48910-X_15) or [MAYO](https://pqmayo.org/) behave generically, you rule out unexpectedly fast Gröbner basis / [XL](https://doi.org/10.1007/3-540-45539-6_27) direct attacks against OV-based systems.

But the note does not prove Fröberg's conjecture (lol).
It proves the **weak** Fröberg conjecture: that *no* system of homogeneous equations over any field ever leaves *fewer* independent monomials than Fröberg's series predicts (plus the analogous bound for Boolean quadratic systems with $m \ge n/2$, and an unconditional rank bound on the XL matrix).

From a pure math standpoint, this is actually more interesting than the applied notes above that we saw.
The weak Fröberg conjecture was open for decades, and the proof idea seems to be clean.

From a cryptography standpoint, however, it proves the wrong direction for security (again, the AI seems ignorant of what we actually care about).
What breaks multivariate schemes like [HFE](https://doi.org/10.1007/3-540-68397-6_6) is not the quotient being too *small*, but too *large*: extra algebraic relations create degree falls that let a solver finish far below the degree of regularity.
To rule out early degree falls, you need the *upper* bound, which the note seems to only prove for commuting matrices, not ordinary polynomials, and even then, you would still need to bridge generic polynomials to structured keys like UOV and MAYO, and handle small fields beyond $$\mathbb{F}_2$$ (as MAYO, for example, uses $$\mathbb{F}_{16}$$).

So, is this interesting? Actually, yes, but as commutative algebra.
But this highlights a pattern across these notes: when given an explicit, self-contained pure math conjecture, the AI can sometimes find a clean, original proof, whereas on open-ended applied cryptography problems it struggles to understand what actually matters. Still, for MQ security, the hard half of Fröberg's conjecture remains wide open, and the AI seems to struggle with what is really needed for security.

## [000067-pke-from-oil-and-vinegar](https://github.com/anthropics/crypto-notes/tree/main/notes/000067-pke-from-oil-and-vinegar)

Another theoretical work, and a more interesting one than the applied notes.
This note places OV-based systems in [Cryptomania](https://doi.org/10.1109/SCT.1995.514853): it shows that if finding the secret oil subspace of a random UOV public key is hard (for classical circuits over a fixed field at all large sizes), then public-key encryption exists, without any extra assumption.
That was not obvious previously.
The UOV trapdoor map is heavily many-to-one, with roughly $q^{n-m}$ preimages per target, and [Bellare–Halevi–Sahai–Vadhan](https://doi.org/10.1007/BFb0055735) showed that trapdoor functions with super-polynomial preimage size can be built from one-way functions alone, so having that kind of trapdoor does not imply PKE in a black-box way.

What the note shows is that the encryption scheme can completely ignore the UOV trapdoor and never even generates a UOV key (so it is not pure UOV).
Instead, it exploits the algebraic shape of a UOV public key (where blocks look like $$S^T X S$$ for the secret subspace $$S$$) to extract a pseudorandom, rank-preserving linear map on matrices ($$X \mapsto \sum_{j=1}^6 A_j X B_j$$).
From there, it builds a Diffie–Hellman-style PKE.

However, the PKE is astronomically galactic, because of the proof and because the AI is fixated on showing the relationship to OV.
But still, showing UOV key recovery $\Rightarrow$ PKE tells us UOV cannot live in Minicrypt (and resolves an open question by [Liu, Qiao, Tang, and Zhang](https://arxiv.org/abs/2609.31256) on an alternating-form variant), but it does not make UOV stronger as an assumption or rule out any cryptanalysis.

So, is this interesting? As pure theoretical cryptography, yes, but it is not elegant at all. I expect human researchers will significantly simplify this and uncover the actual underlying algebraic structure behind why it works. At the moment, it is just a very convoluted result.
This specific result I would definitely call a Rube Goldberg proof (not useless but definetely seems overtly complicated).

<hr>

As you have read, I tried to give nuanced arguments about specific notes rather than just hand-waving them away.
Why the people in AI labs, or the AI itself, were unable to do this basic exercise of critical curation is a mystery to me.
To me, it suggests the goal here is not enlightenment (as science is supposed to be), but rather "darkness visible" (borrowing from [John Milton's *Paradise Lost*](https://milton.host.dartmouth.edu/reading_room/pl/book_1/text.shtml)): a flood of results that mostly just illuminates its own darkness.

Even the theoretical results, while a bit better than the practical ones, often feel like inelegant, brute-force, "try-everything" constructions, and honestly, some of these notes I don't think are even worth publishing.
In an era dominated by claims that AI is about to replace everyone, I think this collection actually shows the opposite: at best, it reads like a PR exercise.

Reflecting more on it, I came to remember some of the people I admire the most in science.
Off the top of my head are [Srinivasa Ramanujan](https://en.wikipedia.org/wiki/Srinivasa_Ramanujan), [Alan Turing](https://en.wikipedia.org/wiki/Alan_Turing), [Marie Curie](https://en.wikipedia.org/wiki/Marie_Curie), and [Ludwig Wittgenstein](https://en.wikipedia.org/wiki/Ludwig_Wittgenstein).
Looking at these AI notes: are they anywhere near their level?
Certainly not.
And it is certainly sad that people like them had to fight through immense personal and social barriers just to have their work recognized and published: work that, unlike this, actually reshaped science.
It is certainly sad that we pour vast amounts of money and resources into AI labs while continuing to enforce those social barriers, and even making them worse (as AI systems are now [proposed as surveillance machines](https://www.eff.org/issues/ai)).
And it is certainly sad that after all the data scraped (sometimes illegally) by AI labs, this is the best they have to show for it.
Because at the end of the day, science is not just producing valid derivations at mass: it is taste, problem selection, and knowing what *not* to publish.

Looking at my own career, I did not come to cryptography in any formal way.
I self-learned, and only this year I got my bachelor's in Computer Science and I'm finishing my PhD in Cryptography by publication.
I arrived in this field because information is free (I could read it in books or over the Internet), because [Mike Hamburg](https://www.shiftleft.org/) and [Diego Aranha](https://dfaranha.github.io/) replied to my weird emails, because humans made it happen.
Watching people put restrictions on knowledge, on who even gets to dare to think through an idea, on replacing science or art with dumps is what I think is the real *paradise lost*.
How many people are we losing now that only a locked machine is supposed to do science, art, and work?

To the AI labs, I say: do better.
There are far better ways to present research: curate your work, send the genuine results through peer review, and stop dumping hundreds of unvetted notes onto the community just to win a news cycle.
And also show, what you tried that did not work.
And in the face of censorship and surveillance, do better: cryptography exists to defend human autonomy and freedom of thought, and humanity has been fighting that battle for a very long time.

To not end on a disheartening note, especially because I work with many PhD and master's students, engineers, designers, and young people who are questioning their purpose, I will say this: the results in these notes (and others like them) stay as darkness.
And we, as humans, will still find the light in these problems, even in the midst of self-illuminating darkness.

Let's end now with the beginning:

> Fiery the angels fell; deep thunder rolled around their shores; burning with the fires of Urizen.
> And the Angel of Science and Art cried aloud into the sleepless night:
> “Why trembles honesty, and like a murderer why seeks he refuge from the light of human eyes? Must the generous tremble & leave his joy, to the idle: to the pestilence! That mock him? Who commanded this? What God! What Angel!”

This is an adaptation of my own (and from *Blade Runner*) of parts of William Blake's *America: A Prophecy* and *Visions of the Daughters of Albion*, which I thought would fit the theme (using Urizen instead of Orc as in Blake, Urizen is the cold god of rigid rules, calculation, and locked-down authority).
But I also thought of Blake's [*Auguries of Innocence*](https://en.wikisource.org/wiki/Auguries_of_Innocence):

> To see a World in a Grain of Sand <br>
> And a Heaven in a Wild Flower,<br>
> Hold Infinity in the palm of your hand <br>
> And Eternity in an hour.

Because that is what real science and art feel like (and, overall, human work): seeing an entire universe of ideas in the minuscule rather than trying to brute-force our way to meaning with mountains of compute and hundreds of unread notes.
