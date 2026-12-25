(function () {
    // Detect if we are in a subfolder by checking the script's src attribute
    const scripts = document.getElementsByTagName('script');
    let prefix = '';
    for (let i = 0; i < scripts.length; i++) {
        const src = scripts[i].getAttribute('src');
        if (src && src.includes('sidebar.js')) {
            if (src.startsWith('../../')) {
                prefix = '../../';
            } else if (src.startsWith('../')) {
                prefix = '../';
            }
            break;
        }
    }

    // Auto-inject the required CSS for the sidebar if missing
    const cssId = 'pmg-sidebar-css';
    if (!document.getElementById(cssId)) {
        const link = document.createElement('link');
        link.id = cssId;
        link.rel = 'stylesheet';
        // Add cache buster to force mobile devices to download updated CSS
        link.href = prefix + 'portal-style.css?v=' + Date.now();
        document.head.appendChild(link);
    }

    const games = [
        { name: "🔵 8 Ball Pool Online", path: "Pool/index.html", icon: "assets/pool200.png", tip: "Sports" },
        { name: "🧱 Stack 3D Tower", path: "Stack3D/index.html", icon: "img/stack200.png", tip: "Physics" },
        { name: "🐍 Classic Neon Snake", path: "NeonSnake/index.html", icon: "assets/snake200.png", tip: "Arcade" },
        { name: "👾 Galaxy Space Shooter", path: "GalaxyAssault/index.html", icon: "assets/game-icons/GalaxyAssault.png", tip: "Action" },
        { name: "🍉 Fruit Splash Match 3", path: "FruitSplash/index.html", icon: "assets/fruits200.png", tip: "Puzzle" },
        { name: "🔢 Merge Numbers 2048", path: "MergeNumbers/game.html", icon: "img/mergenumber200.png", tip: "Puzzle" },
        { name: "🧩 NumMatch Logic", path: "NumMatch/index.html", icon: "assets/game-icons/NumMatch.png", tip: "Logic" },
        { name: "🧩 Block Puzzle Dash", path: "BlockPuzzle/game.html", icon: "img/blockpuzzle200.png", tip: "Puzzle" },
        { name: "⚽ Football 3D Kick", path: "Football3D/index.html", icon: "img/football200.png", tip: "Sports" },
        { name: "🏐 Volleyball Arena 3D", path: "VolleyballArena/index.html", icon: "assets/volley200.png", tip: "Sports" },
        { name: "🧬 Helix Bounce Drop", path: "HelixBounce/index.html", icon: "img/helix200.png", tip: "Arcade" },
        { name: "🎈 Math Balloon Pop", path: "NumberBalloonShooter/index.html", icon: "assets/numberballoon200.png", tip: "Action" },
        { name: "🧱 Brick Breaker Retro", path: "BrickBreaker/game.html", icon: "img/brickbreaker200.png", tip: "Classic" },
        { name: "🎾 Tennis Master 3D", path: "Tennis/game.html", icon: "assets/Tennis200.png", tip: "Sports" },
        { name: "🎳 Bowling Strike 3D", path: "Bowling/game.html", icon: "assets/Bowling200.png", tip: "Sports" },
        { name: "🧪 Water Sort Puzzle", path: "WaterSort3D/index.html", icon: "assets/watersort3d.png", tip: "Puzzle" },
        { name: "🍾 Bottle Shoot Sniper", path: "BottleShoot3D/index.html", icon: "img/bottle200.png", tip: "Sports" },
        { name: "⚽ Head Football 1v1", path: "HeadFootball/index.html", icon: "assets/game-icons/HeadFootball.png", tip: "Sports" },
        { name: "⛳ Mini Golf Pocket", path: "PocketGolf/index.html", icon: "assets/pocket_golf_icon.png", tip: "Sports" },
        { name: "🏏 Cricket T20 Master", path: "CricketMaster/index.html", icon: "assets/game-icons/CricketMaster.png", tip: "Sports" },
        { name: "🏑 Neon Air Hockey 3D", path: "AirHockey3D/index.html", icon: "img/airhockey200.png", tip: "Sports" },
        { name: "🔢 Classic Sudoku Daily", path: "Sudoku/index.html", icon: "img/sudoku200.png", tip: "Logic" },
        { name: "🏀 Basketball 3D Hoops", path: "Basketball3D/index.html", icon: "assets/basketball3d.png", tip: "Sports" },
        { name: "🎲 Ludo Classic Board", path: "Ludo/index.html", icon: "img/ludo200.png", tip: "Board" },
        { name: "🔵 Bubble Shooter Pop", path: "BubbleShooter/index.html", icon: "assets/game-icons/BubbleShooter.png", tip: "Arcade" },
        { name: "♟ Chess Master Online", path: "Chess/index.html", icon: "assets/chess100.png", tip: "Board" },
        { name: "⚔️ Stickman Warriors", path: "StickDuel/index.html", icon: "assets/stckduels.png", tip: "Action" },
        { name: "🏓 Ping Pong 3D", path: "TableTennis/index.html", icon: "assets/tabletennis320.png", tip: "Sports" },
        { name: "🎨 Color Match Reaction", path: "ColorMatch/index.html", icon: "assets/colormatch.png", tip: "Reaction" },
        { name: "🍣 Sushi Memory Match", path: "SushiMatch/index.html", icon: "assets/sushimatch3d.png", tip: "Memory" },
        { name: "🍔 Burger Stack Cooking", path: "BurgerStack/index.html", icon: "assets/burgerstack.png", tip: "Physics" },
        { name: "🔡 Word Search Puzzle", path: "WordSearch/index.html", icon: "img/wordsrarch200.png", tip: "Word" },
        { name: "🐦 Flappy Rise Bird", path: "FlappyRise/index.html", icon: "assets/Flappyrisebird200.png", tip: "Arcade" },
        { name: "⚽ Striker League Soccer", path: "StrikerLeague/index.html", icon: "assets/Strikerleague200.png", tip: "Sports" },
        { name: "⛷️ SkiFree Classic", path: "SkiFree/index.html", icon: "SkiFree/yeti-big.png", tip: "Retro" },
    ];

    function createSidebar() {
        // Detect mobile screen
        const isMobile = window.innerWidth <= 760;

        // Safety check: Page can explicitly skip the sidebar
        if (document.body && document.body.classList.contains('ignore-pmg-sidebar')) {
            console.log('🚫 PMG Sidebar: Suppressed by page class.');
            return;
        }

        // Safety check: Don't load sidebar inside iframes (prevents duplicates)
        if (window.self !== window.top) {
            console.log('🖼️ PMG Sidebar: Suppressed inside iframe.');
            return;
        }

        if (isMobile) {
            console.log('📱 PMG Sidebar: Hidden for mobile.');
            return;
        }

        if (document.getElementById('pmg-sidebar')) return;

        const container = document.createElement('div');
        container.className = 'sidebar-container';
        container.id = 'pmg-sidebar';

        // Sidebar Header
        const header = document.createElement('div');
        header.className = 'sidebar-header';
        header.innerHTML = `
            <a href="https://playmixgames.in/" class="sidebar-brand">Playmixgames.in</a>
            <h2>QUICK PLAY</h2>
        `;
        container.appendChild(header);

        // Search Bar
        const searchDiv = document.createElement('div');
        searchDiv.className = 'sidebar-search';
        searchDiv.innerHTML = `
            <input type="text" placeholder="Search games..." id="sidebar-search-input">
        `;
        container.appendChild(searchDiv);

        // Game List
        const listDiv = document.createElement('div');
        listDiv.className = 'sidebar-game-list';
        listDiv.id = 'sidebar-game-list';
        container.appendChild(listDiv);

        // Sidebar Nav
        const navDiv = document.createElement('div');
        navDiv.className = 'sidebar-nav';
        navDiv.innerHTML = `
            <a href="${prefix}index.html">Home</a>
            <a href="${prefix}gameorbit/index.html" style="color: #a855f7; font-weight: bold;">🚀 GameOrbit</a>
            <a href="${prefix}privacy.html">Privacy</a>
            <a href="${prefix}contact.html">Support</a>
        `;
        container.appendChild(navDiv);

        // Toggle Button
        const toggleBtn = document.createElement('div');
        toggleBtn.className = 'sidebar-toggle';
        toggleBtn.id = 'sidebar-toggle';
        toggleBtn.innerHTML = '🎮';

        document.body.appendChild(container);
        document.body.appendChild(toggleBtn);

        // Open by Default Logic - Always open on desktop
        const isDesktop = window.innerWidth > 760;

        if (isDesktop) {
            container.classList.add('open');
            document.body.classList.add('pmg-sidebar-open');
            toggleBtn.style.left = '280px';
            toggleBtn.innerHTML = '←';
        }

        renderGames(games);

        // Interactions
        toggleBtn.onclick = () => {
            const isOpen = container.classList.toggle('open');
            document.body.classList.toggle('pmg-sidebar-open', isOpen);
            toggleBtn.style.left = isOpen ? '280px' : '0';
            toggleBtn.innerHTML = isOpen ? '←' : '🎮';
        };

        const searchInput = document.getElementById('sidebar-search-input');
        if (searchInput) {
            searchInput.oninput = (e) => {
                const term = e.target.value.toLowerCase();
                const filtered = games.filter(g => g.name.toLowerCase().includes(term));
                renderGames(filtered);
            };
        }

    }

    function renderGames(gameArray) {
        const list = document.getElementById('sidebar-game-list');
        if (!list) return;

                list.innerHTML = gameArray.map(g => `
            <a href="${prefix}${g.path}" class="mini-game-card">
                <img src="${prefix}${g.icon}" alt="${g.name}" loading="lazy" onerror="this.src='${prefix}assets/fallback.png'">
                <div class="info">
                    <h4>${g.name.split(' ').slice(1).join(' ') || g.name}</h4>
                </div>
            </a>
        `).join('');

    }

    function createMobileHint() {
        if (window.innerWidth <= 1024) return;
        if (document.getElementById('pmg-mobile-hint')) return;

        // Dynamic QR code for current game
        const currentUrl = encodeURIComponent(window.location.href);
        const qrApi = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${currentUrl}`;

        const hint = document.createElement('div');
        hint.id = 'pmg-mobile-hint';
        hint.title = "Scan to play on mobile";
        hint.innerHTML = `
            <div class="pmg-mobile-qr-placeholder">
                <img src="${qrApi}" alt="Scan QR Code to play on mobile" loading="lazy">
            </div>
            <div class="pmg-mobile-text-mini">
                Play on Mobile
            </div>
        `;
        document.body.appendChild(hint);
    }

    // Initialize when DOM ready
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        createSidebar();
        createMobileHint();
    } else {
        window.addEventListener('load', () => {
            createSidebar();
            createMobileHint();
        });
    }
})();