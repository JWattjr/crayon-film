<h1 align="center"><img src=".github/media/banner.jpg" alt="Crayon Film" width="100%"></h1>

<p align="center">
  <a href="skills/crayon-film/SKILL.md"><img alt="Agent Skill" src="https://img.shields.io/badge/Agent_Skill-Crayon_Film-b7472f"></a>
  <a href="LICENSE"><img alt="Apache 2.0" src="https://img.shields.io/badge/License-Apache_2.0-25776f"></a>
  <a href="skills/crayon-film/TOOLING.md"><img alt="Local WebGL renderer" src="https://img.shields.io/badge/Local_renderer-WebGL2-325480"></a>
</p>

<h3 align="center">Make a picture book move.</h3>

<p align="center">Give your coding agent a story. Crayon Film helps it draw the cast, animate the action and score the moment everything changes. The pencil lines follow the actors. The grain of the paper stays still.</p>

<p align="center"><a href="https://raw.githubusercontent.com/JWattjr/crayon-film/v1.0.0/media/Night-Shift.mp4"><img src=".github/media/harbour.webp" width="90%" alt="A red tugboat whistles twice. A sleepy lighthouse opens its eyes and sweeps a golden beam across the harbour."></a></p>

<p align="center"><strong>Night Shift</strong> · Nine seconds · 540 frames · Original stereo score<br>
<a href="https://raw.githubusercontent.com/JWattjr/crayon-film/v1.0.0/media/Night-Shift.mp4"><strong>Download the film with sound</strong></a> · <a href="examples/night-shift/scene.js">Explore the scene</a> · <a href="examples/night-shift/score.py">Read the score</a></p>

The tug whistles twice. The lighthouse blinks. When the beam reaches the tug, a tiny lamp on its roof answers. One clock drives the boat, the eyes, the light and the music. Change the timing in the source and you can direct the exchange yourself.

## Install

With Node.js and a compatible coding agent, run this command and select your agent.

```sh
npx skills add JWattjr/crayon-film --skill crayon-film
```

**In Codex**, you can also paste this directly into chat.

> $skill-installer Install https://github.com/JWattjr/crayon-film/tree/main/skills/crayon-film

