const photos = [['pour','Mark mixing a drink'],['airmail','An Airmail cocktail being topped up'],['grasshopper','Two cocktails with citrus garnishes'],['prize','At the Wyborowa Mixing Competition'],['pmartini','Two cocktails at the bar'],['banana','Banana cocktail'],['drink','A drink with a sprig of rosemary']];

let current = 0;
function showPhoto(step){
  current = (current + step + photos.length) % photos.length;
  const [file, alt] = photos[current];
  const photo = document.querySelector('#photo');
  photo.src = 'assets/signal/'+file+'.webp';
  photo.alt = alt;
  document.querySelector('output').value = '0'+(current+1)+' / 07';
}
document.querySelectorAll('.controls button').forEach((button,i)=>button.onclick=()=>showPhoto(i?1:-1));
function initWaveform(){
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  function resize(){
    canvas.width = canvas.clientWidth*2;
    canvas.height = canvas.clientHeight*2;
    ctx.scale(canvas.width/700,canvas.height/460);
    const gradient = ctx.createLinearGradient(0,0,700,300);
    ['#4346ef','#a488ff','#67f6fb','#6752ff'].forEach((c,i)=>gradient.addColorStop(i/3,c));
    ctx.strokeStyle = gradient;
    draw(phase);
  }
  function draw(phase){
    ctx.clearRect(0,0,700,460);
    for(let i=0;i<78;i++){
      ctx.beginPath();
      const t=i/78;
      for(let x=0;x<=700;x+=2){
        const peak=(center,w)=>Math.exp(-(((x-center)/w)**2));
        // Keep the full phase envelope centered within the 460-unit canvas.
        const y=241+160*t-peak(275+190*t,72+40*t)*(143+65*Math.sin(6*t+phase))
          -peak(520-240*t,75)*90+30*Math.sin(x/54-5*t+phase)+16*Math.cos(x/31+3*t);
        ctx.lineTo(x,y);
      }
      ctx.globalAlpha=.35+.55*t;
      ctx.stroke();
    }
  }
  let visible = false, frame, last = 0, elapsed = 0, phase = 0, pointer = 0;
  function tick(now){
    frame = requestAnimationFrame(tick);
    const dt = Math.min(now - last, 80);
    if(dt < 33) return;
    last = now;
    elapsed += dt;
    const target = .26 * Math.sin(elapsed / 3400) + pointer;
    phase += (target - phase) * (1 - Math.exp(-dt / 170));
    draw(phase);
  }
  function syncMotion(){
    cancelAnimationFrame(frame);
    if(reducedMotion.matches){
      phase = pointer = 0;
      draw(0);
    } else if(visible && !document.hidden){
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    syncMotion();
  }).observe(canvas);
  reducedMotion.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  canvas.onpointermove = e => {
    if(!reducedMotion.matches) pointer = e.offsetX / canvas.clientWidth * 1.6 - .8;
  };
  canvas.onpointerleave = () => { pointer = 0; };
}

const next = document.querySelector('.next');
next.onclick = () => next.setAttribute('aria-pressed', next.getAttribute('aria-pressed') !== 'true');

initWaveform();
