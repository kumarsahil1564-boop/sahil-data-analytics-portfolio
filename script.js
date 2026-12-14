import * as THREE from "three";

const stage = document.getElementById("robot-stage");
if (stage) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0.15, 7.2);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.appendChild(renderer.domElement);
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";

  scene.add(new THREE.HemisphereLight(0xc8d5ff, 0x191329, 2.1));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
  keyLight.position.set(4, 5, 6); scene.add(keyLight);
  const rimLight = new THREE.PointLight(0x8d7cff, 24, 12);
  rimLight.position.set(-3, 1, 2); scene.add(rimLight);
  const tealLight = new THREE.PointLight(0x57e5d6, 15, 10);
  tealLight.position.set(3, -2, 1); scene.add(tealLight);

  const robot = new THREE.Group(); scene.add(robot);
  const white = new THREE.MeshStandardMaterial({ color: 0xe9edf7, roughness: .32, metalness: .18 });
  const shell = new THREE.MeshStandardMaterial({ color: 0xaaa5ff, roughness: .28, metalness: .35 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x171a2b, roughness: .22, metalness: .5 });
  const glow = new THREE.MeshStandardMaterial({ color: 0x82f2e6, emissive: 0x37bdb5, emissiveIntensity: 2.4 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x24283c, roughness: .15, metalness: .45 });

  function roundedBox(w,h,d,r,material) {
    const group = new THREE.Group();
    const core = new THREE.Mesh(new THREE.BoxGeometry(w-r*2,h-r*2,d), material);
    group.add(core);
    for (const x of [-1,1]) for (const y of [-1,1]) {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(r,16,12), material);
      sphere.position.set(x*(w/2-r),y*(h/2-r),0); group.add(sphere);
    }
    const top = new THREE.Mesh(new THREE.CylinderGeometry(r,r,d,16),material);
    top.rotation.x=Math.PI/2; top.position.y=h/2-r; group.add(top);
    const bottom = top.clone(); bottom.position.y=-h/2+r; group.add(bottom);
    return group;
  }

  const head = new THREE.Group(); robot.add(head);
  const headShell = new THREE.Mesh(new THREE.SphereGeometry(1,40,32), white);
  headShell.scale.set(1.02,.78,.72); head.add(headShell); head.position.y=.72;
  const face = new THREE.Mesh(new THREE.SphereGeometry(1,40,24), glass);
  face.scale.set(.88,.48,.16); face.position.set(0,.01,.63); head.add(face);
  for (const x of [-.34,.34]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.075,20,16),glow);
    eye.position.set(x,.02,.77); head.add(eye);
  }
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.23,12),shell);
  antenna.position.set(0,.88,0); head.add(antenna);
  const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(.07,16,12),glow);
  antennaTip.position.set(0,1.02,0); head.add(antennaTip);

  const body = roundedBox(1.05,.92,.62,.18,white); body.position.y=-.48; robot.add(body);
  const chest = new THREE.Mesh(new THREE.BoxGeometry(.42,.12,.035),shell);
  chest.position.set(0,-.47,.34); robot.add(chest);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.17,.2,.18,24),dark);
  neck.position.y=-.02; robot.add(neck);

  for (const side of [-1,1]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(.19,20,16),shell);
    shoulder.position.set(side*.67,-.18,0); robot.add(shoulder);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.105,.48,6,12),white);
    arm.position.set(side*.76,-.52,.02); arm.rotation.z=side*-.18; robot.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.13,16,12),shell);
    hand.position.set(side*.81,-.84,.04); robot.add(hand);
  }
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.48,.55,.12,32),dark);
  base.position.y=-1.03; robot.add(base);
  const baseGlow = new THREE.Mesh(new THREE.TorusGeometry(.42,.025,8,48),glow);
  baseGlow.rotation.x=Math.PI/2; baseGlow.position.y=-.96; robot.add(baseGlow);

  const particles = new THREE.Group(); scene.add(particles);
  for(let i=0;i<36;i++){
    const dot=new THREE.Mesh(new THREE.SphereGeometry(.018+(i%3)*.008,8,8),i%2?glow:shell);
    const angle=i*2.399, radius=1.65+(i%5)*.13;
    dot.position.set(Math.cos(angle)*radius,Math.sin(angle)*radius*.75,(i%7-3)*.11);
    particles.add(dot);
  }

  function resize(){
    const w=stage.clientWidth||320, h=stage.clientHeight||340;
    renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
  }
  resize(); window.addEventListener("resize",resize);
  let pointerX=0, pointerY=0;
  stage.addEventListener("pointermove",(e)=>{
    const r=stage.getBoundingClientRect();
    pointerX=((e.clientX-r.left)/r.width-.5)*.35;
    pointerY=((e.clientY-r.top)/r.height-.5)*.2;
  });
  stage.addEventListener("pointerleave",()=>{pointerX=0;pointerY=0;});

  const clock=new THREE.Clock();
  function animate(){
    requestAnimationFrame(animate);
    const t=clock.getElapsedTime();
    head.rotation.y+=(pointerX-head.rotation.y)*.035;
    head.rotation.x+=(-pointerY-head.rotation.x)*.035;
    robot.position.y=Math.sin(t*1.35)*.09;
    robot.rotation.y=Math.sin(t*.45)*.12;
    particles.rotation.y=t*.09;
    baseGlow.rotation.z=t*.4;
    renderer.render(scene,camera);
  }
  animate();
}

document.getElementById("year").textContent = new Date().getFullYear();
const menuToggle=document.getElementById("menuToggle");
const nav=document.getElementById("nav");
menuToggle?.addEventListener("click",()=>{
  const open=nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded",String(open));
});
nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{
  nav.classList.remove("open"); menuToggle?.setAttribute("aria-expanded","false");
}));

const revealTargets=document.querySelectorAll(".about-card,.skill-card,.project-card,.timeline-item,.cert-note");
revealTargets.forEach(el=>el.classList.add("reveal"));
const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}});
},{threshold:.12});
revealTargets.forEach(el=>observer.observe(el));
