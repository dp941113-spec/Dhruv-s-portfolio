// A row of independently oriented glass lenses. All geometry and studio
// lighting are local, so the live view also works in the offline edition.
(() => {
  const stage = document.querySelector('.sculpture');
  const canvas = stage.querySelector('canvas');
  const hero = document.getElementById('home');
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    depth: false,
    failIfMajorPerformanceCaveat: true,
  });

  const vertex = `
    precision highp float;
    attribute vec3 pos;
    attribute vec3 norm;
    uniform mat3 rotation;
    uniform vec2 center, screen;
    uniform float radius;
    varying vec3 normal, local;
    varying vec2 coords;
    void main(){
      vec3 h=rotation*pos;
      // A long portrait lens keeps the front row close to orthographic.
      float f=8.3;
      vec2 p=h.xy*radius*f/(f-h.z);
      gl_Position=vec4(2.*(center+p)/screen,-h.z*.47,1.);
      local=pos;
      normal=norm;
      coords=vec2(1.,-1.)*(center+p)+.5*screen;
    }`;
  const fragment = `
    precision highp float;
    varying vec3 normal, local;
    varying vec2 coords;
    uniform mat3 rotation;
    uniform float phase, night;
    uniform vec3 eye;
    uniform vec4 wake[3];
    const vec3 white=vec3(1.,.986,.966);

    // Spectral bias in the thin layer of metal oxide on the glass.
    vec3 spectrum(float p){
      return .5+.5*cos(6.283185*(p+vec3(.0,.66,.33)));
    }
    float band(float x,float width,float blur){
      return 1.-smoothstep(width,width+blur,abs(x));
    }
    // Reflections of long softboxes, black flags, and narrow light strips.
    vec3 studio(vec3 d){
      float x=d.x+.28*d.y;
      float y=d.y-.41*d.x;
      float p= x*.63+y*.58+d.z*.24+phase;
      vec3 tint=spectrum(.3*p+.7+.18*y);
      vec3 color=vec3(.035,.018,.085)+.08*tint;
      color+=vec3(.27,.29,.57)*smoothstep(-.03,.63,y);
      color+=vec3(.63,.59,.60)*smoothstep(.61,.78,-d.z);
      color=mix(color,vec3(.19,.12,.42),band(y-.15,.12,.15)*.74);
      color+=vec3(.62,.66,.98)*band(x+.55,.16,.18);
      color+=vec3(.49,.4,.53)*band(x-.7,.098,.10);
      color*=1.-.94*band(y+.42,.13,.04);
      color*=1.-.89*band(x+.315,.04,.016);
      color*=1.-.87*band(x-.345,.055,.06);
      color+=1.4*white*band(y-.65,.087,.025);
      color+=1.53*white*band(x+.71,.024,.012);
      color+=1.35*white*band(x-.42,.012,.024);
      color+=vec3(.5,.51,1.2)*band(y+.37,.009,.018);
      color+=vec3(.97,.89,.82)*band(y+.73,.12,.077);
      color+=vec3(.14,.19,.6)*band(y+.90,.055,.035);
      color+=vec3(.7,.55,.37)*band(p-.37,.034,.12);
      color+=white*band(x+.12,.009,.012);
      color+=white*band(y-.16,.004,.006);
      return color;
    }

    // Intersection of an internal ray with the two faces and cylindrical edge.
    // The blended normal approximates the small bevel where the surfaces meet.
    vec3 traceExit(inout vec3 p,vec3 ray){
      float a=dot(ray.xy,ray.xy);
      float b=dot(p.xy,ray.xy);
      float wall=(sqrt(max(0.,b*b-a*(dot(p.xy,p.xy)-1.)))-b)/max(.00001,a);
      float face=(.214-sign(ray.z)*p.z)/max(abs(ray.z),.0001);
      p+=ray*max(.0001,min(face,wall));
      float edge=smoothstep(-.119,.117,length(p.xy)-1.-abs(p.z)+.214);
      vec3 plane=vec3(p.xy*.108,sign(p.z));
      return normalize(mix(plane,vec3(p.xy,0.),edge));
    }

    void main(){
      vec3 N=normalize(normal);
      // Bend the incident light as a wave passes over a lens.
      vec2 slope=vec2(0.);
      for(int j=0;j<3;j++){
        if (wake[j].w <= 0.) continue;
        vec2 delta=coords-wake[j].xy;
        float dist=length(delta);
        float offset=dist-wake[j].z;
        float wave=band(offset,3.,23.)*sin(offset*.24)*wake[j].w;
        slope+=wave*delta/max(dist,1.);
      }
      vec3 I=normalize(local-eye+vec3(.55*slope,0.)*rotation);
      float v=clamp(-dot(N,I),.0,1.);
      float side=1.-abs(N.z);
      vec3 refl=reflect(I,N);
      vec3 env=studio(rotation*refl);
      float r=length(local.xy);
      vec3 p=local;
      vec3 ray=refract(I,N,.657);
      vec3 B=traceExit(p,ray);
      vec3 through=refract(ray,-B,1.522);
      vec3 bounce=reflect(ray,B);
      float tir=1.-step(.1,dot(through,through));
      float rim=1.-abs(B.z);
      vec3 p2=p;
      vec3 C=traceExit(p2,bounce);
      vec3 secondary=refract(bounce,-C,1.522);
      vec3 inner=rotation*reflect(bounce,C);
      vec3 transmitted=rotation*through;
      vec3 path=mix(transmitted,rotation*secondary,tir);
      path=mix(inner,path,step(.2,dot(path,path)));
      float key=.28*phase+dot(path,vec3(.33,.49,.25))+.23*local.x;
      float angle=phase+.49*local.y-.22*local.x+.21*local.x*local.y+2.03*v;
      vec3 sheen=spectrum(angle*.81);
      float edge=max(side,rim);
      vec3 dispersion=spectrum(1.7*key+2.3*B.z+.29*p.y+.15*phase);
      vec3 refracted=studio(path);
      vec3 doubleImage=studio(inner);

      // A purple coating darkens under grazing angles. The glass stays clear
      // in its center, with thicker rings of color near the curved edge.
      vec3 lavender=vec3(.71,.61,1.);
      vec3 filterColor=mix(vec3(.25,.16,.76),vec3(.84,.36,.84),.4+.4*sin(phase*7.0));
      vec3 glaze=mix(sheen,lavender,.51);
      glaze=mix(glaze,vec3(1.,.37,.16),smoothstep(.67,.92,phase)*.6);
      glaze=mix(glaze,vec3(.34,.24,.86),.44*(1.-smoothstep(0.,.21,phase)));
      float arc=length(local.xy-vec2(1.26,-.15))-.97;
      float arc2=length(local.xy-vec2(-1.68,.28))-1.13;
      vec3 base=mix(vec3(.84,.8,.84),vec3(.22,.17,.27),night);
      vec3 face=base*mix(vec3(.73,.74,.85),glaze,.61);
      face*=.77+.12*sin(phase*8.)+.1*cos(4.*local.x+4.*local.y);
      face*=1.-.53*smoothstep(.74,.916,r);
      face=mix(face,face*filterColor*.6,(.96-.35*v)*(1.-smoothstep(-.12,.26,arc)));
      face=mix(face,face*filterColor,.89*(1.-smoothstep(-.14,.09,arc2)));
      face+=vec3(.28,.2,.46)*band(arc,.01,.07)+.09*band(arc2,.006,.015);
      vec3 dye=mix(dispersion,filterColor,.49);
      vec3 color=mix(face,vec3(.018,.012,.049),edge);
      color+=refracted*mix(vec3(.92,.92,1.),dye,.95)*(.11+.4*edge+.19*tir);
      color+=doubleImage*mix(.08,.26,edge)*(.19+.82*glaze);
      float fresnel=.054+.69*pow(1.-v,3.);
      color+=env*(fresnel+.075+.13*side)*(.5+.55*glaze);
      float thin=pow(.5+.5*cos(10.*angle+3.8*p.x),6.);
      color+=.15*sheen*thin;
      color+=edge*.06*dye;
      color += .48*white*band(r-.9,.001,.007)*(.65+.35*sin(14.*local.y));
      color=mix(color,white,smoothstep(.94,1.,1.-v)*.82);
      // Roll off strong highlights without bleaching the reflective edges.
      color.g*=.96;
      color=pow(color,vec3(1.24));
      color=color/(1.+.47*max(vec3(0.),color-.59));
      color=mix(color,vec3(dot(color,vec3(.33,.39,.28))),.105);
      gl_FragColor=vec4(color,1.);
    }`;
  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  // Revolve a shallow convex face, a polished fillet, a straight edge and a
  // matching rear face. Both the geometry and the shading normals are smooth.
  function lens() {
    const profile = [];
    const slices = 112,
      bevel = 0.083;
    for (let i = 0; i < 12; i++) {
      const r = (0.917 * i) / 12;
      profile.push([r, 0.214 + 0.052 * (0.917 * 0.917 - r * r), 0.104 * r, 1]);
    }
    for (let i = 0; i <= 12; i++) {
      const a = 0.095 + ((Math.PI / 2 - 0.095) * i) / 12;
      profile.push([
        1 - bevel + bevel * Math.sin(a),
        0.214 - bevel + bevel * Math.cos(a),
        Math.sin(a),
        Math.cos(a),
      ]);
    }
    profile.push(
      ...profile
        .slice()
        .reverse()
        .map(([r, z, u, w]) => [r, -z, u, -w]),
    );
    const vertices = [],
      indices = [];
    profile.forEach(([r, z, u, v], k) => {
      for (let i = 0; i < slices; i++) {
        const a = (i * Math.PI * 2) / slices,
          x = Math.cos(a),
          y = Math.sin(a);
        vertices.push(x * r, y * r, z, x * u, y * u, v);
        if (k === 0) continue;
        const j = k * slices + i,
          n = k * slices + ((i + 1) % slices);
        indices.push(j - slices, j, n, n, n - slices, j - slices);
      }
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    return indices.length;
  }
  function setup() {
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const count = lens();
    for (const [name, offset] of [
      ['pos', 0],
      ['norm', 12],
    ]) {
      const id = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(id);
      gl.vertexAttribPointer(id, 3, gl.FLOAT, false, 24, offset);
    }
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    const u = {};
    for (const k of ['rotation', 'center', 'screen', 'radius', 'phase', 'night', 'eye', 'wake[0]'])
      u[k] = gl.getUniformLocation(program, k);
    return { u, count };
  }

  // Horizontal position, height, radius in widths, yaw, tilt, film phase.
  const arc = [
    [-0.027, 0.375, 0.132, 31, -32, 0.29],
    [0.069, 0.412, 0.12, 43, -43, 0.02],
    [0.179, 0.515, 0.111, 59, -38, 0.46],
    [0.304, 0.637, 0.106, 73, -24, 0.81],
    [0.435, 0.694, 0.098, 84, -9, 0.17],
    [0.562, 0.71, 0.102, 98, 10, 0.38],
    [0.698, 0.654, 0.109, 114, 24, 0.92],
    [0.814, 0.546, 0.119, 129, 39, 0.08],
    [0.917, 0.462, 0.125, 142, 44, 0.61],
    [1.018, 0.433, 0.13, 146, 47, 0.74],
  ];
  const rotation = new Float32Array(9);
  const lenses = arc.map(([x, y, r, yaw, tilt, phase], i) => ({
    x,
    y,
    r,
    yaw,
    tilt,
    phase,
    initialTilt: Math.sin(-i * 0.69) * 5,
    initialYaw: Math.cos(-i * 0.69 * 0.81) * 6.5,
  }));
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const ripples = new Float32Array(12);
  const pulses = [];
  let w,
    h,
    ready,
    visible = false,
    request,
    previous,
    clock = 0;
  let quality = 1,
    fastest = 1000 / 60,
    elapsed = 0,
    samples = 0,
    stalled = 0;
  let layers = false,
    sheet,
    currentTheme;

  // The fallback uses individual renders of the same lenses on composited
  // layers. This keeps the page responsive even with software graphics.
  function useLayers() {
    if (layers) return;
    layers = true;
    for (const [i, lens] of lenses.entries()) {
      lens.node = document.createElement('span');
      lens.node.className = 'lens';
      lens.node.style.backgroundPosition = (i % 5) * 25 + '% ' + (i < 5 ? 0 : 100) + '%';
      stage.append(lens.node);
    }
    refresh();
  }
  function loadSheet() {
    const theme = root.dataset.theme;
    if (currentTheme === theme) return;
    currentTheme = theme;
    const img = new Image();
    img.onerror = () => {
      if (img === sheet) stage.classList.remove('ready');
    };
    img.onload = () => {
      if (img !== sheet) return;
      stage.style.setProperty('--sheet', 'url("' + img.src + '")');
      stage.classList.add('ready', 'layered');
    };
    sheet = img;
    img.src = theme === 'dark' ? 'assets/lenses-dark.webp' : 'assets/lenses-light.webp';
  }
  function sizeCanvas() {
    const resolution = Math.min(devicePixelRatio, 2, Math.sqrt(2050000 / (w * h))) * quality;
    const width = Math.round(w * resolution),
      height = Math.round(h * resolution);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.uniform2f(ready.u.screen, w, h);
    gl.uniform1f(ready.u.night, root.dataset.theme === 'dark' ? 1 : 0);
  }
  function layout() {
    const aspect = w / h;
    const scale = Math.min(1.08, 1.76 / aspect);
    const vertical = Math.min(1, Math.max(0, (1.25 - aspect) * 1.48));
    const portrait = Math.min(1, Math.max(0, (0.92 - aspect) * 2.3));
    for (const lens of lenses) {
      lens.left = (lens.x - 0.5) * w * (1 + vertical * 0.16 + portrait * 0.2);
      lens.top = (lens.y - 0.014 + vertical * (0.088 + 0.19 * (0.7 - lens.y)) - portrait * 0.038 - 0.5) * h;
      lens.radius = w * lens.r * scale * (1 + vertical * 0.23 + portrait * 0.57);
      if (layers) {
        lens.node.style.width = lens.radius * 2.1 + 'px';
        lens.node.style.left = w * 0.5 + lens.left - lens.radius * 1.05 + 'px';
        lens.node.style.top = h * 0.5 + lens.top - lens.radius * 1.05 + 'px';
      }
    }
    if (layers) loadSheet();
    else sizeCanvas();
  }
  // Keep frame cadence independent of pixel density. Ignore brief hiccups,
  // then trim only the WebGL buffer if a sustained load misses refreshes.
  function adapt(ms) {
    if (layers || ms < 3) return;
    stalled = ms > 90 ? stalled + 1 : 0;
    if (stalled >= 3) {
      useLayers();
      return;
    }
    if (ms > 90) return;
    fastest = Math.min(fastest, ms);
    elapsed += ms;
    samples++;
    if (elapsed < 900) return;
    const avg = elapsed / samples;
    elapsed = 0;
    samples = 0;
    if (avg > fastest * 1.35 && quality > 0.7) {
      quality = Math.max(0.68, quality - 0.16);
      sizeCanvas();
    } else if (avg > 35 && quality <= 0.7) useLayers();
  }
  function ripple(x, y) {
    const now = performance.now(),
      last = pulses[0];
    if (
      last &&
      (now - last.time < 150 || (now - last.time < 600 && Math.hypot(x - last.x, y - last.y) < 50))
    )
      return;
    const ring = document.createElement('span');
    ring.className = 'ripple';
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
    stage.appendChild(ring);
    ring.addEventListener('animationend', () => ring.remove(), { once: true });
    pulses.unshift({ x, y, time: now });
    if (pulses.length > 3) pulses.pop();
  }
  function drawGlass(lens, cx, cy, yaw, tilt, phase) {
    const { u, count } = ready;
    const a = (yaw * Math.PI) / 180,
      b = (tilt * Math.PI) / 180;
    const c = Math.cos(a),
      s = Math.sin(a),
      d = Math.cos(b),
      t = Math.sin(b);
    rotation[0] = c * d;
    rotation[1] = c * t;
    rotation[2] = -s;
    rotation[3] = -t;
    rotation[4] = d;
    rotation[5] = 0;
    rotation[6] = s * d;
    rotation[7] = s * t;
    rotation[8] = c;
    gl.uniformMatrix3fv(u.rotation, false, rotation);
    gl.uniform3f(u.eye, -8.3 * s, 0, 8.3 * c);
    gl.uniform2f(u.center, cx, cy);
    gl.uniform1f(u.radius, lens.radius);
    gl.uniform1f(u.phase, phase);
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  }
  function render(now) {
    if (!layers) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (pulses.length) {
        ripples.fill(0);
        for (let i = 0; i < pulses.length; i++) {
          const { x, y, time } = pulses[i];
          const t = Math.max(0, (now - time) / 1050);
          if (t >= 1) {
            pulses.length = i;
            break;
          }
          ripples[4 * i] = x;
          ripples[4 * i + 1] = y;
          ripples[4 * i + 2] = 18 + 124 * t;
          ripples[4 * i + 3] = reduced.matches ? 0 : (1 - t) * (1 - t);
        }
        gl.uniform4fv(ready.u['wake[0]'], ripples);
      }
    }
    for (let i = 0; i < lenses.length; i++) {
      const lens = lenses[i];
      const wave = clock * 0.64 - i * 0.69;
      const swing = Math.sin(wave);
      const dx = w * (0.005 * swing + 0.012 * pointer.x);
      const dy = h * (0.013 * Math.sin(wave + 1.2) + 0.016 * pointer.y);
      const yaw = 6.5 * Math.cos(wave * 0.81) + 9 * pointer.x;
      const tilt = swing * 5 + pointer.y * 6;
      if (layers) {
        const turn = (yaw - lens.initialYaw) * 0.79;
        const twist = lens.initialTilt - tilt;
        lens.node.style.transform = `translate3d(${dx}px,${-dy}px,0) perspective(900px) rotateZ(${twist}deg) rotateY(${turn}deg) rotateX(${pointer.y * 6}deg)`;
      } else {
        const cx = lens.left + dx;
        if (Math.abs(cx) > w * 0.5 + lens.radius * 1.05) continue;
        drawGlass(
          lens,
          cx,
          -lens.top + dy,
          lens.yaw + yaw,
          lens.tilt + tilt,
          lens.phase + 0.043 * Math.sin(clock * 0.34 + 0.8 * i) + 0.045 * pointer.x,
        );
      }
    }
  }
  function active() {
    return visible && !document.hidden && w > 0 && h > 0;
  }
  function animate(now) {
    if (!active() || reduced.matches) return;
    // Use every animation frame. A 120 Hz screen gets twice as many steps
    // as a 60 Hz screen, with the same motion over a given period.
    const ms = previous == null ? 0 : Math.max(0, now - previous);
    previous = now;
    const dt = Math.min(0.064, ms / 1000);
    const ease = -Math.expm1(-dt * 7);
    clock += dt;
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;
    if (!layers) {
      adapt(ms);
      if (layers) return; // useLayers restarted the loop
    }
    render(now);
    request = requestAnimationFrame(animate);
  }
  function refresh() {
    cancelAnimationFrame(request);
    previous = undefined;
    stalled = elapsed = samples = 0;
    if (!visible || document.hidden) return;
    w = stage.clientWidth;
    h = stage.clientHeight;
    if (!w || !h) return;
    layout();
    render(performance.now());
    if (!layers) stage.classList.add('ready');
    if (!reduced.matches) request = requestAnimationFrame(animate);
  }
  function follow(event) {
    if (reduced.matches || !active()) return;
    // The hero starts at the page origin. Page coordinates avoid a layout
    // measurement on every input event, including while the page scrolls.
    const x = event.pageX,
      y = event.pageY;
    pointer.tx = (2 * x) / w - 1;
    pointer.ty = 1 - (2 * y) / h;
    ripple(x, y);
  }
  hero.addEventListener('pointermove', follow, { passive: true });
  hero.addEventListener('pointerdown', follow, { passive: true });
  hero.addEventListener('pointerleave', () => (pointer.tx = pointer.ty = 0));
  canvas.addEventListener('webglcontextlost', () => {
    if (layers) return;
    stage.classList.remove('ready');
    useLayers();
  });
  if (gl) {
    try {
      // Some browsers expose a software WebGL context even with the
      // performance flag. Avoid stalling the first few frames there.
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      const software =
        info &&
        /SwiftShader|llvmpipe|softpipe|software rasterizer|Microsoft Basic Render/i.test(
          gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
        );
      if (!software) ready = setup();
    } catch (error) {
      console.warn(error);
    }
  }
  if (!ready) useLayers();
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    refresh();
  }).observe(stage);
  new ResizeObserver(refresh).observe(stage);
  new MutationObserver(refresh).observe(root, { attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', refresh);
  reduced.addEventListener('change', () => {
    stage.querySelectorAll('.ripple').forEach((ring) => ring.remove());
    refresh();
  });
})();
