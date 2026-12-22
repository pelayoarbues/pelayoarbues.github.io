---
author: "[[Addy Osmani]]"
title: 'Getting the Most Out of Opus 5.6'
date: "2026-12-22"
tags:
  - "articles"
  - literature-note
---
![rw-book-cover](https://claude.dev/blog/getting-the-most-out-of-opus-5-6/og.png)

## Metadata
- Author: [[Addy Osmani]]
- Full Title: Getting the Most Out of Opus 5.6
- URL: https://claude.dev/blog/getting-the-most-out-of-opus-5-6/

## Highlights
- We just launched Opus 5.6! It's our newest Opus model, and after using Opus 5.5, I've noticed the difference pretty quickly. It can read drawings and screenshots more reliably, it's much better at anything visual (3D scenes, animation, games), and it's more precise with a mouse. ([View Highlight](https://read.readwise.io/read/01maennhn316aev4t09m3c73zn))
- • **More reliable vision.** Given 12 repair drawings of an old building, it made a single page that a contractor can bid from. Opus 5.6 got all 31 quantities, windows and doors we checked right, five times out of five.
  • **Good at exploring new approaches.** When we asked it to build a chess engine, it trained its own lightweight neural network that nobody had suggested, and beat the engines Opus 5.5 built 98 times out of 100.
  • **Adapts to changing requirements.** After each model had designed a circuit board, we made the hole in the middle of it bigger. At max effort, Opus 5.6's changed board passed all 70 checks in three of five runs, and in four of five after one last round with the same review feedback for both models. Opus 5.5's passed in none, either time.
  • **More precise mouse control.** It solved a 144-piece puzzle on screen five times out of five. Opus 5.5 didn't finish any. ([View Highlight](https://read.readwise.io/read/01maennsn5dc3msz4629zeg30t))
- • Try something you weren't able to do with Opus 5.5. Give it the full job, along with a way for Claude to check the result itself.
  • Give it the sketch, photo or screenshot directly instead of describing it.
  • Plan on sending a follow-up message, as some of the best outputs below were iterative.
  • Tell it how much testing you want. Opus 5.6 runs more checks by default, and those can take time.
  • If you're on Pro, try a simple task first (like a screenshot and one thing to do with it), and save the hours-long tasks for later. ([View Highlight](https://read.readwise.io/read/01maennxprday3epmbqsdc6jzh))
- GIVE IT THE FULL PROBLEM
  You can hand Opus 5.6 bigger tasks once you give it a way to check its own work. So start by handing it the full problem.
  Here's a prompt we gave to Claude Opus 5.5, Opus 5.6, and Fable 5.2 in Claude Code. Each had an hour, no internet, and no chess software installed. ([View Highlight](https://read.readwise.io/read/01maenpaahpjsephftee0yqjwg))
- Across its vast training, Opus 5.6 had some practice building chess engines. However, it also beat Opus 5.5 at building engines for shogi and Go, so we don't think that explains most of the gain.
  The win counts are fun, but what's more interesting to me is how Opus 5.6 got there. It built a basic engine in minutes, then play ([View Highlight](https://read.readwise.io/read/01maenpm3gzwdryx6espv9a5pm))
- ed it against itself and trained a small neural network on those games that judged positions better than its own hand-written rules. This happened in every run without being asked.
  Would it have happened if we'd specified the steps? I don' ([View Highlight](https://read.readwise.io/read/01maenpmzxgas9hzwjyz6nb9r1))
- think so, because we'd have written out the steps for our desired engine. So when there's a score, a failing test, or a number to beat, give it that, but keep the rest open-ended. Here's how the circuit board job you'll see below began ([View Highlight](https://read.readwise.io/read/01maenpp70drqvyb7nd916rsz4))
- Notice that the prompt says what we'll judge, how much time there is, and that nobody will answer questions. The drawing has a few target numbers, and the rest is up to the model. The requests after it were much longer. They listed every rule the design would be checked against. ([View Highlight](https://read.readwise.io/read/01maenph5twywrpmxzqksyncwf))
- We did something similar when we got both Opus models to write the software that runs a simulated container port. No single clever function will do that for you, because the cranes, trucks and storage yard all have to work together. ([View Highlight](https://read.readwise.io/read/01maetsvmjr3tmbmxb7hbmsg1w))
- In the end, it came down to the trucks. Before Opus 5.6's software sends a truck anywhere, it checks where the other trucks will be and picks a route that avoids them. Opus 5.5's trucks kept getting stuck with containers on board, so the cranes sat waiting.
  The truck routing wasn't explicitly spelled out in the prompt. Rather, we gave the model a target outcome and a practice port that scored its software, so it could keep testing and refining it. Try that with Claude as well when you're assigning a large task. Describe a good outcome, set up a way to score it, and leave how to get to the outcome open.
  The same approach works on smaller tasks: share the goal and how it'll be scored, and let the model work out the steps. We gave both models a single photo of each of 29 common objects and asked for a program that could identify them in new photos. One photo per object is nowhere near enough to train on, so the models had to generate their own training images. ([View Highlight](https://read.readwise.io/read/01maettb8m0a0xkycd2hpenhkt))
- We asked both models to build a computer that runs in a browser tab and can boot a desktop operating system, in ten minutes. Opus 5.6 got it working in three of five tries, while Opus 5.5 said ten minutes wasn't enough, all five times. When we gave both models twelve hours to work, they both got there, but Opus 5.6's booted in 35 seconds while Opus 5.5's took about two minutes. ([View Highlight](https://read.readwise.io/read/01maettxhd1pr5mamv139sj3nq))
- Try it on everyday software work
  Most days you're working in a codebase that already exists, and the same approach helps there. Performance work is a good place to start, because Claude can measure whether each change helped.
  We gave both models Python-Markdown, an open source library that turns Markdown into HTML, and this prompt: ([View Highlight](https://read.readwise.io/read/01maetvwkvg9dg0z5k9pczqxjz))
- The biggest slowdown was in paragraphs with a lot of links. After converting each link, the library went back and read the whole paragraph again. Opus 5.6 found that in all five runs. Opus 5.5 found it in two, and in the other three it fixed a smaller slowdown in an optional feature for footnotes.
  Both ran at medium effort, with no web access. Opus 5.6 took 4 to 11 minutes a run, and Opus 5.5 took 2 to 16. To use this on your own code, say what's slow, how you measure it, and what has to stay the same. ([View Highlight](https://read.readwise.io/read/01maetw0vyjrmgds8h3dzrryqy))
- SHOW IT DRAWINGS AND SCREENSHOTS
  Claude also needs something to check its work against, so if you have a drawing or a screenshot, include it.
  This is the first thing I would try in a work context. Opus 5.5 was already good at interpreting charts and screenshots, but Opus 5.6 is even better. For example, it can ingest a set of drawings, deduce which side of the building each sheet shows, and detect inconsistencies between two of them.
  We used a real-world example, a set of repair drawings for an old meeting house in Philadelphia that were drawn by the National Park Service, and asked for a sheet that a contractor could use for their bid.
  Opus 5.5Opus 5.6
  ![From 12 pages of drawings to a single page, with a 3D model of the building and a worksheet to price. Click on a line and that part of the building lights up. Both pages had the same two follow-up prompts after the one shown here. Demo by Joyce Ye.](https://claude.dev/media/517e55e3cb51fdb8b61a8e9fee13e76c8e23366e03b927c19dfd171c9781e026.jpg)Play video
  **FIG F** ([View Highlight](https://read.readwise.io/read/01maetw4wkdt8kabjd2vwjhsg6))
- CHANGE THE REQUIREMENTS MIDWAY
  Real work rarely starts from a blank slate, and requirements often change partway through a task. When they do, the model has to take in the new information and rework what it's already built without breaking the rest.
  So we tried that on a circuit board whose copper traces are also the coils of a motor. Each model started from two sentences and a drawing of the housing. It wrote the requirements, designed the circuit, and laid out the board. Then we sent back a print with changes marked in blue pen. In the new design, the center hole goes from 12 to 22 mm, and a smaller hole moves. ([View Highlight](https://read.readwise.io/read/01maetwdgh91qgft3em9q7tq7h))
- At max effort, Opus 5.6's changed board passed all 70 checks in three of five runs. Then every run got the same review feedback, its own test results, and one last round. After it, Opus 5.6's board passed in four of five. Opus 5.5's passed in none, either time. After the runs started, we corrected some checks and reran the last round, for both models; on the original checks, Opus 5.6 passed in two of five runs after that round, and Opus 5.5 in none.
  We knew that the middle of the board was where Opus 5.5 struggles, so this may have been an unfair change, but it still highlights how well Opus 5.6 adjusts to new information on the fly. ([View Highlight](https://read.readwise.io/read/01maetwhfj6gf6gjpms9y11qan))
- Opus 5.6 doesn't generate images or videos; instead, it creates code that renders those images and videos. That means you can change a parameter or label, and then rerender the image or video. We could use this to render a short walkthrough of a pull request, or to share a story of what happened in an incident, with people who weren't present.
  Opus 5.5Opus 5.6
  ![A glass of water tipping over, from a text prompt. Opus 5.6 wrote its own ray tracer and water simulation in C++. Opus 5.5 wrote JavaScript that draws it live in the browser. Demo by David Hershey.](https://claude.dev/media/49cad148cfeb8a15ce8c01b608c6f3951721aa192cbded233bee01627d404005.jpg)Play video
  **FIG L** ([View Highlight](https://read.readwise.io/read/01maetwtmgdregc198hmj53mqb))
- Notice that the two models use different methods. Opus 5.5 went with a live animation. Opus 5.6 went with a high-quality offline render. If you need either, be sure to specify it in your prompt: "This has to run at 60 frames a second on a laptop" will get you something very different from "take as long as you need for each frame." ([View Highlight](https://read.readwise.io/read/01maetwyjvzw5jb0z7ma9mnww6))
