/* Animate the original dot grid with the crest, trough, and echo of a drop.
   The episode clock makes the field deterministic after cuts and seeks. */
window.addStageRipple = function (timeline, duration, masterOffset = 0) {
  const width = 1920;
  const height = 1080;
  const dropInterval = 3.8;
  const waveSpeed = 430;
  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;
  const maskContext = mask.getContext("2d");
  const dots = [];

  // Keep the existing 32px lattice and its interleaved small dots.
  for (let x = 8, column = 0; x < width; x += 16, column++) {
    const small = column % 2 === 1;
    for (let y = 8 + (small ? 16 : 0); y < height; y += 32) {
      const distance = Math.hypot(x - 1136, y - 502);
      dots.push({ x, y, small, delay: distance / waveSpeed });
    }
  }

  const surfaces = Array.from(document.querySelectorAll(".stage-grain-field"), host => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    host.appendChild(canvas);
    const tint = getComputedStyle(host).getPropertyValue("--stage-dot").trim() || "#b6e9f5";
    return { context: canvas.getContext("2d"), tint: tint.slice(0, 7) };
  });

  const playhead = { seconds: 0 };
  const opacityLevels = [.13, .22, .29, .36, .44, .51, .59];

  function pulse(age, start, length) {
    const progress = Math.max(0, Math.min(1, (age - start) / length));
    return Math.sin(Math.PI * progress);
  }

  function draw() {
    const seconds = masterOffset + playhead.seconds + .68;
    const paths = opacityLevels.map(() => new Path2D());
    for (const { x, y, small, delay } of dots) {
      const phase = seconds - delay;
      const age = phase - dropInterval * Math.floor(phase / dropInterval);
      const crest = pulse(age, 0, .37);
      const trough = pulse(age, .25, .38);
      const echo = pulse(age, .53, .35);
      const position = y - 10.5 * crest + 6 * trough - 3.5 * echo;
      const size = (small ? 1.12 : 1.95) + (small ? .65 : 1) * crest + .33 * echo;
      const glow = Math.min(6, Math.round((small ? 0 : 1) + 5 * crest + 2 * echo));
      paths[glow].moveTo(x + size, position);
      paths[glow].arc(x, position, size, 0, 2 * Math.PI);
    }

    maskContext.clearRect(0, 0, width, height);
    opacityLevels.forEach((opacity, index) => {
      maskContext.globalAlpha = opacity;
      maskContext.fill(paths[index]);
    });
    for (const { context, tint } of surfaces) {
      context.clearRect(0, 0, width, height);
      context.drawImage(mask, 0, 0);
      context.globalCompositeOperation = "source-in";
      context.fillStyle = tint;
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = "source-over";
    }
  }

  // Native exports seek with callbacks suppressed. A property setter renders
  // the same locked field on every seek as well as during interactive playback.
  let clockSeconds = 0;
  Object.defineProperty(playhead, "seconds", {
    get() { return clockSeconds; },
    set(value) { clockSeconds = value; draw(); },
  });
  draw();
  timeline.to(playhead, { seconds: duration, duration, ease: "none" }, 0);
};
