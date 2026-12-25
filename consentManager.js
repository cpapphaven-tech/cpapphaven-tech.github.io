/**
 * PlayMixGames — Lightweight Geo-Targeted Privacy & Cookie Consent Manager
 * Modeled after Poki / CrazyGames compliance UX:
 *  - Zero dependencies, zero layout shift (CLS), non-blocking
 *  - EU / UK / EEA / CH (GDPR): Strict prior opt-in before Firebase, Adsterra, AdSense, gtag
 *  - India (DPDP-Ready): Controlled by CONFIG.ENABLE_INDIA_STRICT_OPT_IN (false by default)
 *  - US / California (CCPA/CPRA): No arrival popup; respects Global Privacy Control (GPC)
 *  - All other regions: No arrival popup; normal loading
 *  - Test/preview query params: ?test_region=EU|UK|US|CA|IN|ROW  (add &reset_consent=1 to clear)
 */
(function () {
    'use strict';

    // Guard against duplicate initialization
    if (window.PMGConsent && window.PMGConsent.__initialized) return;

    // ═══════════════════════════════════════════════════════════════════
    //  CONFIGURATION — Edit flags here
    // ═══════════════════════════════════════════════════════════════════
    const CONFIG = {
        // Flip to `true` closer to India's DPDP Act enforcement (May 2027)
        // While `false`, India visitors experience no popup and normal script loading.
        ENABLE_INDIA_STRICT_OPT_IN: false,

        // Set `true` only if playmixgames.in is proxied through Cloudflare
        // (avoids a 404 console warning on pure GitHub Pages hosting).
        ENABLE_CLOUDFLARE_TRACE: false,

        // Storage & cookie settings
        STORAGE_KEY: 'pmg_consent',
        COOKIE_NAME: 'pmg_consent',
        GEO_CACHE_KEY: 'pmg_geo_cache',
        SCHEMA_VERSION: 1,
        CONSENT_TTL_DAYS: 365,
        GEO_TIMEOUT_MS: 1500,

        // Site identity shown in privacy notices
        BRAND_NAME: 'PlayMixGames',
        SITE_URL: 'playmixgames.in',

        // Centralized third-party script registry
        SCRIPTS: {
            gaMeasurementId: 'G-CPN66STY2S',
            googleAdsId: 'AW-17908156906',
            adsenseClient: 'ca-pub-6129521314653726',
            // Adsterra Social Bar is currently disabled in ads.js; keep flag false to match repo behavior
            adsterraSocialBarEnabled: false,
            adsterraSocialBarSrc: 'https://pl28566875.effectivegatecpm.com/50/ce/d8/50ced8d3053d18abbee81fdcf51b4216.js',
            // Adsterra Native Banner container present on index.html & blog_template.html
            adsterraNativeContainerId: 'container-63208462c4f9ec6018b4ea2e1903489d',
            adsterraNativeSrc: '', // Paste Adsterra native invoke.js URL here when activating
            // Supabase early diagnostics endpoint
            supabaseCollectUrl: 'https://bjpgovfzonlmjrruaspp.supabase.co/functions/v1/collect',
            supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJqcGdvdmZ6b25sbWpycnVhc3BwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyNjA0MDQsImV4cCI6MjA4NTgzNjQwNH0.fwBaiOgXtnQVgq0IOdPmOskQHDqgOWWqr0mm3PSu57I',
        },
    };

    // EU-27 + EEA (IS, LI, NO) + UK (GB) + Switzerland (CH)
    const STRICT_EU_COUNTRIES = new Set([
        'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
        'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL',
        'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
        'IS', 'LI', 'NO', 'GB', 'CH',
    ]);

    const EU_TIMEZONES = new Set([
        'Atlantic/Azores', 'Atlantic/Canary', 'Atlantic/Faroe',
        'Atlantic/Madeira', 'Atlantic/Reykjavik',
    ]);

    const EU_EXCLUDED_EUROPE_TZ = new Set([
        'Europe/Moscow', 'Europe/Kaliningrad', 'Europe/Kirov', 'Europe/Samara',
        'Europe/Saratov', 'Europe/Simferopol', 'Europe/Ulyanovsk', 'Europe/Volgograd',
        'Europe/Astrakhan', 'Europe/Minsk', 'Europe/Istanbul', 'Europe/Kiev',
        'Europe/Kyiv', 'Europe/Uzhgorod', 'Europe/Zaporozhye', 'Europe/Belgrade',
        'Europe/Sarajevo', 'Europe/Skopje', 'Europe/Podgorica', 'Europe/Tirane',
        'Europe/Chisinau', 'Europe/Tiraspol',
    ]);

    const US_TIMEZONE_PREFIXES = [
        'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
        'America/Anchorage', 'America/Adak', 'America/Phoenix', 'America/Detroit',
        'America/Indiana/', 'America/Kentucky/', 'America/Menominee',
        'America/North_Dakota/', 'America/Boise', 'America/Juneau', 'America/Sitka',
        'America/Yakutat', 'America/Nome', 'America/Metlakatla', 'Pacific/Honolulu',
    ];

    // ═══════════════════════════════════════════════════════════════════
    //  I18N — English + Regional Languages for India DPDP Mode
    // ═══════════════════════════════════════════════════════════════════
    const I18N = {
        en: {
            bannerTitle: 'Help keep PlayMixGames free',
            bannerDesc: 'Ads and analytics help us keep our games 100% free and running smoothly. Choose your cookie preference below — you can change it anytime.',
            trustNote: '100% Free · No Sign-up · Change Anytime',
            rejectBtn: 'Reject Non-Essential',
            manageBtn: 'Preferences',
            acceptBtn: 'Accept & Play',
            saveBtn: 'Save Preferences',
            modalTitle: 'Cookie & Privacy Settings',
            modalIntro: 'Choose which categories you allow. Enabling advertising helps keep PlayMixGames free for everyone. You can change these settings anytime from the footer.',
            necessaryTitle: 'Strictly Necessary',
            necessaryBadge: 'Always On',
            necessaryDesc: 'Required to run HTML5 games, store local game progress/high scores, and remember your privacy choice.',
            analyticsTitle: 'Analytics',
            analyticsDesc: 'Helps us understand gameplay performance and fix issues so we can improve your experience.',
            adsTitle: 'Advertising',
            adsDesc: 'Allows us and our third-party advertising partners to display ads that support free browser games.',
            privacyLink: 'Privacy Policy',
            dpdpHeading: 'Privacy Notice (India)',
            dpdpWho: 'Website: PlayMixGames (playmixgames.in)',
            dpdpWhat: 'Data collected: Gameplay events, browser/device type, approximate region, and ad interaction data.',
            dpdpPurpose: 'Purpose: Operate games (necessary), measure performance (analytics), and fund free games (advertising).',
            dpdpWithdraw: 'Withdraw consent anytime via "Cookie Settings" in the footer.',
            choicesTitle: 'Your Privacy Choices',
            choicesDesc: 'Under applicable privacy laws, you can opt out of targeted advertising and ad-related data sharing at any time.',
            choicesOptOutBtn: 'Opt Out of Advertising',
            choicesSaveBtn: 'Save Choices',
            gpcActive: 'Global Privacy Control (GPC) detected — advertising scripts are automatically disabled for this session.',
            langLabel: 'Language',
            previewPrefix: 'Preview',
            closeLabel: 'Close',
        },
        hi: {
            bannerTitle: 'PlayMixGames को मुफ़्त रखने में मदद करें',
            bannerDesc: 'विज्ञापन और एनालिटिक्स हमें सभी गेम 100% मुफ़्त और तेज़ रखने में मदद करते हैं। नीचे अपनी पसंद चुनें — आप इसे कभी भी बदल सकते हैं।',
            trustNote: '100% मुफ़्त · बिना साइन-अप · कभी भी बदलें',
            rejectBtn: 'गैर-आवश्यक अस्वीकार करें',
            manageBtn: 'सेटिंग्स',
            acceptBtn: 'स्वीकार करें और खेलें',
            saveBtn: 'प्राथमिकताएँ सहेजें',
            modalTitle: 'कुकी और गोपनीयता सेटिंग्स',
            modalIntro: 'चुनें कि आप किन श्रेणियों की अनुमति देना चाहते हैं। विज्ञापन चालू रखने से PlayMixGames सभी के लिए मुफ़्त रहता है।',
            necessaryTitle: 'अत्यंत आवश्यक',
            necessaryBadge: 'हमेशा चालू',
            necessaryDesc: 'HTML5 गेम चलाने, स्थानीय स्कोर सहेजने और आपकी गोपनीयता पसंद को याद रखने के लिए आवश्यक।',
            analyticsTitle: 'एनालिटिक्स',
            analyticsDesc: 'गेम प्रदर्शन सुधारने और समस्याएँ ठीक करने में मदद करता है ताकि आपका अनुभव बेहतर हो सके।',
            adsTitle: 'विज्ञापन',
            adsDesc: 'मुफ़्त गेम का समर्थन करने के लिए हमें और हमारे तृतीय-पक्ष विज्ञापन साझेदारों को विज्ञापन दिखाने की अनुमति देता है।',
            privacyLink: 'गोपनीयता नीति',
            dpdpHeading: 'गोपनीयता सूचना (भारत)',
            dpdpWho: 'वेबसाइट: PlayMixGames (playmixgames.in)',
            dpdpWhat: 'एकत्र डेटा: गेमप्ले इवेंट, ब्राउज़र/डिवाइस प्रकार, अनुमानित क्षेत्र और विज्ञापन इंटरैक्शन डेटा।',
            dpdpPurpose: 'उद्देश्य: गेम चलाना (आवश्यक), प्रदर्शन मापना (एनालिटिक्स), और मुफ़्त गेम का समर्थन (विज्ञापन)।',
            dpdpWithdraw: 'फ़ुटर में "Cookie Settings" से कभी भी सहमति वापस लें।',
            choicesTitle: 'आपकी गोपनीयता विकल्प',
            choicesDesc: 'आप किसी भी समय लक्षित विज्ञापन और विज्ञापन-संबंधी डेटा साझाकरण से ऑप्ट आउट कर सकते हैं।',
            choicesOptOutBtn: 'विज्ञापन से ऑप्ट आउट करें',
            choicesSaveBtn: 'विकल्प सहेजें',
            gpcActive: 'Global Privacy Control (GPC) सक्रिय है — इस सत्र के लिए विज्ञापन स्क्रिप्ट बंद हैं।',
            langLabel: 'भाषा',
            previewPrefix: 'पूर्वावलोकन',
            closeLabel: 'बंद करें',
        },
        ta: {
            bannerTitle: 'PlayMixGames-ஐ இலவசமாக வைத்திருக்க உதவுங்கள்',
            bannerDesc: 'விளம்பரங்களும் அனலிடிக்ஸும் எங்கள் கேம்களை 100% இலவசமாக வழங்க உதவுகின்றன. கீழே உங்கள் விருப்பத்தைத் தேர்வுசெய்யவும் — எப்போது வேண்டுமானாலும் மாற்றலாம்.',
            trustNote: '100% இலவசம் · பதிவு தேவையில்லை · எப்போதும் மாற்றலாம்',
            rejectBtn: 'தேவையற்றதை நிராகரி',
            manageBtn: 'அமைப்புகள்',
            acceptBtn: 'ஏற்று விளையாடு',
            saveBtn: 'விருப்பங்களை சேமி',
            modalTitle: 'குக்கீ & தனியுரிமை அமைப்புகள்',
            modalIntro: 'நீங்கள் அனுமதிக்கும் வகைகளை தேர்ந்தெடுக்கவும். விளம்பரங்களை அனுமதிப்பது PlayMixGames-ஐ அனைவருக்கும் இலவசமாக வைத்திருக்க உதவும்.',
            necessaryTitle: 'மிக அவசியமானவை',
            necessaryBadge: 'எப்போதும் இயங்கும்',
            necessaryDesc: 'HTML5 கேம்களை இயக்கவும், மதிப்பெண்களை சேமிக்கவும், உங்கள் தனியுரிமை விருப்பத்தை நினைவில் கொள்ளவும் தேவை.',
            analyticsTitle: 'அனலிடிக்ஸ்',
            analyticsDesc: 'கேம் செயல்திறனை மேம்படுத்தவும் சிக்கல்களை சரிசெய்யவும் உதவுகிறது.',
            adsTitle: 'விளம்பரங்கள்',
            adsDesc: 'இலவச கேம்களை ஆதரிக்க மூன்றாம் தரப்பு விளம்பர கூட்டாளர்கள் விளம்பரங்களை காட்ட அனுமதிக்கிறது.',
            privacyLink: 'தனியுரிமைக் கொள்கை',
            dpdpHeading: 'தனியுரிமை அறிவிப்பு (இந்தியா)',
            dpdpWho: 'இணையதளம்: PlayMixGames (playmixgames.in)',
            dpdpWhat: 'சேகரிக்கப்படும் தரவு: கேம் நிகழ்வுகள், சாதன வகை, தோராயமான பகுதி மற்றும் விளம்பர தரவு.',
            dpdpPurpose: 'நோக்கம்: கேம்களை இயக்குதல், செயல்திறனை அளவிடுதல் மற்றும் இலவச கேம்களை ஆதரித்தல்.',
            dpdpWithdraw: 'அடிக்குறிப்பில் உள்ள "Cookie Settings" மூலம் எப்போது வேண்டுமானாலும் அனுமதியை திரும்பப் பெறலாம்.',
            choicesTitle: 'உங்கள் தனியுரிமை விருப்பங்கள்',
            choicesDesc: 'விளம்பரம் தொடர்பான தரவு பகிர்விலிருந்து எப்போது வேண்டுமானாலும் விலகலாம்.',
            choicesOptOutBtn: 'விளம்பரத்திலிருந்து விலகு',
            choicesSaveBtn: 'விருப்பங்களை சேமி',
            gpcActive: 'Global Privacy Control (GPC) கண்டறியப்பட்டது — இந்த அமர்விற்கு விளம்பரங்கள் முடக்கப்பட்டுள்ளன.',
            langLabel: 'மொழி',
            previewPrefix: 'முன்னோட்டம்',
            closeLabel: 'மூடு',
        },
        te: {
            bannerTitle: 'PlayMixGames ని ఉచితంగా ఉంచడంలో సహాయపడండి',
            bannerDesc: 'ప్రకటనలు మరియు అనలిటిక్స్ మా గేమ్‌లను 100% ఉచితంగా అందించడంలో సహాయపడతాయి. మీ ఎంపికను ఎంచుకోండి — ఎప్పుడైనా మార్చవచ్చు.',
            trustNote: '100% ఉచితం · సైన్-అప్ లేదు · ఎప్పుడైనా మార్చవచ్చు',
            rejectBtn: 'అవసరం లేనివి తిరస్కరించు',
            manageBtn: 'సెట్టింగ్‌లు',
            acceptBtn: 'అంగీకరించి ఆడండి',
            saveBtn: 'ప్రాధాన్యతలను సేవ్ చేయి',
            modalTitle: 'కుకీ & గోప్యతా సెట్టింగ్‌లు',
            modalIntro: 'మీరు అనుమతించాలనుకునే వర్గాలను ఎంచుకోండి. ప్రకటనలను అనుమతించడం PlayMixGames ని అందరికీ ఉచితంగా ఉంచడంలో సహాయపడుతుంది.',
            necessaryTitle: 'తప్పనిసరి అవసరాలు',
            necessaryBadge: 'ఎల్లప్పుడూ ఆన్',
            necessaryDesc: 'HTML5 గేమ్‌లు నడపడానికి, స్కోర్లు సేవ్ చేయడానికి మరియు మీ గోప్యతా ఎంపికను గుర్తుంచుకోవడానికి అవసరం.',
            analyticsTitle: 'అనలిటిక్స్',
            analyticsDesc: 'గేమ్ పనితీరును మెరుగుపరచడానికి మరియు సమస్యలను పరిష్కరించడానికి సహాయపడుతుంది.',
            adsTitle: 'ప్రకటనలు',
            adsDesc: 'ఉచిత గేమ్‌లకు మద్దతు ఇవ్వడానికి మూడవ పక్ష ప్రకటన భాగస్వాములు ప్రకటనలను చూపడానికి అనుమతిస్తుంది.',
            privacyLink: 'గోప్యతా విధానం',
            dpdpHeading: 'గోప్యతా నోటీసు (భారతదేశం)',
            dpdpWho: 'వెబ్‌సైట్: PlayMixGames (playmixgames.in)',
            dpdpWhat: 'సేకరించే డేటా: గేమ్‌ప్లే ఈవెంట్లు, పరికర రకం, సుమారు ప్రాంతం మరియు ప్రకటనల పరస్పర చర్యల డేటా.',
            dpdpPurpose: 'ఉద్దేశ్యం: గేమ్‌లు నడపడం, పనితీరును కొలవడం మరియు ఉచిత గేమ్‌లకు మద్దతు ఇవ్వడం.',
            dpdpWithdraw: 'ఫుటర్‌లోని "Cookie Settings" ద్వారా ఎప్పుడైనా సమ్మతిని ఉపసంహరించుకోవచ్చు.',
            choicesTitle: 'మీ గోప్యతా ఎంపికలు',
            choicesDesc: 'మీరు ఎప్పుడైనా లక్ష్య ప్రకటనల నుండి వైదొలగవచ్చు.',
            choicesOptOutBtn: 'ప్రకటనల నుండి వైదొలగు',
            choicesSaveBtn: 'ఎంపికలను సేవ్ చేయి',
            gpcActive: 'Global Privacy Control (GPC) గుర్తించబడింది — ఈ సెషన్‌కు ప్రకటన స్క్రిప్ట్‌లు ఆపివేయబడ్డాయి.',
            langLabel: 'భాష',
            previewPrefix: 'ప్రివ్యూ',
            closeLabel: 'మూసివేయి',
        },
    };

    // ═══════════════════════════════════════════════════════════════════
    //  PATH RESOLUTION (works on root and nested game/category folders)
    // ═══════════════════════════════════════════════════════════════════
    function detectBasePrefix() {
        const scripts = document.getElementsByTagName('script');
        for (let i = 0; i < scripts.length; i++) {
            const src = scripts[i].getAttribute('src') || '';
            if (src.includes('consentManager.js')) {
                const idx = src.indexOf('consentManager.js');
                return src.slice(0, idx);
            }
        }
        return '';
    }
    const BASE_PREFIX = detectBasePrefix();
    const PRIVACY_URL = BASE_PREFIX + 'privacy.html';
    const IS_IFRAME = (function () {
        try {
            return window.self !== window.top;
        } catch (e) {
            return true;
        }
    })();

    // ═══════════════════════════════════════════════════════════════════
    //  GOOGLE CONSENT MODE v2 — Set strict defaults synchronously
    // ═══════════════════════════════════════════════════════════════════
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
        window.gtag = function () {
            window.dataLayer.push(arguments);
        };
    }

    // Default denied until region & consent resolve (GDPR-safe)
    window.gtag('consent', 'default', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        wait_for_update: 500,
    });
    window.gtag('set', 'ads_data_redaction', true);
    window['ga-disable-' + CONFIG.SCRIPTS.gaMeasurementId] = true;

    // ═══════════════════════════════════════════════════════════════════
    //  INTERNAL STATE
    // ═══════════════════════════════════════════════════════════════════
    const gpcActive = navigator.globalPrivacyControl === true;
    const urlParams = new URLSearchParams(window.location.search);
    const rawTestRegion = (urlParams.get('test_region') || '').trim().toUpperCase();
    const shouldResetConsent = urlParams.get('reset_consent') === '1';

    let state = {
        resolved: false,
        country: null,
        region: 'ROW',       // 'EU' | 'US' | 'IN' | 'ROW'
        policyMode: 'allow', // 'opt_in' | 'opt_out' | 'allow'
        isStrictOptIn: false,
        showDpdpNotice: false,
        gpcActive: gpcActive,
        analytics: false,
        advertising: false,
        hasChoice: false,
        consent: null,
        testRegion: null,
        geoSource: 'pending',
    };

    let activeLang = detectInitialLang();
    const readyCallbacks = [];
    const changeCallbacks = [];
    const loadedScripts = new Set();
    let telemetrySent = false;
    let googleAdsConfigured = false;
    let stylesInjected = false;
    let lastFocusedEl = null;

    function detectInitialLang() {
        const nav = (navigator.language || 'en').toLowerCase();
        if (nav.startsWith('hi')) return 'hi';
        if (nav.startsWith('ta')) return 'ta';
        if (nav.startsWith('te')) return 'te';
        return 'en';
    }

    function t(key) {
        const dict = I18N[activeLang] || I18N.en;
        return dict[key] || I18N.en[key] || key;
    }

    // ═══════════════════════════════════════════════════════════════════
    //  STORAGE & COOKIE HELPERS
    // ═══════════════════════════════════════════════════════════════════
    function readCookie(name) {
        const prefix = name + '=';
        const parts = document.cookie.split(';');
        for (let i = 0; i < parts.length; i++) {
            const c = parts[i].trim();
            if (c.indexOf(prefix) === 0) {
                return decodeURIComponent(c.slice(prefix.length));
            }
        }
        return null;
    }

    function writeCookie(name, value, days) {
        const maxAge = days * 24 * 60 * 60;
        const secure = location.protocol === 'https:' ? '; Secure' : '';
        document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
    }

    function deleteCookie(name) {
        document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
    }

    function loadStoredConsent() {
        if (shouldResetConsent) {
            clearStoredConsent();
            return null;
        }
        try {
            let raw = localStorage.getItem(CONFIG.STORAGE_KEY);
            if (!raw) raw = readCookie(CONFIG.COOKIE_NAME);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || parsed.v !== CONFIG.SCHEMA_VERSION) return null;
            const ttlMs = CONFIG.CONSENT_TTL_DAYS * 24 * 60 * 60 * 1000;
            if (parsed.updatedAt && Date.now() - parsed.updatedAt > ttlMs) {
                clearStoredConsent();
                return null;
            }
            return parsed;
        } catch (e) {
            return null;
        }
    }

    function saveStoredConsent(analytics, advertising, source) {
        const record = {
            v: CONFIG.SCHEMA_VERSION,
            analytics: !!analytics,
            advertising: !!advertising,
            region: state.region,
            country: state.country,
            gpc: gpcActive,
            source: source || 'user',
            ts: new Date().toISOString(),
            updatedAt: Date.now(),
        };
        const serialized = JSON.stringify(record);
        try {
            localStorage.setItem(CONFIG.STORAGE_KEY, serialized);
        } catch (e) {
            // Storage quota or private mode fallback handled by cookie
        }
        writeCookie(CONFIG.COOKIE_NAME, serialized, CONFIG.CONSENT_TTL_DAYS);
        return record;
    }

    function clearStoredConsent() {
        try {
            localStorage.removeItem(CONFIG.STORAGE_KEY);
        } catch (e) {}
        deleteCookie(CONFIG.COOKIE_NAME);
    }

    // ═══════════════════════════════════════════════════════════════════
    //  GEO-DETECTION (test param -> cache -> optional CF -> IP -> timezone)
    // ═══════════════════════════════════════════════════════════════════
    function normalizeTestRegion(code) {
        if (!code) return null;
        if (['EU', 'EEA', 'UK', 'GB', 'GDPR'].includes(code)) {
            return { country: code === 'UK' ? 'GB' : (code === 'EU' || code === 'EEA' || code === 'GDPR' ? 'DE' : code), region: 'EU', source: 'test_param' };
        }
        if (['US', 'CA', 'CCPA', 'US-CA'].includes(code)) {
            return { country: 'US', region: 'US', source: 'test_param' };
        }
        if (['IN', 'INDIA', 'DPDP'].includes(code)) {
            return { country: 'IN', region: 'IN', source: 'test_param' };
        }
        if (['ROW', 'OTHER', 'GLOBAL'].includes(code)) {
            return { country: 'SG', region: 'ROW', source: 'test_param' };
        }
        // Raw 2-letter ISO code fallback
        if (/^[A-Z]{2}$/.test(code)) {
            return { country: code, region: classifyCountry(code), source: 'test_param' };
        }
        return null;
    }

    function classifyCountry(countryCode) {
        const cc = (countryCode || '').toUpperCase();
        if (STRICT_EU_COUNTRIES.has(cc)) return 'EU';
        if (cc === 'US') return 'US';
        if (cc === 'IN') return 'IN';
        return 'ROW';
    }

    function detectByTimezone() {
        let tz = '';
        try {
            tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        } catch (e) {}

        if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') {
            return { country: 'IN', region: 'IN', source: 'timezone' };
        }
        if (EU_TIMEZONES.has(tz) || (tz.startsWith('Europe/') && !EU_EXCLUDED_EUROPE_TZ.has(tz))) {
            return { country: null, region: 'EU', source: 'timezone' };
        }
        if (US_TIMEZONE_PREFIXES.some(p => tz === p || tz.startsWith(p))) {
            return { country: 'US', region: 'US', source: 'timezone' };
        }
        return { country: null, region: 'ROW', source: 'timezone' };
    }

    function fetchWithTimeout(url, timeoutMs) {
        const controller = typeof AbortController === 'function' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
        return fetch(url, {
            method: 'GET',
            cache: 'no-store',
            credentials: 'omit',
            signal: controller ? controller.signal : undefined,
        }).finally(() => {
            if (timer) clearTimeout(timer);
        });
    }

    function readGeoCache() {
        try {
            const raw = sessionStorage.getItem(CONFIG.GEO_CACHE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (parsed && parsed.region) return parsed;
        } catch (e) {}
        return null;
    }

    function writeGeoCache(geo) {
        try {
            sessionStorage.setItem(CONFIG.GEO_CACHE_KEY, JSON.stringify(geo));
        } catch (e) {}
    }

    async function detectGeo() {
        // 1. Test query parameter override
        const testGeo = normalizeTestRegion(rawTestRegion);
        if (testGeo) {
            state.testRegion = rawTestRegion;
            return testGeo;
        }

        // 2. Same-session cache (instant 0ms navigation between games)
        const cached = readGeoCache();
        if (cached) return cached;

        // 3. Optional Cloudflare edge trace (only when proxied via Cloudflare)
        if (CONFIG.ENABLE_CLOUDFLARE_TRACE) {
            try {
                const res = await fetchWithTimeout('/cdn-cgi/trace', CONFIG.GEO_TIMEOUT_MS);
                if (res.ok) {
                    const text = await res.text();
                    const match = text.match(/^loc=([A-Z]{2})$/m);
                    if (match && match[1]) {
                        const geo = {
                            country: match[1],
                            region: classifyCountry(match[1]),
                            source: 'cloudflare',
                        };
                        writeGeoCache(geo);
                        return geo;
                    }
                }
            } catch (e) {}
        }

        // 4. Lightweight IP lookup (no API key required)
        const endpoints = [
            { url: 'https://api.country.is/', parse: d => d && d.country },
            { url: 'https://get.geojs.io/v1/ip/country.json', parse: d => d && d.country },
        ];
        for (let i = 0; i < endpoints.length; i++) {
            try {
                const res = await fetchWithTimeout(endpoints[i].url, CONFIG.GEO_TIMEOUT_MS);
                if (!res.ok) continue;
                const data = await res.json();
                const cc = (endpoints[i].parse(data) || '').toUpperCase();
                if (/^[A-Z]{2}$/.test(cc)) {
                    const geo = {
                        country: cc,
                        region: classifyCountry(cc),
                        source: 'ip_lookup',
                    };
                    writeGeoCache(geo);
                    return geo;
                }
            } catch (e) {}
        }

        // 5. Fallback to device timezone
        const tzGeo = detectByTimezone();
        writeGeoCache(tzGeo);
        return tzGeo;
    }

    // ═══════════════════════════════════════════════════════════════════
    //  POLICY EVALUATION & SCRIPT GATING
    // ═══════════════════════════════════════════════════════════════════
    function computePolicy(region) {
        if (region === 'EU') {
            return { policyMode: 'opt_in', isStrictOptIn: true, showDpdpNotice: false };
        }
        if (region === 'IN' && CONFIG.ENABLE_INDIA_STRICT_OPT_IN) {
            return { policyMode: 'opt_in', isStrictOptIn: true, showDpdpNotice: true };
        }
        if (region === 'US') {
            return { policyMode: 'opt_out', isStrictOptIn: false, showDpdpNotice: false };
        }
        return { policyMode: 'allow', isStrictOptIn: false, showDpdpNotice: false };
    }

    function applyGoogleConsentMode() {
        const analyticsVal = state.analytics ? 'granted' : 'denied';
        const adVal = state.advertising ? 'granted' : 'denied';

        window['ga-disable-' + CONFIG.SCRIPTS.gaMeasurementId] = !state.analytics;
        window.gtag('consent', 'update', {
            analytics_storage: analyticsVal,
            ad_storage: adVal,
            ad_user_data: adVal,
            ad_personalization: adVal,
        });
        window.gtag('set', 'ads_data_redaction', !state.advertising);
    }

    function loadScriptOnce(id, src, attrs) {
        if (!src || loadedScripts.has(id) || document.getElementById(id)) return;
        loadedScripts.add(id);
        const s = document.createElement('script');
        s.id = id;
        s.src = src;
        s.async = true;
        if (attrs && typeof attrs === 'object') {
            Object.keys(attrs).forEach(k => s.setAttribute(k, attrs[k]));
        }
        document.head.appendChild(s);
    }

    function isLocalDevHost(hostname) {
        const h = String(hostname || '').toLowerCase();
        if (!h) return false;
        return (
            h === 'localhost' ||
            h === '::1' || h === '[::1]' ||
            h === '0.0.0.0' ||
            /^127\./.test(h) ||
            /^10\./.test(h) ||
            /^192\.168\./.test(h) ||
            /^172\.(1[6-9]|2\d|3[01])\./.test(h) ||
            /^169\.254\./.test(h) ||
            h.endsWith('.local') ||
            h.endsWith('.lan') ||
            h.endsWith('.home.arpa') ||
            /^[^.]+$/.test(h)
        );
    }

    function isDevEnvironment() {
        return (
            location.protocol === 'file:' ||
            isLocalDevHost(location.hostname) ||
            urlParams.get('dev') === 'true' ||
            document.cookie.includes('noads=true')
        );
    }

    function applyAllowedScripts() {
        // 1. Analytics scripts (Google Ads config + early diagnostics)
        if (state.analytics) {
            sendEarlyTelemetry();
        }

        // 2. Advertising scripts (Google AdSense, Google Ads tag, Adsterra units)
        if (state.advertising) {
            // Skip external ad network injection during local dev/preview so we don't fire fake impressions
            if (!isDevEnvironment()) {
                if (CONFIG.SCRIPTS.adsenseClient && !document.querySelector('script[src*="pagead2.googlesyndication.com"]')) {
                    loadScriptOnce(
                        'pmg-adsense-script',
                        'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(CONFIG.SCRIPTS.adsenseClient),
                        { crossorigin: 'anonymous', fetchpriority: 'low' }
                    );
                }

                if (CONFIG.SCRIPTS.googleAdsId) {
                    if (!googleAdsConfigured) {
                        googleAdsConfigured = true;
                        window.gtag('js', new Date());
                        window.gtag('config', CONFIG.SCRIPTS.googleAdsId);
                    }
                    loadScriptOnce(
                        'pmg-gtag-ads-script',
                        'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.SCRIPTS.googleAdsId)
                    );
                }

                // Adsterra Social Bar (only if explicitly enabled in CONFIG)
                if (CONFIG.SCRIPTS.adsterraSocialBarEnabled && CONFIG.SCRIPTS.adsterraSocialBarSrc) {
                    loadScriptOnce('pmg-adsterra-social-bar', CONFIG.SCRIPTS.adsterraSocialBarSrc);
                }

                // Adsterra Native Banner (only if URL configured and container exists on this page)
                const nativeEl = document.getElementById(CONFIG.SCRIPTS.adsterraNativeContainerId);
                if (nativeEl && CONFIG.SCRIPTS.adsterraNativeSrc) {
                    loadScriptOnce('pmg-adsterra-native', CONFIG.SCRIPTS.adsterraNativeSrc, { 'data-cfasync': 'false' });
                }
            }
        } else {
            teardownAdElements();
        }
    }

    function teardownAdElements() {
        const bottomAd = document.getElementById('bottom-ad');
        if (bottomAd) {
            bottomAd.innerHTML = '';
            bottomAd.dataset.loaded = '';
            bottomAd.remove();
        }
        const nativeEl = document.getElementById(CONFIG.SCRIPTS.adsterraNativeContainerId);
        if (nativeEl) {
            nativeEl.innerHTML = '';
        }
    }

    function sendEarlyTelemetry() {
        if (telemetrySent || !state.analytics || isDevEnvironment()) return;
        telemetrySent = true;

        const { supabaseCollectUrl, supabaseAnonKey } = CONFIG.SCRIPTS;
        if (!supabaseCollectUrl || !supabaseAnonKey) return;

        const buildPayload = (stage) => ({
            timestamp: new Date(Date.now() + 19800000).toISOString().replace('Z', '+05:30'),
            url: location.href,
            referrer: document.referrer,
            userAgent: navigator.userAgent,
            screen: { width: screen.width, height: screen.height },
            loadStage: stage,
            placement_id: urlParams.get('utm_content') || urlParams.get('placementid'),
        });

        const send = (stage) => {
            if (!state.analytics) return;
            try {
                fetch(supabaseCollectUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        apikey: supabaseAnonKey,
                        Authorization: 'Bearer ' + supabaseAnonKey,
                    },
                    body: JSON.stringify(buildPayload(stage)),
                    keepalive: true,
                }).catch(() => {});
            } catch (e) {}
        };

        send('pre-init');
        window.addEventListener('pagehide', () => {
            if (!window.FIREBASE_INITIALIZED && state.analytics) {
                send('early-exit');
            }
        });
    }

    function emitChange() {
        const snapshot = getState();
        applyGoogleConsentMode();
        applyAllowedScripts();

        changeCallbacks.slice().forEach(cb => {
            try { cb(snapshot); } catch (e) {}
        });

        try {
            window.dispatchEvent(new CustomEvent('pmg:consent-change', { detail: snapshot }));
        } catch (e) {}
    }

    function markReady() {
        state.resolved = true;
        const snapshot = getState();
        applyGoogleConsentMode();
        applyAllowedScripts();

        readyCallbacks.splice(0).forEach(cb => {
            try { cb(snapshot); } catch (e) {}
        });
        changeCallbacks.slice().forEach(cb => {
            try { cb(snapshot); } catch (e) {}
        });

        try {
            window.dispatchEvent(new CustomEvent('pmg:consent-ready', { detail: snapshot }));
            window.dispatchEvent(new CustomEvent('pmg:consent-change', { detail: snapshot }));
        } catch (e) {}
    }

    // ═══════════════════════════════════════════════════════════════════
    //  UI — ZERO-CLS, DARK APP-STORE STYLE, ACCESSIBLE, MOBILE-FRIENDLY
    // ═══════════════════════════════════════════════════════════════════
    function injectStyles() {
        if (stylesInjected || document.getElementById('pmg-consent-styles')) {
            stylesInjected = true;
            return;
        }
        stylesInjected = true;
        const style = document.createElement('style');
        style.id = 'pmg-consent-styles';
        style.textContent = `
            /* Footer privacy control buttons blend seamlessly with footer links */
            .pmg-footer-btn {
                background: none;
                border: none;
                padding: 0;
                margin: 0;
                font-family: inherit;
                font-size: 0.78rem;
                color: var(--as-text3, var(--pmg-secondary, #a0a0c0));
                cursor: pointer;
                text-decoration: none;
                transition: color 0.2s;
                line-height: inherit;
            }
            .pmg-footer-btn:hover,
            .pmg-footer-btn:focus-visible {
                color: var(--as-blue, var(--pmg-accent, #0a84ff));
                outline: none;
                text-decoration: underline;
            }

            /* Smart Consent Dialog (fixed overlay = zero CLS, CrazyGames/Poki style) */
            #pmg-consent-banner {
                position: fixed;
                left: 16px;
                right: 16px;
                bottom: calc(16px + env(safe-area-inset-bottom, 0px));
                z-index: 40000;
                max-width: 580px;
                margin: 0 auto;
                background: rgba(22, 24, 30, 0.97);
                backdrop-filter: saturate(180%) blur(22px);
                -webkit-backdrop-filter: saturate(180%) blur(22px);
                border: 1px solid rgba(255, 255, 255, 0.14);
                border-top: 2px solid rgba(10, 132, 255, 0.85);
                border-radius: 18px;
                padding: 16px 18px;
                color: #f5f5f7;
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif;
                box-shadow: 0 20px 56px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(10, 132, 255, 0.08);
                box-sizing: border-box;
                animation: pmgConsentSlideUp 0.28s cubic-bezier(0.22, 1, 0.36, 1);
            }
            @keyframes pmgConsentSlideUp {
                from { opacity: 0; transform: translateY(22px); }
                to   { opacity: 1; transform: translateY(0); }
            }
            .pmg-cb-handle {
                display: none;
                width: 36px;
                height: 4px;
                border-radius: 999px;
                background: rgba(255, 255, 255, 0.22);
                margin: 0 auto 12px;
            }
            .pmg-cb-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                margin-bottom: 6px;
                flex-wrap: wrap;
            }
            .pmg-cb-title-wrap {
                display: flex;
                align-items: center;
                gap: 9px;
                flex-wrap: wrap;
            }
            .pmg-cb-icon {
                width: 30px;
                height: 30px;
                border-radius: 9px;
                background: linear-gradient(135deg, rgba(10, 132, 255, 0.28), rgba(100, 210, 255, 0.18));
                border: 1px solid rgba(100, 210, 255, 0.3);
                display: inline-flex;
                align-items: center;
                justify-content: center;
                font-size: 0.98rem;
                flex-shrink: 0;
            }
            .pmg-cb-title {
                font-size: 1rem;
                font-weight: 700;
                color: #ffffff;
                margin: 0;
                letter-spacing: -0.25px;
            }
            .pmg-cb-preview-badge {
                font-size: 0.66rem;
                font-weight: 600;
                padding: 2px 7px;
                border-radius: 999px;
                background: rgba(10, 132, 255, 0.18);
                color: #64d2ff;
                border: 1px solid rgba(100, 210, 255, 0.35);
            }
            .pmg-cb-desc {
                font-size: 0.82rem;
                line-height: 1.46;
                color: rgba(235, 235, 245, 0.82);
                margin: 0 0 8px;
            }
            .pmg-cb-desc a {
                color: #64d2ff;
                text-decoration: underline;
            }
            .pmg-cb-trust {
                font-size: 0.72rem;
                font-weight: 500;
                color: rgba(235, 235, 245, 0.56);
                margin: 0 0 13px;
                display: flex;
                align-items: center;
                gap: 6px;
                flex-wrap: wrap;
            }
            .pmg-cb-trust-dot {
                width: 6px;
                height: 6px;
                border-radius: 50%;
                background: #30d158;
                display: inline-block;
                flex-shrink: 0;
            }
            .pmg-dpdp-box {
                background: rgba(255, 255, 255, 0.05);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 10px;
                padding: 10px 12px;
                margin-bottom: 12px;
                font-size: 0.76rem;
                line-height: 1.45;
                color: rgba(235, 235, 245, 0.85);
            }
            .pmg-dpdp-box strong {
                color: #ffffff;
                display: block;
                margin-bottom: 4px;
                font-size: 0.78rem;
            }
            .pmg-dpdp-box ul {
                margin: 0;
                padding-left: 16px;
            }
            .pmg-dpdp-box li {
                margin-bottom: 3px;
            }
            .pmg-lang-select {
                background: #2c2c2e;
                color: #ffffff;
                border: 1px solid rgba(255, 255, 255, 0.18);
                border-radius: 8px;
                padding: 4px 8px;
                font-size: 0.75rem;
                font-family: inherit;
                cursor: pointer;
            }
            .pmg-cb-actions {
                display: grid;
                grid-template-columns: 1fr 0.9fr 1.15fr;
                grid-template-areas: "reject manage accept";
                gap: 8px;
            }
            #pmg-cb-reject { grid-area: reject; }
            #pmg-cb-manage { grid-area: manage; }
            #pmg-cb-accept { grid-area: accept; }

            /* Clean, touch-friendly buttons (42-46px targets) */
            .pmg-cbtn {
                min-height: 42px;
                padding: 8px 12px;
                border-radius: 11px;
                border: 1px solid rgba(255, 255, 255, 0.18);
                background: rgba(255, 255, 255, 0.08);
                color: #f5f5f7;
                font-family: inherit;
                font-size: 0.82rem;
                font-weight: 600;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                text-align: center;
                transition: background 0.15s, border-color 0.15s, transform 0.1s, box-shadow 0.15s;
                white-space: nowrap;
                -webkit-tap-highlight-color: transparent;
            }
            .pmg-cbtn:hover,
            .pmg-cbtn:focus-visible {
                background: rgba(255, 255, 255, 0.14);
                border-color: #64d2ff;
                outline: none;
            }
            .pmg-cbtn:active {
                transform: scale(0.98);
            }
            .pmg-cbtn-primary {
                background: linear-gradient(135deg, #0a84ff, #0066cc);
                border-color: rgba(100, 210, 255, 0.45);
                color: #ffffff;
                font-weight: 700;
                box-shadow: 0 4px 14px rgba(10, 132, 255, 0.35);
            }
            .pmg-cbtn-primary:hover,
            .pmg-cbtn-primary:focus-visible {
                background: linear-gradient(135deg, #1a8fff, #0a74e6);
                border-color: #64d2ff;
                box-shadow: 0 6px 18px rgba(10, 132, 255, 0.48);
            }
            .pmg-cbtn-accent {
                border-color: rgba(10, 132, 255, 0.65);
                background: rgba(10, 132, 255, 0.22);
            }
            .pmg-cbtn-accent:hover,
            .pmg-cbtn-accent:focus-visible {
                background: rgba(10, 132, 255, 0.34);
                border-color: #64d2ff;
            }

            /* Modal overlay */
            #pmg-consent-modal-backdrop {
                position: fixed;
                inset: 0;
                z-index: 40010;
                background: rgba(0, 0, 0, 0.72);
                backdrop-filter: blur(6px);
                -webkit-backdrop-filter: blur(6px);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 16px;
                box-sizing: border-box;
                animation: pmgConsentFadeIn 0.18s ease-out;
            }
            @keyframes pmgConsentFadeIn {
                from { opacity: 0; }
                to   { opacity: 1; }
            }
            .pmg-cm-dialog {
                width: 100%;
                max-width: 500px;
                max-height: 90vh;
                overflow-y: auto;
                background: #1c1c1e;
                border: 1px solid rgba(255, 255, 255, 0.14);
                border-radius: 18px;
                padding: 20px;
                color: #f5f5f7;
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif;
                box-shadow: 0 24px 64px rgba(0, 0, 0, 0.75);
                box-sizing: border-box;
            }
            .pmg-cm-top {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                margin-bottom: 10px;
            }
            .pmg-cm-top h2 {
                margin: 0;
                font-size: 1.08rem;
                font-weight: 700;
                color: #ffffff;
                letter-spacing: -0.25px;
            }
            .pmg-cm-close {
                width: 30px;
                height: 30px;
                border-radius: 50%;
                border: 1px solid rgba(255, 255, 255, 0.14);
                background: #2c2c2e;
                color: #ebebf5;
                font-size: 1.1rem;
                line-height: 1;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }
            .pmg-cm-close:hover {
                background: #3a3a3c;
            }
            .pmg-cm-intro {
                font-size: 0.82rem;
                line-height: 1.48;
                color: rgba(235, 235, 245, 0.78);
                margin: 0 0 14px;
            }
            .pmg-cm-gpc {
                background: rgba(48, 209, 88, 0.14);
                border: 1px solid rgba(48, 209, 88, 0.35);
                color: #7ee79b;
                font-size: 0.78rem;
                line-height: 1.4;
                padding: 10px 12px;
                border-radius: 10px;
                margin-bottom: 12px;
            }
            .pmg-cm-item {
                background: #2c2c2e;
                border: 1px solid rgba(255, 255, 255, 0.08);
                border-radius: 12px;
                padding: 12px 14px;
                margin-bottom: 10px;
            }
            .pmg-cm-item-head {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                margin-bottom: 4px;
            }
            .pmg-cm-item-title {
                font-size: 0.88rem;
                font-weight: 600;
                color: #ffffff;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .pmg-cm-badge {
                font-size: 0.66rem;
                font-weight: 600;
                color: #30d158;
                background: rgba(48, 209, 88, 0.15);
                padding: 2px 7px;
                border-radius: 999px;
            }
            .pmg-cm-item-desc {
                margin: 0;
                font-size: 0.78rem;
                line-height: 1.42;
                color: rgba(235, 235, 245, 0.72);
            }
            /* iOS-style toggle switch */
            .pmg-switch {
                position: relative;
                display: inline-block;
                width: 44px;
                height: 26px;
                flex-shrink: 0;
            }
            .pmg-switch input {
                opacity: 0;
                width: 0;
                height: 0;
            }
            .pmg-slider {
                position: absolute;
                cursor: pointer;
                inset: 0;
                background: #48484a;
                border-radius: 999px;
                transition: background 0.18s;
            }
            .pmg-slider::before {
                content: '';
                position: absolute;
                width: 20px;
                height: 20px;
                left: 3px;
                top: 3px;
                background: #ffffff;
                border-radius: 50%;
                transition: transform 0.18s;
                box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
            }
            .pmg-switch input:checked + .pmg-slider {
                background: #0a84ff;
            }
            .pmg-switch input:checked + .pmg-slider::before {
                transform: translateX(18px);
            }
            .pmg-switch input:disabled + .pmg-slider {
                background: #30d158;
                opacity: 0.75;
                cursor: not-allowed;
            }
            .pmg-switch input:focus-visible + .pmg-slider {
                outline: 2px solid #64d2ff;
                outline-offset: 2px;
            }
            .pmg-cm-actions {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 8px;
                margin-top: 14px;
            }
            .pmg-cm-actions.two-col {
                grid-template-columns: repeat(2, 1fr);
            }
            .pmg-cm-footer {
                margin-top: 12px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                font-size: 0.74rem;
                color: rgba(235, 235, 245, 0.6);
                gap: 10px;
                flex-wrap: wrap;
            }
            .pmg-cm-footer a {
                color: #64d2ff;
                text-decoration: underline;
            }

            /* Optional light theme support if a page explicitly sets data-theme="light" or .light-theme */
            [data-theme="light"] #pmg-consent-banner,
            body.light-theme #pmg-consent-banner,
            [data-theme="light"] .pmg-cm-dialog,
            body.light-theme .pmg-cm-dialog {
                background: rgba(255, 255, 255, 0.98);
                color: #1c1c1e;
                border-color: rgba(0, 0, 0, 0.12);
            }
            [data-theme="light"] .pmg-cb-title,
            body.light-theme .pmg-cb-title,
            [data-theme="light"] .pmg-cm-top h2,
            body.light-theme .pmg-cm-top h2,
            [data-theme="light"] .pmg-cm-item-title,
            body.light-theme .pmg-cm-item-title {
                color: #111111;
            }
            [data-theme="light"] .pmg-cb-desc,
            body.light-theme .pmg-cb-desc,
            [data-theme="light"] .pmg-cm-intro,
            body.light-theme .pmg-cm-intro,
            [data-theme="light"] .pmg-cm-item-desc,
            body.light-theme .pmg-cm-item-desc {
                color: #48484a;
            }
            [data-theme="light"] .pmg-cm-item,
            body.light-theme .pmg-cm-item,
            [data-theme="light"] .pmg-cbtn,
            body.light-theme .pmg-cbtn {
                background: #f2f2f7;
                color: #1c1c1e;
                border-color: rgba(0, 0, 0, 0.15);
            }

            @media (max-width: 560px) {
                /* Native bottom-sheet layout on phones */
                #pmg-consent-banner {
                    left: 0;
                    right: 0;
                    bottom: 0;
                    max-width: none;
                    border-radius: 20px 20px 0 0;
                    border-left: none;
                    border-right: none;
                    border-bottom: none;
                    padding: 10px 16px calc(16px + env(safe-area-inset-bottom, 0px));
                }
                .pmg-cb-handle {
                    display: block;
                }
                .pmg-cb-title {
                    font-size: 0.96rem;
                }
                .pmg-cb-desc {
                    font-size: 0.8rem;
                    margin-bottom: 7px;
                }
                .pmg-cb-trust {
                    font-size: 0.7rem;
                    margin-bottom: 11px;
                }
                /* Primary thumb-friendly Accept button full width; Reject + Preferences clearly side-by-side */
                .pmg-cb-actions {
                    grid-template-columns: 1fr 1fr;
                    grid-template-areas:
                        "accept accept"
                        "reject manage";
                    gap: 8px;
                }
                #pmg-cb-accept {
                    min-height: 46px;
                    font-size: 0.9rem;
                }
                #pmg-cb-reject,
                #pmg-cb-manage {
                    min-height: 42px;
                    font-size: 0.76rem;
                    white-space: normal;
                    line-height: 1.15;
                }
                .pmg-cm-dialog {
                    border-radius: 20px 20px 0 0;
                    padding: 18px 16px calc(18px + env(safe-area-inset-bottom, 0px));
                }
                #pmg-consent-modal-backdrop {
                    align-items: flex-end;
                    padding: 0;
                }
                .pmg-cm-actions {
                    grid-template-columns: 1fr 1fr;
                }
                .pmg-cm-actions #pmg-cm-accept {
                    grid-column: 1 / -1;
                    order: -1;
                    min-height: 46px;
                }
                .pmg-cm-actions.two-col {
                    grid-template-columns: 1fr;
                }
                .pmg-cbtn {
                    width: 100%;
                }
            }
        `;
        document.head.appendChild(style);
    }

    function buildDpdpNoticeHTML() {
        return `
            <div class="pmg-dpdp-box">
                <strong>${t('dpdpHeading')}</strong>
                <ul>
                    <li>${t('dpdpWho')}</li>
                    <li>${t('dpdpWhat')}</li>
                    <li>${t('dpdpPurpose')}</li>
                    <li>${t('dpdpWithdraw')}</li>
                </ul>
            </div>
        `;
    }

    function buildLangSelectHTML() {
        return `
            <select class="pmg-lang-select" id="pmg-lang-select" aria-label="${t('langLabel')}">
                <option value="en"${activeLang === 'en' ? ' selected' : ''}>English</option>
                <option value="hi"${activeLang === 'hi' ? ' selected' : ''}>हिन्दी</option>
                <option value="ta"${activeLang === 'ta' ? ' selected' : ''}>தமிழ்</option>
                <option value="te"${activeLang === 'te' ? ' selected' : ''}>తెలుగు</option>
            </select>
        `;
    }

    function removeBanner() {
        const el = document.getElementById('pmg-consent-banner');
        if (el) el.remove();
    }

    function removeModal() {
        const el = document.getElementById('pmg-consent-modal-backdrop');
        if (el) el.remove();
        document.removeEventListener('keydown', onModalKeydown);
        if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
            try { lastFocusedEl.focus(); } catch (e) {}
            lastFocusedEl = null;
        }
    }

    function onModalKeydown(e) {
        if (e.key === 'Escape') {
            removeModal();
        }
    }

    function showBanner() {
        if (IS_IFRAME || !document.body) return;
        injectStyles();
        removeBanner();

        const previewBadge = state.testRegion
            ? `<span class="pmg-cb-preview-badge">${t('previewPrefix')}: ${state.region}</span>`
            : '';

        const banner = document.createElement('div');
        banner.id = 'pmg-consent-banner';
        banner.setAttribute('role', 'dialog');
        banner.setAttribute('aria-modal', 'false');
        banner.setAttribute('aria-label', t('bannerTitle'));

        banner.innerHTML = `
            <div class="pmg-cb-handle" aria-hidden="true"></div>
            <div class="pmg-cb-header">
                <div class="pmg-cb-title-wrap">
                    <span class="pmg-cb-icon" aria-hidden="true">🎮</span>
                    <h2 class="pmg-cb-title">${t('bannerTitle')}</h2>
                    ${previewBadge}
                </div>
                ${state.showDpdpNotice ? buildLangSelectHTML() : ''}
            </div>
            <p class="pmg-cb-desc">
                ${t('bannerDesc')}
                <a href="${PRIVACY_URL}">${t('privacyLink')}</a>
            </p>
            <div class="pmg-cb-trust">
                <span class="pmg-cb-trust-dot" aria-hidden="true"></span>
                <span>${t('trustNote')}</span>
            </div>
            ${state.showDpdpNotice ? buildDpdpNoticeHTML() : ''}
            <div class="pmg-cb-actions">
                <button type="button" class="pmg-cbtn" id="pmg-cb-reject">${t('rejectBtn')}</button>
                <button type="button" class="pmg-cbtn" id="pmg-cb-manage">${t('manageBtn')}</button>
                <button type="button" class="pmg-cbtn pmg-cbtn-primary" id="pmg-cb-accept">${t('acceptBtn')}</button>
            </div>
        `;

        document.body.appendChild(banner);

        banner.querySelector('#pmg-cb-reject').addEventListener('click', () => {
            rejectAll();
        });
        banner.querySelector('#pmg-cb-manage').addEventListener('click', () => {
            openPreferences();
        });
        banner.querySelector('#pmg-cb-accept').addEventListener('click', () => {
            acceptAll();
        });

        const langSel = banner.querySelector('#pmg-lang-select');
        if (langSel) {
            langSel.addEventListener('change', (e) => {
                activeLang = e.target.value;
                showBanner();
            });
        }
    }

    function openPreferences(mode) {
        if (IS_IFRAME) {
            try {
                if (window.top && window.top.PMGConsent && window.top.PMGConsent !== window.PMGConsent) {
                    window.top.PMGConsent.openPreferences(mode);
                    return;
                }
            } catch (e) {}
        }
        injectStyles();
        if (!document.body) return;

        lastFocusedEl = document.activeElement;
        removeModal();

        const isChoicesMode = mode === 'choices';

        // In strict opt-in regions with no choice yet, toggles MUST start OFF
        const analyticsChecked = state.hasChoice ? state.analytics : (state.isStrictOptIn ? false : state.analytics);
        const adsChecked = state.hasChoice ? state.advertising : (state.isStrictOptIn ? false : state.advertising);

        const backdrop = document.createElement('div');
        backdrop.id = 'pmg-consent-modal-backdrop';
        backdrop.setAttribute('role', 'dialog');
        backdrop.setAttribute('aria-modal', 'true');
        backdrop.setAttribute('aria-label', isChoicesMode ? t('choicesTitle') : t('modalTitle'));

        const gpcBanner = state.gpcActive
            ? `<div class="pmg-cm-gpc">${t('gpcActive')}</div>`
            : '';

        const headerLang = state.showDpdpNotice ? buildLangSelectHTML() : '';

        backdrop.innerHTML = `
            <div class="pmg-cm-dialog">
                <div class="pmg-cm-top">
                    <h2>${isChoicesMode ? t('choicesTitle') : t('modalTitle')}</h2>
                    <div style="display:flex;align-items:center;gap:8px;">
                        ${headerLang}
                        <button type="button" class="pmg-cm-close" id="pmg-cm-close" aria-label="${t('closeLabel')}">&times;</button>
                    </div>
                </div>
                <p class="pmg-cm-intro">${isChoicesMode ? t('choicesDesc') : t('modalIntro')}</p>
                ${gpcBanner}
                ${state.showDpdpNotice ? buildDpdpNoticeHTML() : ''}

                <div class="pmg-cm-item">
                    <div class="pmg-cm-item-head">
                        <div class="pmg-cm-item-title">
                            <span>${t('necessaryTitle')}</span>
                            <span class="pmg-cm-badge">${t('necessaryBadge')}</span>
                        </div>
                        <label class="pmg-switch" aria-label="${t('necessaryTitle')}">
                            <input type="checkbox" checked disabled>
                            <span class="pmg-slider"></span>
                        </label>
                    </div>
                    <p class="pmg-cm-item-desc">${t('necessaryDesc')}</p>
                </div>

                <div class="pmg-cm-item">
                    <div class="pmg-cm-item-head">
                        <span class="pmg-cm-item-title">${t('analyticsTitle')}</span>
                        <label class="pmg-switch" aria-label="${t('analyticsTitle')}">
                            <input type="checkbox" id="pmg-toggle-analytics"${analyticsChecked ? ' checked' : ''}>
                            <span class="pmg-slider"></span>
                        </label>
                    </div>
                    <p class="pmg-cm-item-desc">${t('analyticsDesc')}</p>
                </div>

                <div class="pmg-cm-item">
                    <div class="pmg-cm-item-head">
                        <span class="pmg-cm-item-title">${t('adsTitle')}</span>
                        <label class="pmg-switch" aria-label="${t('adsTitle')}">
                            <input type="checkbox" id="pmg-toggle-ads"${adsChecked ? ' checked' : ''}>
                            <span class="pmg-slider"></span>
                        </label>
                    </div>
                    <p class="pmg-cm-item-desc">${t('adsDesc')}</p>
                </div>

                ${isChoicesMode ? `
                    <div class="pmg-cm-actions two-col">
                        <button type="button" class="pmg-cbtn" id="pmg-cm-optout-ads">${t('choicesOptOutBtn')}</button>
                        <button type="button" class="pmg-cbtn pmg-cbtn-primary" id="pmg-cm-save">${t('choicesSaveBtn')}</button>
                    </div>
                ` : `
                    <div class="pmg-cm-actions">
                        <button type="button" class="pmg-cbtn" id="pmg-cm-reject">${t('rejectBtn')}</button>
                        <button type="button" class="pmg-cbtn pmg-cbtn-accent" id="pmg-cm-save">${t('saveBtn')}</button>
                        <button type="button" class="pmg-cbtn pmg-cbtn-primary" id="pmg-cm-accept">${t('acceptBtn')}</button>
                    </div>
                `}

                <div class="pmg-cm-footer">
                    <a href="${PRIVACY_URL}">${t('privacyLink')}</a>
                </div>
            </div>
        `;

        document.body.appendChild(backdrop);
        document.addEventListener('keydown', onModalKeydown);

        const closeBtn = backdrop.querySelector('#pmg-cm-close');
        closeBtn.focus();
        closeBtn.addEventListener('click', removeModal);
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) removeModal();
        });

        const langSel = backdrop.querySelector('#pmg-lang-select');
        if (langSel) {
            langSel.addEventListener('change', (e) => {
                activeLang = e.target.value;
                openPreferences(mode);
            });
        }

        const saveBtn = backdrop.querySelector('#pmg-cm-save');
        saveBtn.addEventListener('click', () => {
            const analytics = !!backdrop.querySelector('#pmg-toggle-analytics').checked;
            const advertising = !!backdrop.querySelector('#pmg-toggle-ads').checked;
            savePreferences({ analytics, advertising });
        });

        const rejectBtn = backdrop.querySelector('#pmg-cm-reject');
        if (rejectBtn) rejectBtn.addEventListener('click', rejectAll);

        const acceptBtn = backdrop.querySelector('#pmg-cm-accept');
        if (acceptBtn) acceptBtn.addEventListener('click', acceptAll);

        const optOutAdsBtn = backdrop.querySelector('#pmg-cm-optout-ads');
        if (optOutAdsBtn) {
            optOutAdsBtn.addEventListener('click', () => {
                const analytics = !!backdrop.querySelector('#pmg-toggle-analytics').checked;
                savePreferences({ analytics, advertising: false });
            });
        }
    }

    function openPrivacyChoices() {
        openPreferences('choices');
    }

    // ═══════════════════════════════════════════════════════════════════
    //  PUBLIC ACTIONS
    // ═══════════════════════════════════════════════════════════════════
    function acceptAll() {
        const record = saveStoredConsent(true, true, 'accept_all');
        state.analytics = true;
        state.advertising = true;
        state.hasChoice = true;
        state.consent = record;
        removeBanner();
        removeModal();
        emitChange();
    }

    function rejectAll() {
        const record = saveStoredConsent(false, false, 'reject_all');
        state.analytics = false;
        state.advertising = false;
        state.hasChoice = true;
        state.consent = record;
        removeBanner();
        removeModal();
        emitChange();
    }

    function savePreferences(prefs) {
        const analytics = !!(prefs && prefs.analytics);
        const advertising = !!(prefs && prefs.advertising);
        const record = saveStoredConsent(analytics, advertising, 'custom');
        state.analytics = analytics;
        state.advertising = advertising;
        state.hasChoice = true;
        state.consent = record;
        removeBanner();
        removeModal();
        emitChange();
    }

    function reset() {
        clearStoredConsent();
        state.hasChoice = false;
        state.consent = null;
        const policy = computePolicy(state.region);
        if (policy.isStrictOptIn) {
            state.analytics = false;
            state.advertising = false;
            showBanner();
        } else if (state.region === 'US' && state.gpcActive) {
            state.analytics = true;
            state.advertising = false;
        } else {
            state.analytics = true;
            state.advertising = true;
        }
        emitChange();
    }

    function getState() {
        return {
            resolved: state.resolved,
            country: state.country,
            region: state.region,
            policyMode: state.policyMode,
            isStrictOptIn: state.isStrictOptIn,
            showDpdpNotice: state.showDpdpNotice,
            gpcActive: state.gpcActive,
            analytics: state.analytics,
            advertising: state.advertising,
            hasChoice: state.hasChoice,
            consent: state.consent,
            testRegion: state.testRegion,
            geoSource: state.geoSource,
            indiaStrictOptInEnabled: CONFIG.ENABLE_INDIA_STRICT_OPT_IN,
        };
    }

    function onReady(cb) {
        if (typeof cb !== 'function') return;
        if (state.resolved) {
            try { cb(getState()); } catch (e) {}
        } else {
            readyCallbacks.push(cb);
        }
    }

    function onChange(cb) {
        if (typeof cb !== 'function') return;
        changeCallbacks.push(cb);
        if (state.resolved) {
            try { cb(getState()); } catch (e) {}
        }
    }

    // Footer link delegation (works for any button/link with data-pmg-consent attribute)
    document.addEventListener('click', (e) => {
        const trigger = e.target && e.target.closest ? e.target.closest('[data-pmg-consent]') : null;
        if (!trigger) return;
        const action = trigger.getAttribute('data-pmg-consent');
        if (action === 'preferences') {
            e.preventDefault();
            openPreferences();
        } else if (action === 'choices') {
            e.preventDefault();
            openPrivacyChoices();
        }
    });

    // Cross-tab / parent-to-iframe live sync via storage event
    window.addEventListener('storage', (e) => {
        if (e.key !== CONFIG.STORAGE_KEY) return;
        const stored = loadStoredConsent();
        if (stored) {
            state.analytics = !!stored.analytics;
            state.advertising = !!stored.advertising;
            state.hasChoice = true;
            state.consent = stored;
            removeBanner();
            emitChange();
        }
    });

    // Safe no-op analytics stubs so games never error when analytics are blocked
    if (typeof window.trackGameEvent !== 'function') {
        window.trackGameEvent = function () {};
    }
    if (typeof window.trackAdImpression !== 'function') {
        window.trackAdImpression = function () {};
    }

    // ═══════════════════════════════════════════════════════════════════
    //  INITIALIZATION
    // ═══════════════════════════════════════════════════════════════════
    async function init() {
        injectStyles();

        const stored = loadStoredConsent();
        const geo = await detectGeo();

        state.country = geo.country;
        state.region = geo.region;
        state.geoSource = geo.source;

        const policy = computePolicy(state.region);
        state.policyMode = policy.policyMode;
        state.isStrictOptIn = policy.isStrictOptIn;
        state.showDpdpNotice = policy.showDpdpNotice;

        // Determine effective analytics & advertising flags
        if (stored && !state.testRegion) {
            // Returning visitor: honor saved preference immediately
            state.hasChoice = true;
            state.consent = stored;
            state.analytics = !!stored.analytics;
            // Respect GPC in US even if user never explicitly opted out
            state.advertising = (state.region === 'US' && state.gpcActive)
                ? false
                : !!stored.advertising;
        } else if (stored && state.testRegion && stored.region === state.region) {
            state.hasChoice = true;
            state.consent = stored;
            state.analytics = !!stored.analytics;
            state.advertising = (state.region === 'US' && state.gpcActive)
                ? false
                : !!stored.advertising;
        } else if (state.isStrictOptIn) {
            // EU / UK / EEA / CH (and India when ENABLE_INDIA_STRICT_OPT_IN = true)
            // Block everything until explicit user choice
            state.hasChoice = false;
            state.analytics = false;
            state.advertising = false;
        } else if (state.region === 'US') {
            // US / California (CCPA/CPRA): allow by default, no popup, honor GPC
            state.hasChoice = false;
            state.analytics = true;
            state.advertising = !state.gpcActive;
        } else {
            // All other regions (+ India while ENABLE_INDIA_STRICT_OPT_IN = false)
            state.hasChoice = false;
            state.analytics = true;
            state.advertising = true;
        }

        const shouldShowBanner = state.isStrictOptIn && !state.hasChoice && !IS_IFRAME;

        markReady();

        if (shouldShowBanner) {
            if (document.body) {
                showBanner();
            } else {
                document.addEventListener('DOMContentLoaded', showBanner, { once: true });
            }
        }
    }

    // ═══════════════════════════════════════════════════════════════════
    //  EXPOSE PUBLIC API
    // ═══════════════════════════════════════════════════════════════════
    window.PMGConsent = {
        __initialized: true,
        config: CONFIG,
        ready: onReady,
        onChange: onChange,
        getState: getState,
        canLoadAnalytics: () => state.resolved && state.analytics,
        canLoadAds: () => state.resolved && state.advertising,
        openPreferences: () => openPreferences('preferences'),
        openPrivacyChoices: openPrivacyChoices,
        acceptAll: acceptAll,
        rejectAll: rejectAll,
        savePreferences: savePreferences,
        reset: reset,
        loadScriptOnce: loadScriptOnce,
        sendEarlyTelemetry: sendEarlyTelemetry,
    };

    init();
})();
