/**
 * Professional Ad Control System
 * 
 * Controls whether ads load based on:
 * - Localhost detection (development)
 * - Cookie flag (noads=true)
 * - URL parameter (?dev=true)
 * 
 * Usage:
 *   if (shouldLoadAds()) {
 *     // Load ad scripts
 *   }
 * 
 * Disable ads for testing:
 *   1. Via cookie: document.cookie = "noads=true; path=/";
 *   2. Via URL: add ?dev=true to any page
 *   3. On localhost or a private LAN address (e.g. http://192.168.1.6:8000): automatically disabled
 * 
 * Re-enable ads:
 *   document.cookie = "noads=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC";
 */

// Local development hosts: localhost, loopback, private LAN ranges (e.g. 192.168.x.x, 10.x.x.x, 172.16-31.x.x),
// link-local, mDNS (.local/.lan) and single-label hostnames.
function isLocalDevHost(hostname) {
    const h = String(hostname || "").toLowerCase();
    if (!h) return false;
    return (
        h === "localhost" ||
        h === "::1" || h === "[::1]" ||
        h === "0.0.0.0" ||
        /^127\./.test(h) ||
        /^10\./.test(h) ||
        /^192\.168\./.test(h) ||
        /^172\.(1[6-9]|2\d|3[01])\./.test(h) ||
        /^169\.254\./.test(h) ||
        h.endsWith(".local") ||
        h.endsWith(".lan") ||
        h.endsWith(".home.arpa") ||
        /^[^.]+$/.test(h)
    );
}

// 🔧 DEV MODE FLAG
// 🔧 GLOBAL DEV MODE FLAG
window.DEV_MODE =
    location.protocol === "file:" ||
    isLocalDevHost(location.hostname) ||
    new URLSearchParams(location.search).get("dev") === "true" ||
    document.cookie.includes("noads=true");

// 🕒 GLOBAL SYSTEM CONFIGURATION
window.PMG_TICK_RATE = 60; // Internal sync interval
// Allow testing via URL parameter: ?adType=native or ?adType=vertical
window.PMG_SIDE_AD_TYPE = 'native'; 

function isMobileDevice() {
    return /android|iphone|ipad|ipod/i.test(navigator.userAgent)
        || window.innerWidth < 768;
}

function getOSKey() {
    const ua = navigator.userAgent;
    if (/android/i.test(ua)) return "android";
    if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
    if (/Win/i.test(ua)) return "windows";
    if (/Mac/i.test(ua)) return "mac";
    if (/Linux/i.test(ua)) return "linux";
    return "unknown";
}

function hasLegacyAdConsent() {
    // If consentManager.js is not loaded on a legacy game page, still honor any saved opt-out
    try {
        const raw = localStorage.getItem("pmg_consent");
        if (!raw) return true;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.advertising === "boolean") {
            return parsed.advertising;
        }
    } catch (e) {}
    return true;
}

function shouldLoadAds() {
    if (window.DEV_MODE) {
        console.log("🚧 System local mode — sync disabled");
        return false;
    }

    // Gate through centralized PMGConsent helper (self or same-origin parent frame)
    let consentApi = window.PMGConsent;
    if (!consentApi) {
        try {
            if (window.top && window.top.PMGConsent) consentApi = window.top.PMGConsent;
        } catch (e) {}
    }

    if (consentApi && typeof consentApi.canLoadAds === "function") {
        if (!consentApi.canLoadAds()) {
            console.log("🔒 Ads blocked by privacy/consent settings");
            return false;
        }
    } else if (!hasLegacyAdConsent()) {
        console.log("🔒 Ads blocked by saved privacy choice");
        return false;
    }

    return true;
}

// Re-sync ads immediately whenever consent state resolves or changes
(function attachConsentListener() {
    const syncForConsent = (consentState) => {
        let targetDoc = document;
        try {
            targetDoc = window.top ? window.top.document : document;
        } catch (e) {}

        if (consentState && consentState.advertising) {
            _executeSystemSync(true);
        } else {
            const bottomAd = targetDoc.getElementById("bottom-ad");
            if (bottomAd) {
                bottomAd.innerHTML = "";
                bottomAd.dataset.loaded = "";
                bottomAd.remove();
            }
            const sideBanner = targetDoc.getElementById("adsterra-banner");
            if (sideBanner) {
                sideBanner.innerHTML = "";
                sideBanner.dataset.loaded = "";
            }
        }
    };

    window.addEventListener("pmg:consent-change", (e) => {
        syncForConsent(e && e.detail);
    });
})();

