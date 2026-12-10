// A static flow field narrows irregular inputs into evenly spaced output lanes.
const canvas = document.querySelector('#flow');
const context = canvas.getContext('2d');
function drawFlow() {
  const { width, height } = canvas.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  const colors = ['#c9ed7a', '#88c4a4', '#e5b783'];
  for (let band = 0; band < colors.length; band++) {
    for (let lane = 0; lane < 22; lane++) {
      context.beginPath();
      for (let step = 0; step <= 220; step++) {
        const t = step / 220;
        const spread = (lane - 10.5) / 21;
        const wave = Math.sin(t * 6.2 + band * 1.75 + spread * 1.1);
        const taper = Math.pow(1 - t, 1.2);
        const y = 0.51 + wave * taper * 0.32 + spread * (0.12 + taper * 0.16) + (band - 1) * 0.073 * t;
        if (step === 0) context.moveTo(0, y * height);
        else context.lineTo(t * width, y * height);
      }
      context.strokeStyle = colors[band];
      context.globalAlpha = 0.65 + (lane % 4) * 0.09;
      context.lineWidth = 0.95;
      context.stroke();
    }
  }
}
if (context) {
  drawFlow();
  new ResizeObserver(drawFlow).observe(canvas);
}
