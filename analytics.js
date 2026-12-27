// PlayMixGames — Consent-Gated Firebase Analytics (GA4) & FCM Module
// Dynamically imports Firebase SDKs ONLY after consent is granted via PMGConsent.
// When rejected/opted-out (e.g., EU before opt-in), zero Firebase bundles are downloaded.

const firebaseConfig = {
    apiKey: "AIzaSyAZbf-2WaiNXZqA6t1eLQ2kT1BknB5euiA",
    authDomain: "stack3d-70a5d.firebaseapp.com",
    projectId: "stack3d-70a5d",
    storageBucket: "stack3d-70a5d.firebasestorage.app",
    messagingSenderId: "186332003818",
    appId: "1:186332003818:web:12b7cfca540053fa730693",
    measurementId: "G-CPN66STY2S"
};

let _initialized = false;
let _initializing = false;
let _analytics = null;
let _logEvent = null;
let _analyticsAllowed = false;

function hasLegacyConsentAllow() {
    // If consentManager.js is not loaded on a legacy game page, still honor any saved opt-out
    try {
        const raw = localStorage.getItem('pmg_consent');
        if (!raw) return true;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.analytics === 'boolean') {
            return parsed.analytics;
        }
    } catch (e) {}
    return true;
}

// Always expose safe global stubs so games never throw when analytics are blocked
window.trackGameEvent = function (eventName, eventParams) {
    if (!_analyticsAllowed || !_analytics || !_logEvent) return;
    try {
        _logEvent(_analytics, eventName, eventParams);
        console.log("📊 Analytics Event:", eventName, eventParams);
    } catch (e) {
        console.warn("Analytics Error:", e);
    }
};

window.trackAdImpression = function (type) {
    if (!_analyticsAllowed || !window.trackGameEvent) return;
    window.trackGameEvent(`ad_${type}_impression`, {
        page: location.pathname
    });
};

async function initFirebase() {
    if (_initialized || _initializing) return;
    _initializing = true;

    try {
        const [
            { initializeApp },
            { getAnalytics, logEvent, setUserProperties, setAnalyticsCollectionEnabled },
            { getMessaging, getToken, onMessage }
        ] = await Promise.all([
            import("https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js"),
            import("https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js"),
            import("https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging.js"),
        ]);

        // Re-check consent in case user rejected while SDKs were downloading
        if (!_analyticsAllowed) {
            _initializing = false;
            return;
        }

        const app = initializeApp(firebaseConfig);
        const analytics = getAnalytics(app);
        setAnalyticsCollectionEnabled(analytics, true);

        _analytics = analytics;
        _logEvent = logEvent;
        _initialized = true;
        window.FIREBASE_INITIALIZED = true;
        window.__pmgSetAnalyticsEnabled = (enabled) => {
            try {
                setAnalyticsCollectionEnabled(analytics, !!enabled);
            } catch (e) {}
        };

        console.log("Firebase Analytics Initialized");

        // Set User Property
        setUserProperties(analytics, { app_version: window.APP_VERSION });

        // --- Firebase Cloud Messaging (Push Notifications) ---
        try {
            const messaging = getMessaging(app);

            async function requestPermission() {
                if (!_analyticsAllowed) return;
                console.log('Requesting permission...');
                try {
                    const permission = await Notification.requestPermission();
                    if (permission === 'granted') {
                        console.log('Notification permission granted.');
                        const token = await getToken(messaging, {
                            vapidKey: 'BIUOxmUqsiKTKdr0dvEpN2ae9AMwtYhrvtGRqfUPR1b7KmisvVFuZzZepSsgDwkhaeINFAFAqUygkSTQ_WImsHs'
                        });
                        if (token) {
                            console.log('FCM Token:', token);
                            logEvent(analytics, "fcm_token_generated", { token_id: "generated" });
                        } else {
                            console.log('No registration token available. Request permission to generate one.');
                        }
                    } else {
                        console.log('Unable to get permission to notify.');
                    }
                } catch (err) {
                    console.log('An error occurred while retrieving token. ', err);
                }
            }

            // Handle foreground messages — show a non-blocking toast instead of alert()
            onMessage(messaging, (payload) => {
                console.log('Message received. ', payload);
                const toast = document.createElement('div');
                toast.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#1a1a2e;color:#fff;padding:12px 20px;border-radius:12px;font-size:0.9rem;z-index:99999;box-shadow:0 4px 20px rgba(0,0,0,0.4);';
                toast.textContent = `📢 ${payload?.notification?.title || ''}: ${payload?.notification?.body || ''}`;
                document.body.appendChild(toast);
                setTimeout(() => toast.remove(), 5000);
            });

            if (!window.PMG_DISABLE_FCM_AUTOPROMPT) {
                // Request permission on interaction only when the page has not opted out.
                let _notifRequested = false;
                function requestPermissionOnInteraction() {
                    if (!_analyticsAllowed || _notifRequested || typeof Notification === 'undefined' || Notification.permission !== 'default') return;
                    _notifRequested = true;
                    requestPermission();
                    document.removeEventListener('click', requestPermissionOnInteraction);
                    document.removeEventListener('scroll', requestPermissionOnInteraction);
                    document.removeEventListener('keydown', requestPermissionOnInteraction);
                }
                document.addEventListener('click', requestPermissionOnInteraction, { once: true, passive: true });
                document.addEventListener('scroll', requestPermissionOnInteraction, { once: true, passive: true });
                document.addEventListener('keydown', requestPermissionOnInteraction, { once: true, passive: true });
            }
        } catch (fcmErr) {
            console.warn('FCM unavailable:', fcmErr);
        }
    } catch (err) {
        _initializing = false;
        console.warn("Firebase initialization skipped/failed:", err);
    }
}

function handleConsentState(consentState) {
    const allowed = !!(consentState && consentState.analytics);
    _analyticsAllowed = allowed;

    if (typeof window.__pmgSetAnalyticsEnabled === 'function') {
        window.__pmgSetAnalyticsEnabled(allowed);
    }

    if (allowed) {
        initFirebase();
    } else {
        window.FIREBASE_INITIALIZED = false;
    }
}

// Wire into PMGConsent (self or same-origin parent frame) if present; otherwise honor saved pmg_consent
let _consentApi = window.PMGConsent;
if (!_consentApi) {
    try {
        if (window.top && window.top.PMGConsent) _consentApi = window.top.PMGConsent;
    } catch (e) {}
}

if (_consentApi && typeof _consentApi.onChange === 'function') {
    _consentApi.onChange(handleConsentState);
} else if (hasLegacyConsentAllow()) {
    _analyticsAllowed = true;
    initFirebase();
} else {
    window.FIREBASE_INITIALIZED = false;
}
