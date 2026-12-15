# Christmas Tree 3D

A small, cozy 3D Christmas scene: a low-poly tree with twinkling lights and a
spinning star, a toy train with Santa riding in the engine, circling the tree on
its track, falling snow, and a snowy night all around. Everything is built from
simple shapes in code, so there are no 3D model files to download.

## Stack

- **Next.js 16** (App Router, TypeScript)
- **three.js** for 3D
- **@react-three/fiber**: write the 3D scene as React components
- **@react-three/drei**: helpers (OrbitControls for the camera, Stars for the sky)
- **@react-three/postprocessing**: Bloom glow on the lights and star, plus a soft vignette

## Run it

Needs Node.js 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

For a production build: `npm run build` then `npm start`.

## Where things live

```
app/
  layout.tsx          page shell and title
  page.tsx            renders <Experience />
  globals.css         overlay text and button styles
components/
  Experience.tsx      buttons (train on/off, snow on/off) + loads the 3D scene in the browser only
  scene/
    Scene.tsx         Canvas, camera, lights, fog, stars, camera controls, glow
    ChristmasTree.tsx tree tiers, snow caps, ornaments, string lights, star
    ToyTrain.tsx      track, engine (with smoke and head lamp), two gift wagons
    Santa.tsx         toy Santa who waves from the engine
    Snow.tsx          falling snow particles
    Ground.tsx        snowy ground, drifts, small pines in the distance
    Gifts.tsx         wrapped presents under the tree
    random.ts         seeded random numbers so the layout is the same every load
```

## Easy knobs to turn

- Train speed: `SPEED` in `components/scene/ToyTrain.tsx`
- Track size: `TRACK_RADIUS` in the same file
- Amount of snow: `COUNT` in `components/scene/Snow.tsx`
- Glow strength: the `<Bloom intensity>` in `components/scene/Scene.tsx`
- Camera auto-spin: `autoRotateSpeed` on `<OrbitControls>` (set `autoRotate={false}` to turn it off)
- Colors: the color arrays at the top of each scene file

## Ideas to extend tomorrow

1. **Music**: a "play" button with a soft music-box jingle (use an `<audio>` element; browsers only allow sound after a click).
2. **Click the train**: add `onClick` on the engine to blow a whistle or make it go faster for a few seconds.
3. **Carousel instead of a train**: swap `ToyTrain` for a little merry-go-round with Santa and reindeer bobbing up and down.
4. **Reindeer sleigh in the sky**: a second loop that flies Santa's sleigh over the tree.
5. **Light themes**: a button that switches the string lights between warm white, rainbow and blue.
6. **Day/night toggle**: change background, fog and light colors together.
7. **Real models**: replace the simple shapes with a free `.glb` model using drei's `useGLTF`.
8. **Countdown to Christmas** in the overlay.
9. **Deploy**: push to GitHub and import the repo on Vercel for a free link to share.