**Manual install** · [Download the skill ZIP](https://github.com/JWattjr/crayon-film/releases/latest/download/Crayon-Film.zip). Extract the `crayon-film` folder into `~/.codex/skills/` for all projects or `.agents/skills/` inside one project. Check that `crayon-film/SKILL.md` is directly inside the skills directory.

Start a new turn. Try this brief.

> $crayon-film Make an eight-second film about a baker who sneezes a cloud of flour into the air. The cloud rains sesame seeds onto a loaf. Let me hear the last seed land. Give me the finished film and editable source.

The skill supplies direction and tools. Your coding agent writes each scene. For a first render, ask it to set up the [local dependencies](#reproduce-the-examples) in the project. The renderer needs no model API key.

## Two ways to use it

<table>
<tr><th width="55%">Animate a new scene</th><th>Restyle an existing clip</th></tr>
<tr>
<td valign="top"><img src=".github/media/roll.webp" alt="A star turns with a teal ball as it rolls over a wooden board" width="100%"><br><strong>One Turn</strong><br>Follow the star. It makes one revolution as the ball travels one circumference. The wax turns with the sphere, while the shadow falls on the wood.<br><br><a href="examples/rolling-check/scene.js">Read the scene</a> · <a href="skills/crayon-film/assets/studio/src/roll.js">See the rotation math</a></td>
<td valign="top"><img src=".github/media/rocket.webp" alt="Side by side, the same flying rocket before and after pencil outlines and wax texture" width="100%"><br><strong>Rocket</strong><br>Same flight, different finish. Compare the flat source on the left with the crayon pass on the right.<br><br><a href="examples/rocket/flat.mp4">Source clip</a> · <a href="skills/crayon-film/scripts/restyle.py">Read the treatment</a></td>
</tr>
</table>

Use the footage pass when the performance and edit already work. It estimates motion to carry strokes between frames. Check fast cuts, faces, reflections and lettering for smears. It outputs constant-rate SDR video with the first audio track when present. Rebuild a shot when you need different timing, lighting or physics.

## Inside the drawing

<p align="center"><img src="skills/crayon-film/references/marks.jpg" width="82%" alt="Six close-ups showing layered wax, folded petals, painted wood, lantern glow, water and distant pencil lines"></p>

- **Paper and pigment move differently.** A fixed sheet supplies tiny gaps in the colour. Broad rubbings and fine strokes follow the surface beneath them.
- **Materials have a direction.** Grain runs along a plank. Petals gather colour at the fold. A blue pond can sit between moss and ochre banks.
- **Distance changes the line.** A near rim gets a firm pencil edge. Distant roofs fade into the warmth of the page.
- **Sound follows contact.** The score for Night Shift synthesizes the whistles, water and notes from the same timestamps used for the animation.

The [creative workflow](skills/crayon-film/SKILL.md) asks the agent to inspect a first frame, test the hardest movement, watch a rough cut and decode the final file. The [tooling guide](skills/crayon-film/TOOLING.md) covers camera placement, materials, contact, audio and export checks.

## Try a different brief

**Product launch**  
> $crayon-film Make a vertical promo for a pocket printer. A child draws a bird. As the paper feeds out, the bird unfolds its wings and flies away. Hold the final product shot for two seconds.

**Explainer**  
> $crayon-film Show how a zipper works in a close side view. Let us see two rows of teeth meet inside the slider. Give metal, cotton and ribbon different textures. No labels.

**Existing footage**  
> $crayon-film Give my attached clip a coloured-pencil finish. Preserve the edit and dialogue. Test the quickest camera move first and show me a side-by-side comparison.

## Reproduce the examples

Clone the repository to get the example scenes and source clips. The small skill ZIP contains only the reusable tools.

```sh
git clone https://github.com/JWattjr/crayon-film.git
cd crayon-film
```

Use Python 3.10+, FFmpeg or imageio-ffmpeg, and Chrome or Playwright Chromium with WebGL2. Commands below run from this folder. Choose unused output paths. Install dependencies into a project environment. The browser install can be skipped with Chrome present.

```sh
python -m pip install playwright imageio-ffmpeg numpy opencv-python-headless
python -m playwright install chromium
python skills/crayon-film/scripts/start.py harbour
python -c "from shutil import copy2; copy2('examples/night-shift/scene.js','harbour'); copy2('examples/night-shift/score.py','harbour')"
cd harbour
python score.py
python render.py --seconds 9 --fps 60 --size 1280x720 --scale 2 --audio mix.wav --out film.mp4
cd ..
python skills/crayon-film/scripts/check.py harbour/film.mp4 --fps 60 --seconds 9 --require-audio --sheet harbour/sheet.jpg
```

For the rolling test and the existing-footage study, run from the same package root.

```sh
python skills/crayon-film/scripts/start.py rolling
python -c "from shutil import copy2; copy2('examples/rolling-check/scene.js','rolling')"
cd rolling
python render.py --seconds 2 --fps 60 --scale 2 --size 960x540 --out turn.mp4
cd ..
python skills/crayon-film/scripts/restyle.py examples/rocket/flat.mp4 --out illustrated.mp4
```

The rendering tools were tested on Windows with Chrome and an NVIDIA GPU. Output can vary with browser, hardware and encoder. The skill itself can also guide an artist using another animation tool.

## Credits and license

James Dimachkie’s [make-the-film](https://github.com/JamesDimachkie/make-the-film) inspired the short creative workflow and separate tooling guide. Crayon Film brings its own drawing system, physics helpers and example films.

Copyright 2026 JWattjr. Released under the [Apache License 2.0](LICENSE). The bundled Three.js r186 files retain their [MIT license](skills/crayon-film/assets/studio/vendor/THREE-LICENSE.txt).
