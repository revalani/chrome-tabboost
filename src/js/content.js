// Função para aplicar ou remover estilos com base nas configurações
function applyStyles(settings) {
    const { powerBiFullscreen } = settings;

    const elements = {
        topBar: 'top-bar',
        reportMenu: 'app-navigation-pane',
        reportPages: 'exploration-fluent-navigation',
        statusBar: 'pbi-status-bar',
        fullscreenNavigation: 'exploration-fullscreen-navigation',
        reportFilter: 'outspace-pane'
    };

    if (powerBiFullscreen) {
        Object.keys(elements).forEach(key => {
            const element = document.querySelector(elements[key]);
            if (element) {
                if (settings[key]) {
                    element.style.display = 'none';
                } else {
                    element.style.display = '';
                }
            }
        });
    } else {
        // Se a opção principal estiver desativada, remove todos os estilos
        Object.values(elements).forEach(selector => {
            const element = document.querySelector(selector);
            if (element) {
                element.style.display = '';
            }
        });
    }
}

// Função para carregar as configurações e aplicar os estilos
function loadAndApplyStyles() {
    chrome.storage.sync.get(null, (settings) => {
        applyStyles(settings);
    });
}

// Aplica os estilos quando a página é carregada
loadAndApplyStyles();

// Ouve mensagens do popup para atualização em tempo real
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'updatePowerBiStyles') {
        loadAndApplyStyles();
    }
});