/**
 * System Core Initialization
 */
function loadSocialBarAd() {
    if (!shouldLoadAds()) {
        console.log('🚧 [ADS] Skipping Social Bar ad (dev mode or no consent)');
        return;
    }

    // Managed centrally in consentManager.js when enabled
    if (window.PMGConsent && window.PMGConsent.config && window.PMGConsent.config.SCRIPTS.adsterraSocialBarEnabled) {
        window.PMGConsent.loadScriptOnce(
            "pmg-adsterra-social-bar",
            window.PMGConsent.config.SCRIPTS.adsterraSocialBarSrc
        );
    }
}
/**
 * On local/LAN dev hosts ads are disabled. Show a sized placeholder in the bottom ad slot
 * so the layout keeps the same reserved space as production.
 */
function injectDevAdPlaceholder(targetDoc, targetWindow) {
    try {
        const loc = targetWindow.location;
        const isLocalDev = loc.protocol === 'file:' || isLocalDevHost(loc.hostname);
        if (!isLocalDev) return;
        if (loc.pathname.includes('/NewsHub/') || loc.pathname.includes('/WeatherMap/')) return;

        let bottomAd = targetDoc.getElementById('bottom-ad');
        if (!bottomAd) {
            if (!targetDoc.body) return;
            bottomAd = targetDoc.createElement('div');
            bottomAd.id = 'bottom-ad';
            bottomAd.className = 'pmg-bottom-ad';
            targetDoc.body.appendChild(bottomAd);
        }
        if (bottomAd.querySelector('.pmg-ad-placeholder')) return;

        bottomAd.innerHTML = '';
        bottomAd.dataset.loaded = 'dev-placeholder';

        const ph = targetDoc.createElement('div');
        ph.className = 'pmg-ad-placeholder';
        ph.setAttribute('role', 'note');
        ph.setAttribute('aria-label', 'Ad placeholder - ads disabled on local server');
        ph.textContent = 'AD SPACE 320 × 50 · DISABLED ON LOCAL SERVER';
        ph.style.cssText = 'width:320px;height:50px;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 12px;box-sizing:border-box;font:700 10px/1.35 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;letter-spacing:0.5px;color:#94a3b8;background:rgba(148,163,184,0.10);border:1px dashed rgba(148,163,184,0.45);border-radius:8px;pointer-events:none;';
        bottomAd.appendChild(ph);
    } catch (e) {}
}

/**
 * Internal Logic for UI Synchronization
 */
