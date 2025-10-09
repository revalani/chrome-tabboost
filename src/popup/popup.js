document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const isEnabled = document.getElementById('isEnabled');
    const mainInterval = document.getElementById('mainInterval');
    const forceRefreshEnabled = document.getElementById('forceRefreshEnabled');
    const delayOptions = document.getElementById('delayOptions');
    const delayRefreshEnabled = document.getElementById('delayRefreshEnabled');
    const delayIntervalGroup = document.getElementById('delayIntervalGroup');

    const powerBiEnabled = document.getElementById('powerBiEnabled');
    const powerBiDetails = document.getElementById('powerBiDetails');
    const powerBiOptions = document.getElementById('powerBiOptions');

    const fullscreenDetails = document.getElementById('fullscreenDetails');

    const allCheckboxes = [
        'powerBiEnabled', 'topBar', 'reportMenu', 'reportPages', 'filterPane', 'statusBar',
        'chromeless', 'navContentPaneEnabled', 'allWindows'
    ];

    // --- Functions ---

    function saveOptions() {
        const settings = {
            isEnabled: isEnabled.checked,
            mainInterval: parseInt(mainInterval.value, 10) || 10,
            forceRefreshEnabled: forceRefreshEnabled.checked,
            delayRefreshEnabled: delayRefreshEnabled.checked,
            delayInterval: parseInt(document.getElementById('delayInterval').value, 10) || 1800,
            powerBiDetailsOpen: powerBiDetails.open,
            fullscreenDetailsOpen: fullscreenDetails.open
        };

        allCheckboxes.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                settings[id] = element.checked;
            }
        });

        chrome.storage.sync.set(settings, () => {
            chrome.tabs.query({ active: true, url: '*://app.powerbi.com/*' }, (tabs) => {
                if (tabs.length > 0) {
                    chrome.tabs.sendMessage(tabs[0].id, { action: 'updatePowerBiStyles' });
                }
            });
        });
    }

    function restoreOptions() {
        const defaultSettings = {
            isEnabled: false,
            mainInterval: 10,
            forceRefreshEnabled: false,
            delayRefreshEnabled: false,
            delayInterval: 1800,
            powerBiDetailsOpen: false,
            fullscreenDetailsOpen: false,
            powerBiEnabled: false,
            topBar: false, reportMenu: false, reportPages: false, filterPane: false, statusBar: false,
            chromeless: false, navContentPaneEnabled: false, allWindows: false
        };

        chrome.storage.sync.get(defaultSettings, (items) => {
            isEnabled.checked = items.isEnabled;
            mainInterval.value = items.mainInterval;
            forceRefreshEnabled.checked = items.forceRefreshEnabled;
            delayRefreshEnabled.checked = items.delayRefreshEnabled;
            document.getElementById('delayInterval').value = items.delayInterval;

            powerBiDetails.open = items.powerBiDetailsOpen;
            fullscreenDetails.open = items.fullscreenDetailsOpen;

            allCheckboxes.forEach(id => {
                 const element = document.getElementById(id);
                if (element) {
                    element.checked = items[id];
                }
            });

            updateUIVisibility();
        });
    }

    function updateUIVisibility() {
        // Delay refresh options
        delayOptions.classList.toggle('disabled', !forceRefreshEnabled.checked);
        delayIntervalGroup.style.display = (forceRefreshEnabled.checked && delayRefreshEnabled.checked) ? 'block' : 'none';

        // Power BI options
        powerBiOptions.classList.toggle('disabled', !powerBiEnabled.checked);
        if (!powerBiEnabled.checked) {
            powerBiDetails.open = false;
        }
    }

    // --- Initialization & Event Listeners ---
    restoreOptions();

    // Add listeners to all interactive elements
    const elementsToListen = [
        isEnabled, mainInterval, forceRefreshEnabled, delayRefreshEnabled,
        document.getElementById('delayInterval'),
        powerBiDetails, fullscreenDetails,
        ...allCheckboxes.map(id => document.getElementById(id)).filter(Boolean)
    ];

    elementsToListen.forEach(element => {
        let eventType = 'change';
        if (element.tagName.toLowerCase() === 'details') {
            eventType = 'toggle';
        } else if (element.type === 'number') {
            eventType = 'input';
        }
        element.addEventListener(eventType, saveOptions);
    });

    // Add visibility update listeners to master toggles
    forceRefreshEnabled.addEventListener('change', updateUIVisibility);
    delayRefreshEnabled.addEventListener('change', updateUIVisibility);
    powerBiEnabled.addEventListener('change', updateUIVisibility);
});