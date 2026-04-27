document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Loader & Initialization ---
    setTimeout(() => {
        const loader = document.getElementById('loader');
        const appContainer = document.querySelector('.app-container');
        
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.style.display = 'none';
            appContainer.style.display = 'flex';
            initTypingAnimation();
            initCounters();
            initChart();
            initGSAP();
        }, 800);
    }, 1500); // Slightly faster loading for cleaner feel

    // --- GSAP Entrance Animations ---
    function initGSAP() {
        // Only run if GSAP is loaded
        if (typeof gsap !== 'undefined') {
            gsap.from(".sidebar", { x: -50, opacity: 0, duration: 1, ease: "power3.out" });
            gsap.from(".top-nav", { y: -30, opacity: 0, duration: 1, ease: "power3.out", delay: 0.2 });
            gsap.fromTo(".card", 
                { y: 50, opacity: 0 },
                { 
                    y: 0, 
                    opacity: 1, 
                    duration: 0.8, 
                    stagger: 0.1, 
                    ease: "back.out(1.2)",
                    delay: 0.3,
                    clearProps: "all" // Cleans up inline styles after animation to prevent bugs
                }
            );
        }
    }

    // --- 2. Cursor Glow Effect ---
    const cursorGlow = document.querySelector('.cursor-glow');
    
    let mouseX = 0;
    let mouseY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Immediate follow for glow
        if (cursorGlow) {
            cursorGlow.style.left = mouseX + 'px';
            cursorGlow.style.top = mouseY + 'px';
        }
    });

    // We can keep a click effect for the glow if desired
    document.addEventListener('mousedown', () => {
        if (cursorGlow) cursorGlow.classList.add('active');
    });
    document.addEventListener('mouseup', () => {
        if (cursorGlow) cursorGlow.classList.remove('active');
    });

    // --- 3. Magnetic Hover Buttons ---
    const magneticBtns = document.querySelectorAll('.magnetic-btn');
    
    magneticBtns.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            // Limit the movement
            btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
            
            // Add cursor effect
            document.body.classList.add('magnetic-hover');
        });

        btn.addEventListener('mouseleave', () => {
            btn.style.transform = `translate(0px, 0px)`;
            document.body.classList.remove('magnetic-hover');
        });
    });

    // Default hover states for regular links/buttons
    const hoverables = document.querySelectorAll('a, button, input, .task-item, .health-item, .cal-dates span, .glass-select, .checkbox-container');
    hoverables.forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('magnetic-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('magnetic-hover'));
    });

    // --- 4. Theme Toggle ---
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    // Check current theme based on body class on load
    const icon = themeToggle.querySelector('i');
    if (body.classList.contains('light-theme')) {
        icon.classList.replace('ph-sun', 'ph-moon');
    }

    themeToggle.addEventListener('click', () => {
        body.classList.toggle('light-theme');
        body.classList.toggle('dark-theme');
        
        if (body.classList.contains('light-theme')) {
            icon.classList.replace('ph-sun', 'ph-moon');
        } else {
            icon.classList.replace('ph-moon', 'ph-sun');
        }
        
        // Re-init chart for color updates
        if(window.productivityChartInstance) {
            window.productivityChartInstance.destroy();
            initChart();
        }
        
        // Update Three.js particle and sphere colors
        if(window.particlesMaterial) {
            const isDark = body.classList.contains('dark-theme');
            window.particlesMaterial.color.setHex(isDark ? 0x60a5fa : 0x3b82f6);
            
            if(window.floatingSpheres) {
                window.floatingSpheres.forEach(s => {
                    s.material.color.setHex(isDark ? 0xa78bfa : 0x8b5cf6); // Purple accent
                });
            }
        }
    });

    // --- 5. Real-Time Clock ---
    const timeDisplay = document.getElementById('clock-time');
    const dateDisplay = document.getElementById('clock-date');
    const timeOfDayDisplay = document.getElementById('time-of-day');

    function updateClock() {
        const now = new Date();
        let hours = now.getHours();
        let minutes = now.getMinutes();
        
        if (hours < 12) timeOfDayDisplay.innerText = "Morning";
        else if (hours < 18) timeOfDayDisplay.innerText = "Afternoon";
        else timeOfDayDisplay.innerText = "Evening";

        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; 
        minutes = minutes < 10 ? '0' + minutes : minutes;
        
        timeDisplay.innerText = `${hours}:${minutes} ${ampm}`;

        const options = { month: 'short', day: 'numeric', year: 'numeric' };
        dateDisplay.innerText = now.toLocaleDateString('en-US', options);
    }
    
    setInterval(updateClock, 1000);
    updateClock();

    // --- 6. AI Typing Animation ---
    const aiTextElement = document.getElementById('ai-greeting-text');
    const texts = [
        "Your schedule looks perfectly balanced today.",
        "I've organized your top priorities.",
        "A quick reminder to stay hydrated!",
        "All workspace systems are optimized."
    ];
    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function initTypingAnimation() {
        type();
    }

    function type() {
        const currentText = texts[textIndex];
        
        if (isDeleting) {
            aiTextElement.innerText = currentText.substring(0, charIndex - 1);
            charIndex--;
        } else {
            aiTextElement.innerText = currentText.substring(0, charIndex + 1);
            charIndex++;
        }

        let typeSpeed = 40;
        if (isDeleting) typeSpeed /= 2;

        if (!isDeleting && charIndex === currentText.length) {
            typeSpeed = 2500; // Pause at end
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            textIndex = (textIndex + 1) % texts.length;
            typeSpeed = 500; // Pause before typing next
        }

        setTimeout(type, typeSpeed);
    }

    // --- 7. Animated Counters ---
    function initCounters() {
        const counters = document.querySelectorAll('.counter');
        const speed = 150; 

        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;
                const inc = target / speed;

                if (count < target) {
                    if (target % 1 !== 0) {
                        counter.innerText = (count + inc).toFixed(1);
                    } else {
                        counter.innerText = Math.ceil(count + inc);
                    }
                    setTimeout(updateCount, 15);
                } else {
                    counter.innerText = target;
                }
            };
            updateCount();
        });
    }

    // --- 8. Chart.js Productivity Chart ---
    function initChart() {
        const ctx = document.getElementById('productivityChart').getContext('2d');
        const isDark = document.body.classList.contains('dark-theme');
        
        // Colors based on theme
        const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
        const textColor = isDark ? '#94a3b8' : '#64748b';
        const primaryColor = isDark ? '#60a5fa' : '#3b82f6';
        
        let gradient = ctx.createLinearGradient(0, 0, 0, 200);
        gradient.addColorStop(0, isDark ? 'rgba(96, 165, 250, 0.4)' : 'rgba(59, 130, 246, 0.3)'); 
        gradient.addColorStop(1, 'rgba(59, 130, 246, 0.0)');

        window.productivityChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Focus Flow',
                    data: [4, 6, 5, 8, 7, 3, 5],
                    borderColor: primaryColor,
                    backgroundColor: gradient,
                    borderWidth: 3,
                    pointBackgroundColor: '#ffffff',
                    pointBorderColor: primaryColor,
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    fill: true,
                    tension: 0.4 // smooth curve
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: textColor, font: { family: "'Outfit', sans-serif" } }
                    },
                    y: {
                        grid: { color: gridColor, borderDash: [5, 5] },
                        ticks: { color: textColor, stepSize: 2, font: { family: "'Outfit', sans-serif" } }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index',
                },
            }
        });
    }

    // --- 9. Three.js Particle Sphere Background ---
    const canvas = document.getElementById('particle-canvas');
    
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 400;

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // --- Add Lighting for 3D objects ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0xffffff, 1);
    pointLight.position.set(200, 200, 200);
    scene.add(pointLight);

    const pointLight2 = new THREE.PointLight(0x00f0ff, 0.5);
    pointLight2.position.set(-200, -200, 200);
    scene.add(pointLight2);

    // --- Floating Solid 3D Spheres ---
    window.floatingSpheres = [];
    const sphereGeo = new THREE.SphereGeometry(150, 64, 64);
    
    // Fixed positions for better visual balance
    const positions = [
        { x: -500, y: 300, z: -100 },
        { x: 600, y: -250, z: -200 },
        { x: 150, y: -400, z: -50 },
        { x: -450, y: -350, z: -150 }
    ];
    
    for(let i=0; i<positions.length; i++) {
        const isDark = document.body.classList.contains('dark-theme');
        const color = isDark ? 0xa78bfa : 0x8b5cf6;
        
        const sphereMat = new THREE.MeshPhysicalMaterial({
            color: color,
            metalness: 0.1,
            roughness: 0.2,
            transmission: 0.9, // glass-like look
            thickness: 1.5,
            transparent: true,
            opacity: 0.65
        });
        
        const mesh = new THREE.Mesh(sphereGeo, sphereMat);
        
        mesh.position.set(positions[i].x, positions[i].y, positions[i].z);
        
        const scale = Math.random() * 1.5 + 0.8;
        mesh.scale.set(scale, scale, scale);
        
        mesh.userData = {
            rotX: (Math.random() - 0.5) * 0.005,
            rotY: (Math.random() - 0.5) * 0.005
        };
        
        scene.add(mesh);
        window.floatingSpheres.push(mesh);
    }

    // --- Particle Sphere ---
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 2500;
    const posArray = new Float32Array(particlesCount * 3);
    
    for(let i = 0; i < particlesCount * 3; i+=3) {
        // Spherical distribution
        const r = 250;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        
        posArray[i] = r * Math.sin(phi) * Math.cos(theta); // x
        posArray[i+1] = r * Math.sin(phi) * Math.sin(theta); // y
        posArray[i+2] = r * Math.cos(phi); // z
    }
    
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    
    const isDark = document.body.classList.contains('dark-theme');
    window.particlesMaterial = new THREE.PointsMaterial({
        size: 3,
        color: isDark ? 0x60a5fa : 0x3b82f6,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending
    });
    
    const particleMesh = new THREE.Points(particlesGeometry, window.particlesMaterial);
    scene.add(particleMesh);

    let targetX = 0;
    let targetY = 0;
    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        targetX = (event.clientX - windowHalfX) * 0.001;
        targetY = (event.clientY - windowHalfY) * 0.001;
    });

    function animateParticles() {
        requestAnimationFrame(animateParticles);
        
        // Auto rotation for dot sphere
        particleMesh.rotation.y += 0.001;
        
        // Easing to mouse target for dot sphere
        particleMesh.rotation.y += (targetX - particleMesh.rotation.y) * 0.05;
        particleMesh.rotation.x += (targetY - particleMesh.rotation.x) * 0.05;
        
        // Animate floating solid spheres (rotation only now, no movement)
        if(window.floatingSpheres) {
            window.floatingSpheres.forEach(sphere => {
                sphere.rotation.x += sphere.userData.rotX;
                sphere.rotation.y += sphere.userData.rotY;
            });
        }
        
        renderer.render(scene, camera);
    }
    animateParticles();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // --- 10. AI Chat Interaction ---
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.querySelector('.send-btn');
    const chatMessages = document.getElementById('chat-messages');

    function addMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', sender);
        
        const avatarDiv = document.createElement('div');
        avatarDiv.classList.add('avatar');
        avatarDiv.innerHTML = sender === 'ai' ? '<i class="ph ph-hexagon-fill"></i>' : '<i class="ph ph-user"></i>';
        
        const bubbleDiv = document.createElement('div');
        bubbleDiv.classList.add('bubble');
        bubbleDiv.innerText = text;

        msgDiv.appendChild(avatarDiv);
        msgDiv.appendChild(bubbleDiv);
        chatMessages.appendChild(msgDiv);
        
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    sendBtn.addEventListener('click', () => {
        const text = chatInput.value.trim();
        if (text) {
            addMessage(text, 'user');
            chatInput.value = '';
            
            setTimeout(() => {
                addMessage("I've logged that request. Is there anything else you need assistance with?", 'ai');
            }, 800);
        }
    });

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendBtn.click();
    });

    const micBtn = document.getElementById('mic-btn');
    micBtn.addEventListener('click', () => {
        micBtn.classList.toggle('recording');
        if(micBtn.classList.contains('recording')) {
            chatInput.placeholder = "Listening...";
        } else {
            chatInput.placeholder = "Type a command...";
            chatInput.value = "Optimize my schedule";
        }
    });

    // --- 11. SPA Navigation Logic ---
    const navLinks = document.querySelectorAll('.nav-links li a');
    const viewSections = document.querySelectorAll('.view-section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Get target view
            const targetId = link.getAttribute('data-target') + '-view';
            const targetView = document.getElementById(targetId);
            
            if (!targetView) return;

            // Update active state on sidebar
            document.querySelectorAll('.nav-links li').forEach(li => li.classList.remove('active'));
            link.parentElement.classList.add('active');

            // Find current active view
            const currentView = document.querySelector('.view-section.active');
            
            if (currentView !== targetView) {
                if (typeof gsap !== 'undefined') {
                    // GSAP transition
                    gsap.to(currentView, {
                        opacity: 0,
                        y: 20,
                        duration: 0.3,
                        onComplete: () => {
                            currentView.classList.remove('active');
                            currentView.style.opacity = ""; // Clear inline styles
                            currentView.style.transform = "";
                            
                            targetView.classList.add('active');
                            
                            gsap.fromTo(targetView, 
                                { opacity: 0, y: 20 },
                                { opacity: 1, y: 0, duration: 0.4, clearProps: "all" }
                            );
                        }
                    });
                } else {
                    // Fallback without GSAP
                    currentView.classList.remove('active');
                    targetView.classList.add('active');
                }
            }
        });
    });

});
