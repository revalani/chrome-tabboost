document.addEventListener('DOMContentLoaded', () => {
    // Elementos da UI
    const isEnabled = document.getElementById('isEnabled');
    const mainInterval = document.getElementById('mainInterval');
    const forceRefreshEnabled = document.getElementById('forceRefreshEnabled');
    const delayOptions = document.getElementById('delayOptions'); // O contêiner das sub-opções
    const delayRefreshEnabled = document.getElementById('delayRefreshEnabled'); // O interruptor
    const delayIntervalGroup = document.getElementById('delayIntervalGroup'); // O grupo do campo de texto

    const powerBiFullscreen = document.getElementById('powerBiFullscreen');
    const powerBiOptions = document.getElementById('powerBiOptions');
    const powerBiCheckboxes = [
        'topBar',
        'reportMenu',
        'reportPages',
        'statusBar',
        'fullscreenNavigation',
        'reportFilter',
        'chromeless',
        'clientSideAuth',
        'filterPaneEnabled',
        'navContentPaneEnabled'
    ];

    // Função para salvar todas as configurações
    function saveOptions() {
        const settings = {
            isEnabled: isEnabled.checked,
            mainInterval: parseInt(mainInterval.value, 10) || 10,
            forceRefreshEnabled: forceRefreshEnabled.checked,
            delayRefreshEnabled: delayRefreshEnabled.checked,
            delayInterval: parseInt(document.getElementById('delayInterval').value, 10) || 1800,
            powerBiFullscreen: powerBiFullscreen.checked
        };

        powerBiCheckboxes.forEach(id => {
            settings[id] = document.getElementById(id).checked;
        });

        chrome.storage.sync.set(settings, () => {
            // Envia mensagem para a aba ativa do Power BI para aplicar as mudanças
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
            powerBiFullscreen: false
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

            powerBiCheckboxes.forEach(id => {
                document.getElementById(id).checked = items[id];
            });

            // Atualiza a UI com base nas configurações carregadas
            updateUIVisibility();
        });
    }

    // Função única para controlar toda a lógica de visibilidade da UI
    function updateUIVisibility() {
        // Habilita/desabilita toda a seção de sub-opções (aparência)
        if (forceRefreshEnabled.checked) {
            delayOptions.classList.remove('disabled');
        } else {
            delayOptions.classList.add('disabled');
        }

        // Mostra/oculta apenas o campo de intervalo com base nos dois interruptores
        if (forceRefreshEnabled.checked && delayRefreshEnabled.checked) {
            delayIntervalGroup.style.display = 'block';
        } else {
            delayIntervalGroup.style.display = 'none';
        }

        if (powerBiFullscreen.checked) {
            powerBiOptions.classList.remove('disabled');
        } else {
            powerBiOptions.classList.add('disabled');
        }
    }

    // Carrega as configurações ao abrir o popup
    restoreOptions();

    // Adiciona listeners para salvar automaticamente e atualizar a UI ao mudar qualquer opção
    isEnabled.addEventListener('change', saveOptions);
    mainInterval.addEventListener('input', saveOptions);

    forceRefreshEnabled.addEventListener('change', () => {
        updateUIVisibility();
        saveOptions();
    });

    delayRefreshEnabled.addEventListener('change', () => {
        updateUIVisibility();
        saveOptions();
    });

    document.getElementById('delayInterval').addEventListener('input', saveOptions);

    powerBiFullscreen.addEventListener('change', () => {
        updateUIVisibility();
        saveOptions();
    });

    powerBiCheckboxes.forEach(id => {
        document.getElementById(id).addEventListener('change', saveOptions);
    });
});