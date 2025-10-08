document.addEventListener('DOMContentLoaded', () => {
    // Elementos da UI
    const isEnabled = document.getElementById('isEnabled');
    const mainInterval = document.getElementById('mainInterval');
    const forceRefreshEnabled = document.getElementById('forceRefreshEnabled');
    const delayOptions = document.getElementById('delayOptions');
    const delayRefreshEnabled = document.getElementById('delayRefreshEnabled');
    const delayIntervalGroup = document.getElementById('delayIntervalGroup');

    const powerBiFullscreen = document.getElementById('powerBiFullscreen');
    const powerBiDetails = document.getElementById('powerBiDetails');
    const powerBiOptions = document.getElementById('powerBiOptions');

    const powerBiCheckboxes = [
        'topBar', 'reportMenu', 'reportPages', 'filterPane', 'statusBar',
        'chromeless', 'navContentPaneEnabled'
    ];

    // Função para salvar todas as configurações
    function saveOptions() {
        const settings = {
            isEnabled: isEnabled.checked,
            mainInterval: parseInt(mainInterval.value, 10) || 10,
            forceRefreshEnabled: forceRefreshEnabled.checked,
            delayRefreshEnabled: delayRefreshEnabled.checked,
            delayInterval: parseInt(document.getElementById('delayInterval').value, 10) || 1800,
            powerBiFullscreen: powerBiFullscreen.checked,
            powerBiDetailsOpen: powerBiDetails.open
        };

        powerBiCheckboxes.forEach(id => {
            settings[id] = document.getElementById(id).checked;
        });

        chrome.storage.sync.set(settings, () => {
            chrome.tabs.query({ active: true, url: '*://app.powerbi.com/*' }, (tabs) => {
                if (tabs.length > 0) {
                    chrome.tabs.sendMessage(tabs[0].id, { action: 'updatePowerBiStyles' });
                }
            });
        });
    }

    // Função para carregar todas as configurações
    function restoreOptions() {
        const defaultSettings = {
            isEnabled: false,
            mainInterval: 10,
            forceRefreshEnabled: false,
            delayRefreshEnabled: false,
            delayInterval: 1800,
            powerBiFullscreen: false,
            powerBiDetailsOpen: false
        };

        powerBiCheckboxes.forEach(id => {
            defaultSettings[id] = false;
        });

        chrome.storage.sync.get(defaultSettings, (items) => {
            isEnabled.checked = items.isEnabled;
            mainInterval.value = items.mainInterval;
            forceRefreshEnabled.checked = items.forceRefreshEnabled;
            delayRefreshEnabled.checked = items.delayRefreshEnabled;
            document.getElementById('delayInterval').value = items.delayInterval;
            powerBiFullscreen.checked = items.powerBiFullscreen;
            powerBiDetails.open = items.powerBiDetailsOpen;

            powerBiCheckboxes.forEach(id => {
                document.getElementById(id).checked = items[id];
            });

            updateUIVisibility();
        });
    }

    // Função única para controlar toda a lógica de visibilidade da UI
    function updateUIVisibility() {
        if (forceRefreshEnabled.checked) {
            delayOptions.classList.remove('disabled');
        } else {
            delayOptions.classList.add('disabled');
        }

        if (forceRefreshEnabled.checked && delayRefreshEnabled.checked) {
            delayIntervalGroup.style.display = 'block';
        } else {
            delayIntervalGroup.style.display = 'none';
        }

        if (powerBiFullscreen.checked) {
            powerBiOptions.classList.remove('disabled');
        } else {
            powerBiOptions.classList.add('disabled');
            powerBiDetails.open = false; // Recolhe a seção quando desabilitada
        }
    }

    restoreOptions();

    // Adiciona listeners para salvar e atualizar a UI
    isEnabled.addEventListener('change', saveOptions);
    mainInterval.addEventListener('input', saveOptions);
    document.getElementById('delayInterval').addEventListener('input', saveOptions);

    forceRefreshEnabled.addEventListener('change', () => {
        updateUIVisibility();
        saveOptions();
    });

    delayRefreshEnabled.addEventListener('change', () => {
        updateUIVisibility();
        saveOptions();
    });

    powerBiFullscreen.addEventListener('change', () => {
        updateUIVisibility();
        saveOptions();
    });

    powerBiDetails.addEventListener('toggle', saveOptions);

    powerBiCheckboxes.forEach(id => {
        document.getElementById(id).addEventListener('change', saveOptions);
    });
});