document.addEventListener('DOMContentLoaded', () => {
    // Elementos da UI
    const isEnabled = document.getElementById('isEnabled');
    const mainInterval = document.getElementById('mainInterval');
    const forceRefreshEnabled = document.getElementById('forceRefreshEnabled');
    const delayOptions = document.getElementById('delayOptions'); // O contêiner das sub-opções
    const delayRefreshEnabled = document.getElementById('delayRefreshEnabled'); // O interruptor
    const delayIntervalGroup = document.getElementById('delayIntervalGroup'); // O grupo do campo de texto

    // Função para salvar todas as configurações
    function saveOptions() {
        const settings = {
            isEnabled: isEnabled.checked,
            mainInterval: parseInt(mainInterval.value, 10) || 10,
            forceRefreshEnabled: forceRefreshEnabled.checked,
            delayRefreshEnabled: delayRefreshEnabled.checked,
            delayInterval: parseInt(document.getElementById('delayInterval').value, 10) || 1800
        };
        chrome.storage.sync.set(settings);
    }

    // Função para carregar todas as configurações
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
            document.getElementById('delayInterval').value = items.delayInterval;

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
});