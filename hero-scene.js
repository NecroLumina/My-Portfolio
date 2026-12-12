const hero = document.querySelector('#home');
const stage = document.querySelector('[data-hero-scene]');
const canvas = stage?.querySelector('.hero-canvas');

if (hero && stage && canvas) {
  const isMobile = window.matchMedia('(max-width: 720px)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const coreCount = navigator.hardwareConcurrency || 0;
  const lowPower = Boolean(connection?.saveData || (coreCount > 0 && coreCount <= 4));

  if (!(isMobile && lowPower)) {
    let renderer;
    let resizeObserver;

    try {
      const animateWithGsap = !isMobile && !reducedMotion;
      const imports = [import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js')];
      if (animateWithGsap) {
        imports.push(
          import('https://cdn.jsdelivr.net/npm/gsap@3.12.5/index.js'),
          import('https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger.js'),
        );
      }
      const [THREE, gsapModule, scrollTriggerModule] = await Promise.all(imports);
      const gsap = gsapModule?.gsap || gsapModule?.default?.gsap || gsapModule?.default;
      const ScrollTrigger = scrollTriggerModule?.ScrollTrigger || scrollTriggerModule?.default;

      if (animateWithGsap) {
        if (!gsap || !ScrollTrigger) throw new Error('GSAP or ScrollTrigger did not load.');
        gsap.registerPlugin(ScrollTrigger);
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
      camera.position.set(0, 0, 6.1);

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;

      scene.add(new THREE.HemisphereLight(0xc9d9ed, 0x090c12, 1.15));

      const keyLight = new THREE.DirectionalLight(0xc3d4e8, 2.1);
      keyLight.position.set(-3.5, 4, 4.5);
      scene.add(keyLight);

      const blueLight = new THREE.PointLight(0x398cff, 12, 8, 2);
      blueLight.position.set(2.4, 1.1, 2.8);
      scene.add(blueLight);

      const fillLight = new THREE.PointLight(0x4b8fff, 2.5, 7, 2);
      fillLight.position.set(-2.2, -0.8, 2.5);
      scene.add(fillLight);

      const sceneGroup = new THREE.Group();
      scene.add(sceneGroup);

      const sphereGroup = new THREE.Group();
      sceneGroup.add(sphereGroup);

      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.92, isMobile ? 32 : 56, isMobile ? 24 : 40),
        new THREE.MeshPhysicalMaterial({
          color: 0x10141b,
          metalness: 0.78,
          roughness: 0.3,
          clearcoat: 0.5,
          clearcoatRoughness: 0.22,
        }),
      );
      sphereGroup.add(sphere);

      const orbit = new THREE.Group();
      orbit.rotation.set(1.15, 0, -0.38);
      sphereGroup.add(orbit);

      const ringGeometry = new THREE.TorusGeometry(1.36, 0.012, 8, isMobile ? 72 : 128);
      orbit.add(new THREE.Mesh(
        ringGeometry,
        new THREE.MeshStandardMaterial({
          color: 0x66aeff,
          emissive: 0x287eff,
          emissiveIntensity: 1.6,
          metalness: 0.45,
          roughness: 0.28,
        }),
      ));
      orbit.add(new THREE.Mesh(
        new THREE.TorusGeometry(1.36, 0.042, 6, isMobile ? 72 : 128),
        new THREE.MeshBasicMaterial({
          color: 0x328aff,
          transparent: true,
          opacity: 0.11,
          depthWrite: false,
        }),
      ));

      const dustCount = isMobile ? 12 : 28;
      const dustPositions = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i += 1) {
        dustPositions[i * 3] = (Math.random() - 0.5) * 5.2;
        dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 3.8;
        dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
      }
      const dustGeometry = new THREE.BufferGeometry();
      dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
      const dust = new THREE.Points(
        dustGeometry,
        new THREE.PointsMaterial({
          color: 0xc3dcf7,
          size: isMobile ? 0.018 : 0.022,
          transparent: true,
          opacity: 0.36,
          depthWrite: false,
          sizeAttenuation: true,
        }),
      );
      scene.add(dust);

      const resize = () => {
        const { width, height } = stage.getBoundingClientRect();
        if (!width || !height) return;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5));
        renderer.setSize(width, height, false);
        renderer.render(scene, camera);
      };

      resize();
      if ('ResizeObserver' in window) {
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(stage);
      } else {
        window.addEventListener('resize', resize, { passive: true });
      }

      let pointerX = 0;
      let pointerY = 0;
      if (animateWithGsap) {
        hero.addEventListener('pointermove', (event) => {
          if (event.pointerType === 'touch') return;
          const bounds = hero.getBoundingClientRect();
          pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
          pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
        }, { passive: true });
        hero.addEventListener('pointerleave', () => {
          pointerX = 0;
          pointerY = 0;
        }, { passive: true });
      }

      if (!isMobile && !reducedMotion) {
        const scrollRange = { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 };
        gsap.to(sceneGroup.position, {
          x: 0.1,
          y: -0.2,
          ease: 'none',
          scrollTrigger: scrollRange,
        });
        gsap.to(sceneGroup.scale, {
          x: 0.86,
          y: 0.86,
          z: 0.86,
          ease: 'none',
          scrollTrigger: { ...scrollRange },
        });
        gsap.to(orbit.rotation, {
          z: orbit.rotation.z + Math.PI * 2,
          duration: 58,
          repeat: -1,
          ease: 'none',
        });
        gsap.to(fillLight, {
          intensity: 2.9,
          duration: 9,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      stage.classList.add('is-ready');

      if (!reducedMotion) {
        let frameId = 0;
        let lastFrame = 0;
        let inView = true;
        const frameInterval = isMobile ? 1000 / 30 : 1000 / 50;

        const animate = (time) => {
          frameId = 0;
          if (!inView || document.hidden) return;

          if (time - lastFrame >= frameInterval) {
            const delta = lastFrame ? Math.min((time - lastFrame) / 1000, 0.05) : 0;
            sphere.rotation.y += delta * 0.08;
            sphere.rotation.x += delta * 0.018;
            if (isMobile) orbit.rotation.z += delta * 0.012;
            sphereGroup.rotation.x += (pointerY * -0.1 - sphereGroup.rotation.x) * 0.035;
            sphereGroup.rotation.y += (pointerX * 0.12 - sphereGroup.rotation.y) * 0.035;
            dust.rotation.y += delta * 0.006;
            renderer.render(scene, camera);
            lastFrame = time;
          }

          frameId = window.requestAnimationFrame(animate);
        };

        const startAnimation = () => {
          if (!frameId && inView && !document.hidden) {
            frameId = window.requestAnimationFrame(animate);
          }
        };

        const stopAnimation = () => {
          if (frameId) window.cancelAnimationFrame(frameId);
          frameId = 0;
        };

        const visibilityObserver = new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          if (inView) startAnimation();
          else stopAnimation();
        });
        visibilityObserver.observe(hero);

        document.addEventListener('visibilitychange', () => {
          if (document.hidden) stopAnimation();
          else startAnimation();
        });
        startAnimation();
      }
    } catch (error) {
      resizeObserver?.disconnect();
      renderer?.dispose();
      console.warn('3D hero unavailable; keeping the CSS sphere fallback.', error);
    }
  }
}
