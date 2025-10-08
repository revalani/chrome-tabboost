const STYLE_ELEMENT_ID = 'powerbi-fullscreen-styler';

// Função para injetar ou atualizar a folha de estilos
function updateStyles(settings) {
    let styleElement = document.getElementById(STYLE_ELEMENT_ID);
    if (!styleElement) {
        styleElement = document.createElement('style');
        styleElement.id = STYLE_ELEMENT_ID;
        document.head.appendChild(styleElement);
    }

    let css = '';

    if (settings.powerBiEnabled) {
        const rules = {
            topBar: `
                top-bar,
                section#exploration-container-app-bars {
                    display: none !important;
                }
                .explorationHost {
                    position: initial !important;
                    top: 0px !important;
                }
            `,
            reportMenu: `
                app-navigation-pane {
                    display: none !important;
                }
            `,
            reportPages: `
                exploration-fluent-navigation {
                    display: none !important;
                }
            `,
            filterPane: `
                outspace-pane {
                    display: none !important;
                }
            `,
            statusBar: `
                pbi-status-bar,
                exploration-fullscreen-navigation {
                    display: none !important;
                }
                .explorationContainer .exploreCanvasWithFullScreenComponent .exploreCanvas {
                    bottom: 0px !important;
                }
            `
        };

        for (const key in rules) {
            if (settings[key]) {
                css += rules[key];
            }
        }
    }

    styleElement.innerHTML = css;
}


// Função para carregar as configurações e aplicar os estilos
function loadAndApplyStyles() {
    const settingKeys = [
        'powerBiEnabled', 'topBar', 'reportMenu', 'reportPages',
        'filterPane', 'statusBar'
    ];

    chrome.storage.sync.get(settingKeys, (settings) => {
        updateStyles(settings);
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