# Working in Crayon Film

Choose the lightest route that can do the job. A motion brief needs an editable scene. If an existing edit is locked and the user only wants a new finish, go to [Footage](#footage). An existing Blender, drawing or compositing project can keep its tools. Match the visual tests in SKILL.md there.

## Start a scene

Use Python 3.10 or newer. Run these commands from the directory containing SKILL.md, replacing `my-film` with a fresh path in the user's workspace. Use an environment scoped to the project. Use `python3` where appropriate.

```sh
python -m pip install playwright imageio-ffmpeg
python -m playwright install chromium
python scripts/start.py my-film
```

You can skip the browser download when Chrome is installed. System FFmpeg with libx264 and AAC takes precedence over imageio-ffmpeg. Three.js and its license travel with the project. No npm build, account or model key is needed. The renderer runs a temporary loopback server. Use trusted local scene code.

Design the set in `my-film/scene.js`. It starts empty so the subject belongs to this brief. A quick mechanical test can replace the file with this scene.

```js
import {group, oval, box, kind, v, setCamera, scene} from './src/ink.js'
const actor=group()
oval(actor,'dc5843/902236',0,0,0,.38,.46,.36)
box(scene,'e4b367/a05232',0,-.1,0,5,.2,2,.9,kind.wood)
export function pose(t){
  const u=Math.min(1,Math.max(0,t))
  actor.position.set(1.5*u-.75,.46+2.8*u*(1-u),0)
  setCamera(v(0,.78,0),4,.18,.1)
}
```

From the new project directory, make a proof before committing to the full render.

```sh
python render.py --still 0.5 --size 1080x1080 --out first.png
python render.py --seconds 1 --fps 30 --size 640x640 --out proof.mp4
```

Use the following for a longer scene with a full mix. `--start` seeks the scene and the mix together. Without `--audio` the movie is silent. Use a new output name for each pass.

```sh
python render.py --start 2 --seconds 1 --fps 60 --size 540x960 --audio mix.wav --out action.mp4
python render.py --seconds 9 --fps 60 --size 1080x1920 --scale 2 --crf 15 --audio mix.wav --out film.mp4
```

## Build the look

- Inspect [material studies](references/marks.jpg). Look at the exposed paper, colour in the shadows, directional grain, and the difference between a near edge and a distant one. Draw a new cast.
- `src/ink.js` exports Three.js as `T`. Use Y up, +Z towards the camera at zero yaw. Build meshes once. `pose(t)` sets all transforms from absolute seconds. Avoid accumulating rotations, creating new meshes or drawing fresh random values inside it. Seeded `rand(lo,hi)` is for construction.
- `style({paper:'f4ead5',pen:'4a363b',sun:v(-.4,.9,.55),centre:v(),span:10,haze:.35})` sets the stock, outline, light direction, shadow centre, shadow coverage and distance fade. Keep the shadow volume tight around the action.
- `setCamera(target,distance,elevation,yaw,roll=0,fov=33)` takes radians except vertical field of view in degrees. Test both ends of a move at the delivery aspect. On a portrait frame, horizontal space is scarce.
- Use `group(parent,x,y,z)` for pivots. `box(parent,colour,x,y,z,w,h,d,pen,kind)` takes full dimensions. `oval(parent,colour,x,y,z,rx,ry,rz,pen,null,kind,segments)` takes radii. Colours are six hex digits or a lit/shadow pair like `f35936/a91c2c`. Start near pen weight 1 on a focal contour and 0.5 on detail.
- `pipe(parent,colour,points,radius,pen)` sweeps a tube along XYZ points. `lathe(parent,colour,x,y,z,profile)` turns radius-height pairs. `patch(parent,colour,n,m,(u,v)=>[x,y,z],pen,kind)` samples a curved surface with both parameters from 0 to 1. For custom silhouettes use `paint(geometry,colour,parent,pen,kind)`. Keep each independently moving part separate.
- Start with `kind.wax`. Use `wood` with the board along local X, `petal` with the base at u=0, `earth` on horizontal banks and `water` inside the shoreline. `stone`, `porcelain`, `bark`, `ink` and `enamel` give different coverage. Only `ink` and `enamel` deliberately suppress most tooth. Each name is a property of `kind`.
- For a colour reveal, call `layer(1)` before making a group of meshes, then `layer(0)` to reset. Use `wash(1,sm(1,2,t))` inside the pose to fill them between seconds one and two. Indices run from 0 to 15.
- Draw final glints and typeset text with optional `export function finish(t,ctx)`. `project(worldPoint)` returns the canvas coordinates. Use `W,H,dpr` from ink.js. Draw lettering at the final aspect, allow for the oversampling factor and inspect the encoded result.

## Contact and movement

Make the visible pattern a child of the moving group. Use a separate light reflection. For a sphere in world space with a stationary track and a unit-scale parent, the spin axis follows the contact normal crossed with the direction of travel.

```js
import {rolling} from './src/roll.js'
const r=.4
const position=t=>v(t-1,r,0)
const turn=rolling({position,radius:r,seconds:2})
// Within pose(t), with a group named body and contact imported from ink.js
body.position.copy(position(t))
body.quaternion.copy(turn(t))
contact(body.position,r) // optional soft occlusion and glass caustic for one sphere
```

Supply `normal:t=>...` for a curved path. Return the actual outward surface normal during contact and `null` during flight to keep the last spin. `impulse(t,dt)` may return a replacement angular velocity in radians per second. The helper computes orientation only. Author the centre path, collisions and rebounds. Check a full revolution against a travelled distance of 2πr. A sliding or motor-driven object needs its own slip model.

## Footage

For a faithful illustrated remake, map shot boundaries and key poses to timestamps. Trace silhouettes and joints or reconstruct depth and camera, then match occlusions, contact, timing and audio. Reapply approved marks and text from source artwork. Check faces, fingers and thin strokes against the source cut.

For a fast look study, use the optional local pass from the skill directory.

```sh
python -m pip install numpy opencv-python-headless imageio-ffmpeg
python scripts/restyle.py source.mp4 --width 720 --seconds 2 --strength 0.85 --out trial.mp4
python scripts/restyle.py source.mp4 --out illustrated.mp4
```

Use square-pixel SDR clips. The pass estimates movement for broad strokes using optical flow. It can smear at cuts, reflections and occlusions. Stock texture stays fixed. Check details at full size and reduce `--strength` or rebuild difficult shots. The output is H.264 with the first audio stream re-encoded to AAC when present. It does not carry subtitles, extra streams or HDR. Variable rate sources become constant rate. Specify `--fps 30000/1001` or the intended rate when necessary. Confirm sync before accepting the conversion. The pass retains the original acting, camera and physics.

## Export checks

From the skill directory, adapt these paths and expectations to the final cut.

```sh
python scripts/check.py my-film/film.mp4 --fps 60 --seconds 9 --require-audio --sheet my-film/check.jpg
```

The checker fully decodes the movie, reports stream information and FFmpeg loudness readings, and samples up to twelve frames including both ends. Omit `--require-audio` for deliberately silent work. Verify sound against picture by ear where possible. Inspect extra frames around fast contact or lettering. The sheet alone can miss a one-frame defect.

If textures crawl, check for per-frame randomization and object coordinates in `src/pose.vert`. For rough edges, try `--scale 2`. For sharp judder, try `--samples 2 --exposure .3` on a short stretch. Multiple samples increase render time. For WebGL2 errors try Chrome or `--channel msedge` on a machine with float render targets. Reduce scale or frame size for a memory limit. For Python or FFmpeg errors, check the active interpreter and executable before changing project dependencies.
