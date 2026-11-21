---
title: "Balatro and the Skinner Box"
date: 2026-11-21
summary: "Why a casino where you cannot lose money is harder to quit than a real one. Skinner, slot machines, and input versus output randomness."
thumbnail: /resources/images/articles/Balatro/Balatro.png
meta_description: "Why a casino where you cannot lose money is harder to quit than a real one. Skinner, slot machines, and input versus output randomness."
og_description: "Why a casino where you cannot lose money is harder to quit than a real one. Skinner, slot machines, and input versus output randomness."
og_image: /resources/images/articles/Balatro/Balatro.png
showcases: [balatro]
---

# Balatro and the Skinner Box
*Or: why a casino with no money is harder to quit*

I sat down to play one quick run of Balatro. I looked up and it was 3am.

That is not a rare story. Ask around and almost everyone who played it has a version of it. What makes it interesting is that Balatro looks like a casino, sounds like a casino, and is built on poker hands, but it has no real money in it at all. There is nothing to win and nothing to lose. And still, for a lot of people, it is harder to put down than a slot machine.

This article is my attempt to work out why. The short version:

> Slot machines teach you to keep pulling. Balatro teaches you to keep *deciding*. And deciding is a much stronger hook.

To get there we need three things: an old psychologist and his pigeons, a tour of how casinos actually use him, and one idea from game design theory that explains the difference: **input randomness** against **output randomness**.

