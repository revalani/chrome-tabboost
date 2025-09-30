document.addEventListener('DOMContentLoaded', () => {
    // Elementos da UI
    const isEnabled = document.getElementById('isEnabled');
    const mainInterval = document.getElementById('mainInterval');
    const forceRefreshEnabled = document.getElementById('forceRefreshEnabled');
    const delayOptions = document.getElementById('delayOptions');
    const delayRefreshEnabled = document.getElementById('delayRefreshEnabled');
    const delayInterval = document.getElementById('delayInterval');

    // Função para salvar todas as configurações no storage
    function saveOptions() {
        const settings = {
            isEnabled: isEnabled.checked,
            mainInterval: parseInt(mainInterval.value, 10) || 10,
            forceRefreshEnabled: forceRefreshEnabled.checked,
            delayRefreshEnabled: delayRefreshEnabled.checked,
            delayInterval: parseInt(delayInterval.value, 10) || 1800
        };
        chrome.storage.sync.set(settings);
    }

    // Função para carregar as configurações do storage e atualizar a UI
    function restoreOptions() {
        chrome.storage.sync.get({
            isEnabled: false,
            mainInterval: 10,
            forceRefreshEnabled: false,
            delayRefreshEnabled: false,
            delayInterval: 1800
        }, (items) => {
            isEnabled.checked = items.isEnabled;
            mainInterval.value = items.mainInterval;
            forceRefreshEnabled.checked = items.forceRefreshEnabled;
            delayRefreshEnabled.checked = items.delayRefreshEnabled;
            delayInterval.value = items.delayInterval;

            // Garante que a UI reflita o estado correto ao carregar
            toggleDelayOptionsUI();
        });
    }

    // Habilita ou desabilita a seção de atraso com base na opção principal
    function toggleDelayOptionsUI() {
        if (forceRefreshEnabled.checked) {
            delayOptions.classList.remove('disabled');
        } else {
            delayOptions.classList.add('disabled');
        }
    }

    // Carrega as configurações assim que o popup for aberto
    restoreOptions();

    // Adiciona listeners para salvar automaticamente ao mudar qualquer opção
    isEnabled.addEventListener('change', saveOptions);
    mainInterval.addEventListener('input', saveOptions);
    forceRefreshEnabled.addEventListener('change', () => {
        toggleDelayOptionsUI();
        saveOptions();
    });
    delayRefreshEnabled.addEventListener('change', saveOptions);
    delayInterval.addEventListener('input', saveOptions);
});