function _executeSystemSync(hardSync = false) {
    // 🚀 CRITICAL FIX: Inject the ad into the parent/top document, NOT the iframe!
    // This ensures the ad sticks to the actual device screen and doesn't scroll away when the user scrolls the page.
    let targetDoc;
    let targetWindow;
    try {
        targetDoc = window.top ? window.top.document : document;
        targetWindow = window.top ? window.top : window;
    } catch(e) {
        targetDoc = document;
        targetWindow = window;
    }

    if (!shouldLoadAds()) {
        injectDevAdPlaceholder(targetDoc, targetWindow);
        return;
    }

    // Skip bottom ads for NewsHub and WeatherMap as requested
    const isExcludedPage = targetWindow.location.pathname.includes('/NewsHub/') || targetWindow.location.pathname.includes('/WeatherMap/');

    // 1. Create containers if missing
    let bottomAd = targetDoc.getElementById('bottom-ad');
    if (!bottomAd && !isExcludedPage) {
        bottomAd = targetDoc.createElement('div');
        bottomAd.id = 'bottom-ad';
        bottomAd.className = 'pmg-bottom-ad';
        targetDoc.body.appendChild(bottomAd);
    }

    // Keep an ad that has only just been requested, so it has time to load and be counted
    const fresh = bottomAd && bottomAd.querySelector('iframe') && Date.now() - Number(bottomAd.dataset.at || 0) < 30000;
    if (hardSync && !fresh) {
        console.log("🔄 Syncing UI components...");
        const sideBanner = targetDoc.getElementById('adsterra-banner');
        if (sideBanner) {
            sideBanner.dataset.loaded = "";
            sideBanner.innerHTML = "";
        }
        if (bottomAd) {
            bottomAd.dataset.loaded = "";
            bottomAd.innerHTML = "";
        }
    }

    // A. Bottom Unit
    const bottomContainer = targetDoc.getElementById("bottom-ad");
    if (bottomContainer && !bottomContainer.dataset.loaded && !isExcludedPage) {
        bottomContainer.dataset.loaded = "true";
        bottomContainer.dataset.at = Date.now();
        
        const iframe = targetDoc.createElement('iframe');
        iframe.style.width = "320px";
        iframe.style.height = "50px";
        iframe.style.border = "none";
        iframe.style.overflow = "hidden";
        iframe.scrolling = "no";
        bottomContainer.appendChild(iframe);

        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
            </head>
            <body style="margin:0;padding:0;background:transparent;display:flex;justify-content:center;align-items:center;overflow:hidden;">
                <script>
                    atOptions = {
                        'key' : 'de617c07128b585ef939154460e6858f',
                        'format' : 'iframe',
                        'height' : 50,
                        'width' : 320,
                        'params' : {}
                    };
                </script>
                <script src="https://www.highperformanceformat.com/de617c07128b585ef939154460e6858f/invoke.js"></script>
            </body>
            </html>
        `;

        if ('srcdoc' in iframe) {
            iframe.srcdoc = htmlContent;
        } else {
            const doc = iframe.contentWindow.document;
            doc.open();
            doc.write(htmlContent);
            doc.close();
        }
    }

}

/**
 * Unified Layout Sync
 */
window.prepSystem = function() {
    _executeSystemSync(true); // User requested hardSync on first load
};

window.syncPMGLayout = function () {
    _executeSystemSync(true);
};





/**
 * Load Smartlink Ad (every 3rd game over)
 * Opens window.open() with Smartlink URL
 */
function loadSmartlinkAd() {
    if (!shouldLoadAds()) {
        console.log('🚧 [ADS] Skipping Smartlink ad');
        return;
    }




    window.open(
        "https://www.effectivegatecpm.com/gp6cvyi4?key=a90897ce62f2dd15a5aab13ad90b2e66",
        "_blank"
    );
    console.log('✅ [ADS] Smartlink ad opened');

}

/**
 * Display Dev Mode Info
 * Shows current ad disable status and how to control it
 */
function displayAdInfo() {
    const info = {
        localhost: isLocalDevHost(location.hostname),
        cookieDisabled: document.cookie.includes("noads=true"),
        urlDevFlag: new URLSearchParams(location.search).get("dev") === "true",
        adsEnabled: shouldLoadAds(),
        sideAdType: window.PMG_SIDE_AD_TYPE
    };

    console.group('📊 Ad Control Status');
    console.log('Localhost:', info.localhost);
    console.log('Cookie Disabled (noads=true):', info.cookieDisabled);
    console.log('URL Dev Flag (?dev=true):', info.urlDevFlag);
    console.log('Ads Enabled:', info.adsEnabled);
    console.log('Side Ad Type:', info.sideAdType, '(use ?adType=native to switch)');
    console.log('');
    console.log('To disable ads:');
    console.log('  1. Cookie: document.cookie = "noads=true; path=/";');
    console.log('  2. URL: Add ?dev=true to the current page');
    console.log('  3. Localhost: Automatically disabled');
    console.log('');
    console.log('To re-enable ads:');
    console.log('  document.cookie = "noads=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC";');
    console.groupEnd();

    return info;
}

/**
 * Centered Game Scroller for Game Over screens
 */
function renderGameScroller(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const games = [
        { name: "Stack 3D", url: "../Stack3D/index.html", img: "../assets/stack3d.png", color: "#4d79ff" },
        { name: "Football 3D", url: "../Football3D/index.html", img: "../assets/football3d.png", color: "#4caf50" },
        { name: "Basketball 3D", url: "../Basketball3D/index.html", img: "../assets/basketball3d.png", color: "#e65100" },
        { name: "Helix Bounce", url: "../HelixBounce/index.html", img: "../assets/helixbounce.png", color: "#cc00cc" },
        { name: "Sushi Match 3D", url: "../SushiMatch/index.html", img: "../assets/sushimatch3d.png", color: "#ff5722" },
        { name: "Burger Stack 3D", url: "../BurgerStack/index.html", img: "../assets/burgerstack.png", color: "#ff6b35" },
        { name: "Water Sort 3D", url: "../WaterSort3D/index.html", img: "../assets/watersort3d.png", color: "#4facfe" },
        { name: "Bubble Shooter 3D", url: "../BubbleShooter/index.html", img: "../assets/bubble_shooter.png", color: "#2196f3" }
    ];

    // Filter out current game to avoid self-promotion
    const currentGamePath = location.pathname;
    const filteredGames = games.filter(g => !currentGamePath.includes(g.url.split('..')[1]));

    const scrollerHtml = `
        <div class="game-scroller-v">
            <p class="scroller-title">More Games</p>
            <div class="scroller-inner">
                ${filteredGames.map(g => `
                    <a href="${g.url}" class="scroller-item" style="border-left: 4px solid ${g.color}">
                        ${g.img ? `<div class="scroller-img" style="background-image: url('${g.img}')"></div>` : `<div class="scroller-emoji">${g.emoji}</div>`}
                        <div class="scroller-info">
                            <span class="scroller-name">${g.name}</span>
                            <span class="scroller-play">PLAY</span>
                        </div>
                    </a>
                `).join('')}
            </div>
        </div>
    `;

    container.innerHTML = scrollerHtml;

    // Auto-scroll logic
    const inner = container.querySelector('.scroller-inner');
    if (inner) {
        // Duplicate content for seamless loop
        inner.innerHTML += inner.innerHTML;

        let frame = 0;
        const speed = 0.31;
        const limit = inner.scrollHeight / 2;

        function autoScroll() {
            frame++;

            if (frame % 3 === 0) { // scroll every 3 frames
                inner.scrollTop = (inner.scrollTop + speed) % limit;
            }


            requestAnimationFrame(autoScroll);
        }

        setTimeout(() => requestAnimationFrame(autoScroll), 800);
    }
}

// Global styles for the scroller (injected once)
if (!document.getElementById('scroller-styles')) {
    const styles = document.createElement('style');
    styles.id = 'scroller-styles';
    styles.textContent = `
        .game-scroller-v {
            width: 100%;
            max-width: 280px;
            margin: 15px auto;
            background: rgba(255, 255, 255, 0.05);
            border-radius: 15px;
            padding: 12px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            overflow: hidden;
            position: relative;
        }
        .scroller-title {
            font-size: 0.7rem;
            text-transform: uppercase;
            opacity: 0.7;
            margin-bottom: 10px;
            letter-spacing: 1.5px;
            font-weight: 900;
            color: #fff;
            text-align: center;
        }
        .scroller-inner {
            height: 150px;
            overflow-y: hidden; /* Hide scrollbar for auto-scroll */
            display: flex;
            flex-direction: column;
            gap: 10px;
        }
        
        .scroller-item {
            display: flex;
            align-items: center;
            gap: 12px;
            background: rgba(255, 255, 255, 0.08);
            padding: 8px;
            border-radius: 10px;
            text-decoration: none;
            color: white;
            transition: all 0.2s;
            border: 1px solid rgba(255, 255, 255, 0.05);
            flex-shrink: 0;
        }
        .scroller-item:hover { 
            background: rgba(255, 255, 255, 0.15);
            transform: scale(1.02);
        }
        
        .scroller-img { width: 40px; height: 40px; border-radius: 8px; background-size: cover; background-position: center; border: 1px solid rgba(255,255,255,0.1); }
        .scroller-emoji { font-size: 1.8rem; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; }
        
        .scroller-info { flex-grow: 1; display: flex; flex-direction: column; text-align: left; }
        .scroller-name { font-size: 0.85rem; font-weight: 900; color: #fff; }
        .scroller-play { font-size: 0.65rem; color: #4caf50; font-weight: 900; margin-top: 2px; }

        /* Top-Left Version */
        .scroller-fixed-top {
            position: fixed;
            top: 15px;
            left: 15px;
            z-index: 8000; /* Place behind tutorial overlay (9999) */
            width: 250px; /* Matching the game-over scroller width */
            background: rgba(0, 0, 0, 0.6);
            border-radius: 15px;
            padding: 10px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            transform: scale(0.8); /* Scale down slightly so it's not too intrusive */
            transform-origin: top left;
        }
        .scroller-fixed-top .scroller-inner {
            height: 160px; /* Increased height to show at least 2 games */
            overflow: hidden;
        }
        .scroller-fixed-top .scroller-title {
            margin-top: 0;
            font-size: 0.6rem;
        }

        /* Top-Right Version (for in-game display) */
        .scroller-fixed-top-right {
            position: fixed;
            top: 70px; /* Below header */
            right: 180px;
            z-index: 35; /* Below HUD (40) but above game canvas */
            width: 200px; /* Reduced width */
            background: rgba(0, 0, 0, 0.85);
            border-radius: 12px;
            padding: 8px; /* Reduced padding */
            border: 2px solid rgba(255, 107, 53, 0.5);
            backdrop-filter: blur(15px);
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.5);
            transform: scale(0.9); /* Scale down slightly */
            transform-origin: top right;
        }
        .scroller-fixed-top-right .scroller-inner {
            height: 140px; /* Reduced height */
            overflow: hidden;
            gap: 6px; /* Tighter gap */
        }
        .scroller-fixed-top-right .scroller-title {
            margin-top: 0;
            font-size: 0.55rem; /* Smaller title */
            color: #ff6b35;
            margin-bottom: 6px;
        }
        .scroller-fixed-top-right .scroller-item {
            background: rgba(255, 107, 53, 0.1);
            padding: 6px; /* Smaller item padding */
            border-radius: 8px;
            gap: 8px;
        }
        .scroller-fixed-top-right .scroller-img {
            width: 30px; /* Smaller images */
            height: 30px;
        }
        .scroller-fixed-top-right .scroller-name {
            font-size: 0.7rem; /* Smaller text */
        }
        .scroller-fixed-top-right .scroller-play {
            font-size: 0.55rem;
        }
        .scroller-fixed-top-right .scroller-item {
            background: rgba(255, 107, 53, 0.1);
        }
        .scroller-fixed-top-right .scroller-item:hover {
            background: rgba(255, 107, 53, 0.25);
        }

        /* Hide on mobile */
        @media (max-width: 768px) {
            .scroller-fixed-top-right {
                display: none;
            }
        }

        /* 10+ Games Pill Button */
        .more-games-pill {
            position: fixed;
            bottom: 56px;
            left: 10px;
            z-index: 9999;
            padding: 5px 12px;
            background: linear-gradient(to bottom, #FFB700 0%, #FF8800 50%, #FF7700 100%);
            border-radius: 50px;
            text-decoration: none;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 3px 10px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.5);
            border: 1.5px solid rgba(255,255,255,0.3);
            transition: all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            cursor: pointer;
            overflow: hidden;
            animation: pill-pulse 2s infinite ease-in-out;
        }
        .more-games-pill:hover {
            transform: scale(1.1) translateY(-3px);
            box-shadow: 0 6px 20px rgba(0,0,0,0.5), inset 0 2px 1px rgba(255,255,255,0.6);
            background: linear-gradient(to bottom, #FFC700 0%, #FF9900 50%, #FF8800 100%);
        }
        .more-games-pill:active {
            transform: scale(0.95);
        }
        .more-games-pill .text {
            color: white;
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            font-weight: 900;
            font-size: 11px;
            letter-spacing: 0.3px;
            text-shadow: 0 1px 3px rgba(0,0,0,0.3);
            position: relative;
            z-index: 2;
            pointer-events: none;
        }
        .more-games-pill::after {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 50%;
            background: linear-gradient(to bottom, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.1) 100%);
            border-radius: 50px 50px 0 0;
            z-index: 1;
        }
        @keyframes pill-pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.03); }
            100% { transform: scale(1); }
        }
    `;
    document.head.appendChild(styles);
}

function renderTopLeftScroller() {
    // Disabled as requested for performance
    console.log("🚫 Top-left scroller disabled");
}

function renderTopRightScroller() {
    // Disabled as requested for performance
    console.log("🚫 Top-right scroller disabled");
}

/**
 * Render floating "10+ Games" Pill Button
 */
function renderMoreGamesPill() {
    // 🚫 Don't show on the main landing page
    const path = location.pathname;
    if (path === "/" || path.endsWith("/index.html") || path === "") {
        // If it's the root index.html, we check if it's actually a sub-game or the portal
        // Most games are in subfolders like /Stack3D/index.html
        const parts = path.split('/').filter(p => p !== "");
        if (parts.length === 0 || (parts.length === 1 && parts[0] === "index.html")) {
            return;
        }
    }

    // Create container
    // let btn = document.getElementById('more-games-floating-btn');
    // if (!btn) {
    //     btn = document.createElement('a');
    //     btn.id = 'more-games-floating-btn';
    //     btn.href = "../index.html";
    //     btn.innerHTML = '<span class="text">Play 15+ GAMES</span>';
    //     document.body.appendChild(btn);
    // }

    // btn.className = 'more-games-pill';

    // Remove any existing legacy more games elements if present
    const legacy = document.querySelectorAll('.bottom-right-more-games, #more-games-btn-old, .more-games-btn-bottom');
    legacy.forEach(el => el.remove());
}

// Auto-initialize when script loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderMoreGamesPill);
} else {
    renderMoreGamesPill();
}