A good starting point, and the push for this article, is the video [How Balatro Keeps You Playing](https://www.youtube.com/watch?v=SOIkuyfUnJk). Watch it if you want the quick version. Here I want to go deeper on the theory under it, and as usual, most of the figures are things you can play with.

---

## B. F. Skinner And The Box

Burrhus Frederic Skinner was an American psychologist, and probably the most famous name in **behaviourism**. His big idea was **operant conditioning**: behaviour that is followed by a reward tends to happen again, and behaviour that is not tends to fade.[1]

That sounds obvious. What made Skinner important was how carefully he measured it. He built the **operant conditioning chamber**, which everyone else calls the **Skinner box** (he did not like the name). It is a small box with a lever or a key, and a feeder. A rat presses the lever, or a pigeon pecks the key, and sometimes food comes out.

The clever part was the **cumulative recorder**. A pen moves slowly across a roll of paper, and every press moves the pen up one small step. So the slope of the line *is* the rate of behaviour. Flat means the animal stopped. Steep means it is pressing like crazy. One glance at the paper tells you how motivated the animal is.

### Schedules of reinforcement

Skinner and Charles Ferster then spent years testing one question: what happens if you change *when* the food comes?[2] They called these rules **schedules of reinforcement**. The four classic ones:

- **Fixed ratio (FR)**: food after every *N*th press. Every 10th press, for example.
- **Fixed interval (FI)**: food for the first press after a fixed time. Once every 30 seconds, for example.
- **Variable ratio (VR)**: food after a *random* number of presses, with some average. On average every 10th press, but it can be the 2nd or the 25th.
- **Variable interval (VI)**: food for the first press after a *random* amount of time.

Each schedule leaves a very different signature on the paper. Pick one and let the pigeon go. Halfway through, the food stops. Watch what the pigeon does then.

<div class="ns-showcase">
<figure class="bx-skinner" data-start="fr">
<figcaption>A cumulative record. The line goes up one step for each peck, and the small ticks mark food. At the dashed line the food stops for good. Run the schedules one after another to compare them.</figcaption>
<ul>
<li data-schedule="fr"><b>Fixed ratio</b> Food after every 10th peck. The pigeon works fast, then takes a short break after each meal.</li>
<li data-schedule="fi"><b>Fixed interval</b> Food for the first peck after 30 seconds. The pigeon learns the clock, waits, then speeds up near the end of each interval. The record makes a scallop shape.</li>
<li data-schedule="vr"><b>Variable ratio</b> Food after a random number of pecks, 10 on average. The next peck can always be the one, so the pigeon never stops.</li>
<li data-schedule="vi"><b>Variable interval</b> Food for the first peck after a random time, 30 seconds on average. Steady, but slower, because more pecks do not bring food sooner.</li>
</ul>
</figure>
</div>

Two things jump out from this, and both matter for the rest of the article.

**Variable ratio gives the highest rate of behaviour.** If every press *might* be the one that pays, there is never a good moment to stop. There is no break after a reward, because the next reward could come right away.

**Variable ratio is also the hardest to extinguish.** When the food stops on a fixed schedule, the animal notices quickly, because the pattern breaks. On a variable ratio schedule, a long run of nothing is normal. So the animal keeps going, and going. Psychologists call this the **partial reinforcement extinction effect**:[3] behaviour that was rewarded unpredictably survives much longer without rewards than behaviour that was rewarded every time.

Skinner himself pointed at gambling as the obvious human example.[4] A slot machine is a variable ratio schedule with a coin slot.

### What the brain is doing

Later work in neuroscience gave a reason for this. Dopamine neurons do not fire for rewards as such. They fire for **reward prediction errors**: a reward that is better than expected.[5] A reward you know is coming does almost nothing. A surprise does a lot.

Even more interesting: dopamine neurons also show a sustained response to **uncertainty itself**. In monkeys, that response was largest when a reward had a 50% chance, and smallest when it was certain or impossible.[6] The *maybe* is the part that feels good.

Keep that in mind. It is the whole engine under everything that follows.

---

## How Casinos Use It

A modern slot machine is not a game of skill pretending to be luck. It is pure luck, built with a lot of care around the human brain. Here are the main tools.

### The house edge

Every slot machine has a **return to player (RTP)**, usually somewhere between 85% and 98%. If the RTP is 92%, then over a long time, every 100 you put in, you get back 92. The missing 8 is the **house edge**. No skill, strategy, or lucky streak changes that number. It only changes how fast you get to it.

### Near misses

A **near miss** is a loss that looks almost like a win. Two jackpot symbols on the line, and the third one just above it.

Objectively, a near miss is exactly the same as any other loss. But gamblers rate near misses as more motivating than other losses, and they activate the same reward areas in the brain as real wins do.[7][8] Because the reels are virtual, a machine can show near misses much more often than real reels with honest odds would.

### Losses disguised as wins

This is my favourite and most evil one. Modern video slots play on many lines at once. You bet 5 credits, and the machine pays you 2 credits back. You *lost* 3. But the machine plays the same lights and the same happy sounds that it plays for a real win.

Researchers call these **losses disguised as wins (LDWs)**. In a study by Dixon and colleagues, players' bodies reacted to them like wins, and players often counted them as wins when they remembered the session later.[9]

Try it. The machine below has an RTP of about 91%, which is a normal value. Switch between the casino feedback and an honest one.

<div class="ns-showcase">
<figure class="bx-slot">
<figcaption>A small slot machine. Each spin costs 5 credits. The odds are the same in both modes, only the feedback changes.</figcaption>
<div class="bx-fallback">
<p>Each spin costs 5 credits and returns about 4.5 credits on average. More than half of the paying spins return less than the bet, but the casino mode celebrates them like wins. It also shows near misses on losing spins. The honest mode shows the real result of each spin, so most celebrations turn into small losses.</p>
</div>
</figure>
</div>

Do 50 spins in casino mode and count how often it *felt* like you won. Then look at the balance.

### The machine zone

The anthropologist Natasha Dow Schüll spent years with slot machine players in Las Vegas for her book *Addiction by Design*.[10] What she found surprised me. Most heavy players do not play to win. They play for what they call **the zone**: a calm, absorbed state where time, money, and the world outside fade away.

Everything about the machine protects that state. Very fast spins, so there is almost no gap between one bet and the next. No clocks in the room. Credits instead of money, so the loss feels abstract. And no natural end point: the machine never says "the game is over". The only stop signal is an empty wallet.

That last point is very important for Balatro, because Balatro does not have a wallet.

---

## Input And Output Randomness

Before we get to Balatro, we need one tool from game design theory.

Randomness in a game can happen in two places relative to the player's decision.[11][12]

- **Output randomness** happens *after* you decide. You choose to attack, and then a dice roll decides if you hit. Your decision goes in, luck decides what comes out.
- **Input randomness** happens *before* you decide. You draw a random hand of cards, and then you decide what to do with it. Luck sets the problem, and you solve it.

The classic example of output randomness is the hit chance in **XCOM**. You set up the perfect flank, the game says 95%, and you miss. That miss feels terrible, because there was nothing you could do. Your decision was correct, and luck threw it away.

The classic example of input randomness is a deckbuilder like **Slay the Spire**. The draw is random, but after the draw, everything is in your hands. If you lose, you can usually point at the turn where *you* made the mistake.

Both have a place. Output randomness creates drama and big swings. Input randomness creates **problems to solve**, so it keeps the feeling of skill intact. Here are some well known games placed on those two axes. Pick a game to read why it is there.

<div class="ns-showcase">
<figure class="bx-map" data-x-low="Luck before you decide" data-x-high="Luck after you decide" data-y-low="Nothing at stake" data-y-high="Real money at stake" data-start="balatro">
<figcaption>Where the luck happens, and what is at stake. The positions are my own judgement, not measurements.</figcaption>
<ul>
<li data-id="slots" data-x="0.9" data-y="0.9"><b>Slot machine</b> Pure output randomness. Your only decision is how much to bet and whether to press the button again, and real money goes in every time.</li>
<li data-id="roulette" data-x="0.74" data-y="0.6"><b>Roulette</b> You pick where to bet, then the ball decides everything. A bit more choice than a slot, and the same house edge under it.</li>
<li data-id="poker" data-x="-0.4" data-y="0.78"><b>Poker</b> Mostly input randomness. The cards are dealt first, and then skill decides a lot. This is why good poker players win over time and good slot players do not exist.</li>
<li data-id="gacha" data-x="0.82" data-y="0.3"><b>Gacha and loot boxes</b> Output randomness with real money behind it, wrapped in a game. Many countries now treat this close to gambling.</li>
<li data-id="xcom" data-x="0.66" data-y="-0.75"><b>XCOM</b> A tactics game with famous output randomness: you choose the shot, then the hit chance decides. The 95% miss is a meme for a reason.</li>
<li data-id="spire" data-x="-0.66" data-y="-0.74"><b>Slay the Spire</b> A deckbuilder built almost fully on input randomness. You see your hand, the enemy intent, and the map, and then you decide.</li>
<li data-id="balatro" data-x="-0.45" data-y="-0.55"><b>Balatro</b> Mostly input randomness: you see your hand and the shop, then you decide. There are some output rolls, like lucky cards and some jokers. No real money, but it wears the full casino look.</li>
<li data-id="chess" data-x="-0.92" data-y="-0.92"><b>Chess</b> No randomness at all. Every loss is fully yours, which is why it can feel so harsh.</li>
</ul>
</figure>
</div>

Look at where slots sit, and where Balatro sits. They share the look, the sounds, and the poker theme, and they are on opposite sides of the map.

---

## So Why Is Balatro Stickier?

Here is how a run of Balatro works, for anyone who did not play it. You get a deck of normal playing cards. Each round you draw 8 cards, and you play poker hands from them to reach a target score. Each hand type has a base value in **chips** and a **multiplier**, and the score is chips times mult. Between rounds you visit a shop and buy **jokers**, cards that change the rules in your favour. Survive eight antes and you win the run.

That is the whole thing. Here is why I think it hooks harder than a slot machine.

### 1. The luck sets the problem, and you get the credit

Every hand in Balatro is input randomness. The draw is random, but what you play, what you discard, and what you buy is all you.

Compare these two modes below. In the first, the machine picks five cards for you and scores them, like a slot machine. In the second, you get the same kind of random draw, and you pick the cards.

<div class="ns-showcase">
<figure class="bx-hand" data-start="output">
<figcaption>Same deck, same scoring, two kinds of randomness. Chips times mult, as in Balatro. The best possible hand from your draw shows after each play.</figcaption>
<div class="bx-fallback">
<p>In output mode, the machine draws 8 cards, picks 5 at random, and scores them. In input mode, the machine draws 8 cards and you pick up to 5 to play. The score is chips times mult, and each scored card adds its own chips. After each play the figure shows the best hand you could have played from the same draw.</p>
</div>
</figure>
</div>

The scores are better in input mode, of course. But the more interesting part is how it *feels*. In output mode a bad score is just bad luck, and you shrug. In input mode, when the figure shows the best hand you missed, it stings a little. *I should have seen the flush.*

That sting is the hook. A slot machine near miss says "you were close". A Balatro near miss says "you were close, **and you know exactly what to do better next time**". Ellen Langer showed long ago that people feel more control over chance when they get to make choices, even when the choices do not matter.[13] In Balatro the choices really matter, so the feeling of control is real. That is much stronger than an illusion.

### 2. The variable ratio schedule is still there

Input randomness does not remove the Skinner box. It hides it one level up.

You never know what the shop will offer. You never know when the joker that breaks your build will show up. Most shops are nothing special. And then, once in a while, the exact joker you need appears, and the run goes from fine to completely broken. That is a variable ratio schedule, and every shop reroll is one more peck at the key.

So Balatro gives you both: a skill game in each hand, and an unpredictable reward schedule in the build. The dopamine response to uncertainty from earlier gets fed constantly, and you get to feel smart while it happens.

### 3. The numbers go up, and they make a noise when they do

Score in Balatro is not shown, it is *performed*. Each card adds its chips one at a time with a sound. The mult ticks up. Jokers trigger one after the other and the pitch rises. When the total passes the target, the score catches fire.

That is exactly the casino toolbox: lights and sounds for every win, and the bigger the win, the bigger the show. The difference is that the multiplication makes the numbers grow very fast. A good build goes from hundreds to millions in one run, so every run has a moment where you feel like you broke the game. Most games give you that once. Balatro gives it to you in most runs.

### 4. Every run is short, and the next one is one click away

A run of Balatro takes something like 30 to 60 minutes. When it ends, win or lose, the next run is one button away. And because the runs are short, "one more" never sounds like a big commitment.

Now remember the machine zone. The slot machine's only stop signal is the empty wallet. Balatro has no wallet, so it has no stop signal at all. The house edge, which eventually ends every real gambling session, does not exist here. Nothing ever forces you to get up.

### 5. Losing teaches you something

On a slot machine, losing teaches you nothing, because there is nothing to learn. In Balatro, almost every loss has a clear lesson: I took the wrong joker, I scaled too late, I ignored the boss blind. Each loss turns into a plan for the next run. And a plan for the next run is the best reason there is to start it right now.

---

## So Is Balatro Gambling?

No, and I think that matters. There is no real money in it, no microtransactions, and no way to buy an advantage. Every reward you get, you got with your own decisions inside the game. Its developer, LocalThunk, has also been open that he does not want the game tied to real gambling.

It still caused a fight. In Europe the game first got a PEGI 18 rating because of its gambling imagery, which a lot of people, the developer included, felt was unfair for a game with no real money in it. The rating was later lowered.

Here is how I see it. Balatro uses the same psychology that casinos use. But it uses it to make you want to *play well*, not to make you *pay*. The hook is the same shape. What is on the other end of it is very different.

The thing I find almost funny is that Balatro is in a way *more* effective than a slot machine at keeping you in the chair, exactly because it is honest. A slot machine has to hide that your choices do not matter. Balatro does not hide anything. Your choices do matter, so you keep making them.

---

## What Designers Can Take From This

A few lessons that I think carry over to any game, not only card games:

- **Put the luck before the decision when you want players to feel skilled.** Input randomness makes losses feel like lessons. Output randomness makes losses feel like the game cheated.
- **Use output randomness for drama, in small doses.** A rare lucky roll on top of a skill game is spice. A game that is mostly output randomness is a slot machine.
- **An unpredictable reward schedule is a strong tool.** Use it in the build, the loot, or the shop, and keep the moment-to-moment play readable.
- **Make the reward a show.** Count it up, make it sound good, and scale the show with the size of the result.
- **Think about the stop signal.** A game with no natural end point will be played longer, which is good for players who love it and not great for players who need to sleep. That is a design responsibility, not only a business decision.

And the version that fits on a card:

> **Slots reward you for pressing the button. Balatro rewards you for thinking. That is why it is so much harder to stop.**

---

## References

[1] Skinner, B. F. (1938). *The Behavior of Organisms: An Experimental Analysis*. Appleton-Century.

[2] Ferster, C. B., & Skinner, B. F. (1957). *Schedules of Reinforcement*. Appleton-Century-Crofts.

[3] Humphreys, L. G. (1939). The effect of random alternation of reinforcement on the acquisition and extinction of conditioned eyelid reactions. *Journal of Experimental Psychology*, 25(2), 141–158.

[4] Skinner, B. F. (1953). *Science and Human Behavior*. Macmillan.

[5] Schultz, W., Dayan, P., & Montague, P. R. (1997). A neural substrate of prediction and reward. *Science*, 275(5306), 1593–1599.

[6] Fiorillo, C. D., Tobler, P. N., & Schultz, W. (2003). Discrete coding of reward probability and uncertainty by dopamine neurons. *Science*, 299(5614), 1898–1902.

[7] Reid, R. L. (1986). The psychology of the near miss. *Journal of Gambling Behavior*, 2(1), 32–39.

[8] Clark, L., Lawrence, A. J., Astley-Jones, F., & Gray, N. (2009). Gambling near-misses enhance motivation to gamble and recruit win-related brain circuitry. *Neuron*, 61(3), 481–490.

[9] Dixon, M. J., Harrigan, K. A., Sandhu, R., Collins, K., & Fugelsang, J. A. (2010). Losses disguised as wins in modern multi-line video slot machines. *Addiction*, 105(10), 1819–1824.

[10] Schüll, N. D. (2012). *Addiction by Design: Machine Gambling in Las Vegas*. Princeton University Press.

[11] Burgun, K. (2012). *Game Design Theory: A New Philosophy for Understanding Games*. A K Peters/CRC Press.

[12] Brown, M. (2017). The Two Types of Random in Game Design. *Game Maker's Toolkit* [video]. YouTube.

[13] Langer, E. J. (1975). The illusion of control. *Journal of Personality and Social Psychology*, 32(2), 311–328.
