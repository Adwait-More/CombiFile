import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

let scene, camera, renderer, particles = [];
let mouseX = 0, mouseY = 0;
let targetMouseX = 0, targetMouseY = 0;

export function init(container) {
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0a1a, 0.002);

  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 50;

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x0a0a1a, 1);
  container.appendChild(renderer.domElement);

  createParticleSystem();
  createFloatingGeometry();

  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('resize', onWindowResize);

  animate();
}

function createParticleSystem() {
  const particleCount = 800;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  const colorPalette = [
    new THREE.Color(0x4a148c),
    new THREE.Color(0x6a1b9a),
    new THREE.Color(0x1a237e),
    new THREE.Color(0x0d47a1),
    new THREE.Color(0x4a148c)
  ];

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 200;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 200;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 100;

    const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.8,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
  });

  const particleSystem = new THREE.Points(geometry, material);
  scene.add(particleSystem);
  particles.push({ mesh: particleSystem, speed: 0.3 });
}

function createFloatingGeometry() {
  const geometries = [
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.SphereGeometry(1.2, 16, 16),
    new THREE.OctahedronGeometry(1.5),
    new THREE.TetrahedronGeometry(1.8)
  ];

  const materials = [
    new THREE.MeshPhongMaterial({ 
      color: 0x4a148c, 
      transparent: true, 
      opacity: 0.6,
      emissive: 0x2a0a4c,
      wireframe: true
    }),
    new THREE.MeshPhongMaterial({ 
      color: 0x1a237e, 
      transparent: true, 
      opacity: 0.5,
      emissive: 0x0a1a3e,
      wireframe: true
    }),
    new THREE.MeshPhongMaterial({ 
      color: 0x6a1b9a, 
      transparent: true, 
      opacity: 0.7,
      emissive: 0x3a0a5a,
      wireframe: true
    }),
    new THREE.MeshPhongMaterial({ 
      color: 0x0d47a1, 
      transparent: true, 
      opacity: 0.6,
      emissive: 0x0a2751,
      wireframe: true
    })
  ];

  for (let i = 0; i < 15; i++) {
    const geometry = geometries[Math.floor(Math.random() * geometries.length)];
    const material = materials[Math.floor(Math.random() * materials.length)];
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.x = (Math.random() - 0.5) * 100;
    mesh.position.y = (Math.random() - 0.5) * 100;
    mesh.position.z = (Math.random() - 0.5) * 60;

    mesh.rotation.x = Math.random() * Math.PI;
    mesh.rotation.y = Math.random() * Math.PI;

    scene.add(mesh);
    particles.push({
      mesh: mesh,
      speed: 0.2 + Math.random() * 0.3,
      rotationSpeed: {
        x: (Math.random() - 0.5) * 0.02,
        y: (Math.random() - 0.5) * 0.02,
        z: (Math.random() - 0.5) * 0.02
      }
    });
  }

  const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
  scene.add(ambientLight);

  const pointLight1 = new THREE.PointLight(0x4a148c, 1, 100);
  pointLight1.position.set(20, 20, 20);
  scene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(0x1a237e, 1, 100);
  pointLight2.position.set(-20, -20, 20);
  scene.add(pointLight2);
}

function onMouseMove(event) {
  targetMouseX = (event.clientX / window.innerWidth) * 2 - 1;
  targetMouseY = -(event.clientY / window.innerHeight) * 2 + 1;
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  requestAnimationFrame(animate);

  mouseX += (targetMouseX - mouseX) * 0.05;
  mouseY += (targetMouseY - mouseY) * 0.05;

  camera.position.x += (mouseX * 10 - camera.position.x) * 0.05;
  camera.position.y += (mouseY * 10 - camera.position.y) * 0.05;
  camera.lookAt(scene.position);

  particles.forEach((particle) => {
    if (particle.mesh.type === 'Points') {
      particle.mesh.rotation.y += 0.001 * particle.speed;
      const positions = particle.mesh.geometry.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += Math.sin(Date.now() * 0.001 + i) * 0.01;
      }
      particle.mesh.geometry.attributes.position.needsUpdate = true;
    } else {
      particle.mesh.rotation.x += particle.rotationSpeed.x;
      particle.mesh.rotation.y += particle.rotationSpeed.y;
      particle.mesh.rotation.z += particle.rotationSpeed.z;
      
      particle.mesh.position.y += Math.sin(Date.now() * 0.001 * particle.speed + particle.mesh.position.x) * 0.02;
      
      particle.mesh.position.x += mouseX * 0.5 * particle.speed;
      particle.mesh.position.y += mouseY * 0.5 * particle.speed;
    }
  });

  renderer.render(scene, camera);
}
