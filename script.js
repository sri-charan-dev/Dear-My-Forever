document.addEventListener("DOMContentLoaded", () => {
  // --- Audio Control ---
  const bgMusic = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");
  let isPlaying = false;

  musicToggle.addEventListener("click", () => {
    if (isPlaying) {
      bgMusic.pause();
      musicToggle.textContent = "🎵 Play Music";
    } else {
      bgMusic.play().catch((e) => console.log("Audio play failed:", e));
      musicToggle.textContent = "⏸ Pause Music";
    }
    isPlaying = !isPlaying;
  });

  // --- Scene Management ---
  const scenes = [
    "scene-opening",
    "scene-ghibli",
    "scene-gallery",
    "scene-proposal",
    "scene-finale",
    "scene-success",
  ];
  let currentScene = 0;

  function switchScene(index) {
    document
      .querySelectorAll(".scene")
      .forEach((el) => el.classList.remove("active"));
    const nextScene = document.getElementById(scenes[index]);

    if (!nextScene) {
      console.error("Scene not found:", scenes[index]);
      return;
    }

    nextScene.classList.add("active");
    currentScene = index;

    // Special handling per scene
    switch (scenes[index]) {
      case "scene-ghibli":
        document.getElementById("three-canvas").style.opacity = "1";
        document.getElementById("three-canvas").style.pointerEvents = "auto";
        initThreeJS();
        break;

      case "scene-gallery":
        playMoments();
        break;

      case "scene-proposal":
        gsap.from(".glass-letter", {
          scale: 0.8,
          opacity: 0,
          duration: 1.5,
          ease: "power2.out",
        });

        typeLoveLetter();
        break;

      case "scene-finale":
        triggerFinale();
        break;
    }

    // Hide 3D canvas if not in Ghibli scene
    if (scenes[index] !== "scene-ghibli") {
      document.getElementById("three-canvas").style.opacity = "0";
      document.getElementById("three-canvas").style.pointerEvents = "none";
    }
  }

  // --- Scene 1: Typewriter Opening ---
  const startBtn = document.getElementById("start-journey-btn");

  // Attempt to start audio on first interaction (if not already clicked via toggle)
  document.body.addEventListener(
    "click",
    () => {
      if (!isPlaying) {
        bgMusic
          .play()
          .then(() => {
            isPlaying = true;
            musicToggle.textContent = "⏸ Pause Music";
          })
          .catch((e) => console.log("Audio requires interaction:", e));
      }
    },
    { once: true },
  );

  startBtn.classList.remove("hidden");

  gsap.fromTo(
    startBtn,
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 1 },
  );

  startBtn.addEventListener("click", () => switchScene(1));

  const nextToApology = document.getElementById("next-to-apology");
  if (nextToApology) {
    nextToApology.addEventListener("click", () => switchScene(3));
  }

  const nextToFinale = document.getElementById("next-to-finale");
  if (nextToFinale) {
    nextToFinale.addEventListener("click", () => switchScene(4));
  }

  const finaleBtn = document.getElementById("btn-finale");
  if (finaleBtn) {
    finaleBtn.addEventListener("click", () => switchScene(5));
  }
  // --- Scene 2: Three.js 3D Heart ---
  let threeInitialized = false;

  function initThreeJS() {
    if (threeInitialized) return;
    threeInitialized = true;

    const canvas = document.getElementById("three-canvas");
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      1,
      1000,
    );
    camera.position.z = 50;

    // Procedural Heart Geometry
    const x = 0,
      y = 0;
    const heartShape = new THREE.Shape();
    heartShape.moveTo(x + 5, y + 5);
    heartShape.bezierCurveTo(x + 5, y + 5, x + 4, y, x, y);
    heartShape.bezierCurveTo(x - 6, y, x - 6, y + 7, x - 6, y + 7);
    heartShape.bezierCurveTo(x - 6, y + 11, x - 3, y + 15.4, x + 5, y + 19);
    heartShape.bezierCurveTo(x + 12, y + 15.4, x + 16, y + 11, x + 16, y + 7);
    heartShape.bezierCurveTo(x + 16, y + 7, x + 16, y, x + 10, y);
    heartShape.bezierCurveTo(x + 7, y, x + 5, y + 5, x + 5, y + 5);

    const extrudeSettings = {
      depth: 4,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 2,
      bevelSize: 2,
      bevelThickness: 2,
    };
    const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);

    // Center the geometry
    geometry.computeBoundingBox();
    const yOffset =
      -0.5 * (geometry.boundingBox.max.y - geometry.boundingBox.min.y);
    const xOffset =
      -0.5 * (geometry.boundingBox.max.x - geometry.boundingBox.min.x);
    geometry.translate(xOffset, yOffset, 0);

    // Rotate it so it's upright (Three.js coordinates)
    geometry.rotateX(Math.PI);

    // Glowing Glass Material
    const material = new THREE.MeshPhysicalMaterial({
      color: 0xff3366,
      metalness: 0.1,
      roughness: 0.2,
      transmission: 0.9, // glass-like
      thickness: 0.5,
      emissive: 0xff0044,
      emissiveIntensity: 0.2,
    });

    const heartMesh = new THREE.Mesh(geometry, material);
    // Scale down slightly
    heartMesh.scale.set(0.8, 0.8, 0.8);
    scene.add(heartMesh);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xff99cc, 2, 100);
    pointLight.position.set(10, 10, 20);
    scene.add(pointLight);

    // Animation Loop
    function animate() {
      requestAnimationFrame(animate);
      heartMesh.rotation.y += 0.01;

      // Float effect
      heartMesh.position.y = Math.sin(Date.now() * 0.002) * 2;

      renderer.render(scene, camera);
    }
    animate();

    // Raycasting for click interaction
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    window.addEventListener("click", (event) => {
      if (currentScene !== 1) return; // Only in Ghibli scene

      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObject(heartMesh);

      if (intersects.length > 0) {
        // Heart tapped! Transition to next scene
        gsap.to(heartMesh.scale, {
          x: 1.5,
          y: 1.5,
          z: 1.5,
          duration: 0.5,
          yoyo: true,
          repeat: 1,
        });
        setTimeout(() => {
          switchScene(2); // Go to Gallery
        }, 1000);
      }
    });

    // Handle Resize
    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  // ---------- SCENE 5: FINALE ----------
  function triggerFinale() {
    gsap.fromTo(
      ".forever-couple",
      {
        opacity: 0,
        scale: 0.92,
      },
      {
        opacity: 1,
        scale: 1,
        duration: 1.2,
        ease: "power3.out",
      },
    );

    gsap.fromTo(
      ".final-question",
      {
        opacity: 0,
        y: 25,
      },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        delay: 0.4,
        ease: "power3.out",
      },
    );

    gsap.fromTo(
      ".final-buttons",
      {
        opacity: 0,
        y: 20,
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        delay: 0.8,
      },
    );
  }
  // ---------- Forever / Never Button Logic ----------

  const btnForever = document.getElementById("btn-forever");
  const btnNever = document.getElementById("btn-never");

  let swapped = false;

  btnNever.addEventListener("mouseenter", () => {
    if (!swapped) {
      btnNever.style.transform = "translateX(170px)";

      btnForever.style.transform = "translateX(-170px)";
    } else {
      btnNever.style.transform = "translateX(-170px)";

      btnForever.style.transform = "translateX(170px)";
    }

    swapped = !swapped;
  });

  btnForever.addEventListener("click", () => {
    switchScene(5);
    setTimeout(() => {
      celebrateLove();
    }, 300);
  });
  function playMoments() {
    const moments = document.querySelectorAll(".moment");
    const btn = document.getElementById("next-to-apology");

    let current = 0;

    btn.classList.add("hidden");

    moments.forEach((moment) => {
      moment.style.display = "none";
    });

    const messages = [
      'It all started with\na simple "Hello"...💌',

      "I Never Planned\nto Fall For You.\nIt Just Happened💜",

      "Somewhere between\nOur laughs\nmy heart choose you",
    ];

    function showMoment() {
      if (current >= moments.length) {
        btn.classList.remove("hidden");

        gsap.from(btn, {
          opacity: 0,
          y: 20,
          duration: 0.8,
        });
        return;
      }
      const moment = moments[current];
      const bubbleText = moment.querySelector("p");
      moment.style.display = "flex";

      gsap.fromTo(
        moment,
        {
          opacity: 0,
          scale: 0.8,
        },
        {
          opacity: 1,
          scale: 1,
          duration: 0.8,
        },
      );

      bubbleText.textContent = "";
      gsap.to(bubbleText, {
        delay: 0.8,
        duration: 2.5,
        text: messages[current],
        ease: "none",
      });
      setTimeout(() => {
        gsap.to(moment, {
          opacity: 0,
          duration: 0.8,
          onComplete: () => {
            moment.style.display = "none";
            current++;
            showMoment();
          },
        });
      }, 4700);
    }

    showMoment();
  }

  function typeLoveLetter() {
    const letter = `

Hey, My Love... ❤️

I just wanted to write a few words for you.

You have a way of making even the simplest moments feel special. Your smile, your words, your little jokes, and even the random conversations we have somehow make my days a little better.

I may not always know how to put my feelings into words, but I hope you know how much you mean to me.

Thank you for being you, for bringing so much happiness into my life, and for making ordinary moments feel a little more beautiful.

I don't know what tomorrow brings, but I would love to keep making memories with you, one moment at a time.

With all my heart... ❤️

Always yours. 💜

`;

    gsap.to("#love-letter", {
      duration: 19,
      text: letter,
      ease: "none",
    });
  }
  function startLoveRain() {
    const container = document.getElementById("love-rain");

    if (!container) {
      console.error("Love rain container not found!");
      return;
    }

    const emojis = ["❤️", "💖", "💕", "💗", "💜", "🌸", "✨"];

    // Clear old particles
    container.innerHTML = "";

    // Create hearts continuously
    const rain = setInterval(() => {
      const heart = document.createElement("span");

      heart.className = "love-particle";

      heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];

      heart.style.left = Math.random() * 100 + "vw";

      heart.style.fontSize = 20 + Math.random() * 35 + "px";

      heart.style.animationDuration = 3 + Math.random() * 3 + "s";

      container.appendChild(heart);

      // Remove after animation
      setTimeout(() => {
        heart.remove();
      }, 6000);
    }, 120);

    // Stop generating after 10 seconds
    setTimeout(() => {
      clearInterval(rain);
    }, 10000);
  }
  // ---------- LOVE CELEBRATION ----------

  function celebrateLove() {
    // Couple romantic zoom
    gsap.to(".forever-couple", {
      scale: 1.08,
      duration: 0.8,
      ease: "power2.out",
      yoyo: true,
      repeat: 1,
    });

    // Start falling love rain
    startLoveRain();

    // Fireworks duration
    const duration = 6000;
    const end = Date.now() + duration;

    const colors = [
      "#ff3366",
      "#ff99cc",
      "#ff4d88",
      "#ffffff",
      "#ff66b2",
      "#ffccdd",
    ];

    function fire() {
      if (Date.now() > end) {
        return;
      }

      // Left fireworks
      confetti({
        particleCount: 80,
        angle: 60,
        spread: 70,
        origin: {
          x: 0,
          y: 0.65,
        },
        colors: colors,
        scalar: 1.2,
      });

      // Right fireworks
      confetti({
        particleCount: 80,
        angle: 120,
        spread: 70,
        origin: {
          x: 1,
          y: 0.65,
        },
        colors: colors,
        scalar: 1.2,
      });

      setTimeout(fire, 500);
    }

    fire();

    // Big center celebration burst
    setTimeout(() => {
      confetti({
        particleCount: 150,
        spread: 120,
        startVelocity: 45,
        origin: {
          x: 0.5,
          y: 0.5,
        },
        colors: colors,
        scalar: 1.4,
      });
    }, 800);
  }
  // ---------- FINAL SCENE TRANSITION ----------

  function startFinaleTransition() {
    const transition = document.createElement("div");

    transition.className = "final-transition";

    document.body.appendChild(transition);

    // Fade into darkness
    gsap.to(transition, {
      opacity: 1,
      duration: 0.7,
      ease: "power2.in",
      onComplete: () => {
        // IMPORTANT:
        // Your current scene order is:
        // 0 opening
        // 1 ghibli
        // 2 gallery
        // 3 proposal
        // 4 finale
        // 5 success

        switchScene(5);

        // Show success content
        gsap.fromTo(
          "#scene-success .success-content",
          {
            opacity: 0,
            scale: 0.75,
            y: 30,
          },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 1.2,
            ease: "back.out(1.7)",
          },
        );

        // Fade darkness away
        gsap.to(transition, {
          opacity: 0,
          duration: 1,
          delay: 0.3,
          onComplete: () => {
            transition.remove();
          },
        });
      },
    });
  }
});
