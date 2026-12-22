// Original eight-bar music box miniature
const score = [
    [83, 86, 90, 88, 86, 81],
    [79, 83, 86, 83, 81, -1],
    [76, 79, 83, 86, 90, 91],
    [90, -1, 88, 86, 81, -1],
    [83, 86, 91, 90, 86, 83],
    [81, 85, 88, 86, 85, 81],
    [79, 83, 86, 88, 81, 78],
    [79, -1, 86, 83, 79, -1],
  ],
  bass = [
    [55, 62, 71],
    [52, 59, 67],
    [48, 55, 64],
    [50, 57, 66],
    [47, 54, 62],
    [45, 52, 61],
    [48, 55, 62],
    [43, 50, 59],
  ];
const beat = 0.425,
  duration = beat * 48;
function song(ctx, bus, when) {
  function bell(n, at, g, low) {
    for (const [factor, volume, decay] of low
      ? [
          [1, 1, 2.5],
          [2, 0.22, 1.7],
        ]
      : [
          [1, 1, 1.85],
          [2.004, 0.26, 1.05],
          [3.99, 0.09, 0.61],
          [5.21, 0.04, 0.15],
        ]) {
      let osc = ctx.createOscillator(),
        amp = ctx.createGain();
      osc.frequency.value = 440 * 2 ** ((n - 69) / 12) * factor;
      osc.connect(amp);
      amp.connect(bus);
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(g * volume, at + 0.009);
      amp.gain.exponentialRampToValueAtTime(0.00001, at + decay);
      osc.start(at);
      osc.stop(at + decay + 0.01);
    }
  }
  score.forEach((bar, i) => {
    let at = when + i * 6 * beat;
    bar.forEach((n, j) => {
      if (n >= 0) bell(n, at + j * beat, 0.105 * (j % 3 ? 0.76 : 1), false);
    });
    bass[i].forEach((n, j) => bell(n, at + j * beat * 0.99, 0.094, true));
  });
}
let context, bus, timer;
$("sound").onclick = async () => {
  if (!context) {
    context = new AudioContext();
    bus = context.createGain();
    bus.gain.value = 0.7;
    bus.connect(context.destination);
    let at = context.currentTime + 0.05;
    function schedule() {
      if (at < context.currentTime + 1) {
        song(context, bus, at);
        at += duration;
      }
    }
    schedule();
    timer = setInterval(schedule, 400);
    await context.resume();
  } else if (context.state === "running") await context.suspend();
  else await context.resume();
  const on = context.state === "running";
  $("sound").classList.toggle("active", on);
  $("sound").title = $("sound").ariaLabel = on ? "暂停八音盒" : "播放八音盒";
};
