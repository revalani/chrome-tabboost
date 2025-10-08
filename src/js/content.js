// Função para aplicar ou remover estilos com base nas configurações
function applyStyles(settings) {
    const { powerBiFullscreen } = settings;

    const elements = {
        topBar: ['top-bar', 'section#exploration-container-app-bars'],
        reportMenu: 'app-navigation-pane',
        reportPages: 'exploration-fluent-navigation',
        statusBar: 'pbi-status-bar',
        fullscreenNavigation: 'exploration-fullscreen-navigation',
        filterPane: 'outspace-pane'
    };

    const applyStyleToElements = (selectors, shouldHide) => {
        const selectorArray = Array.isArray(selectors) ? selectors : [selectors];
        selectorArray.forEach(selector => {
            const element = document.querySelector(selector);
            if (element) {
                element.style.display = shouldHide ? 'none' : '';
            }
        });
    };

    if (powerBiFullscreen) {
        Object.keys(elements).forEach(key => {
            applyStyleToElements(elements[key], settings[key]);
        });
    } else {
        // Se a opção principal estiver desativada, remove todos os estilos
        Object.values(elements).forEach(selectors => {
            applyStyleToElements(selectors, false);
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