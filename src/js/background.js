const TAB_SWITCHER_ALARM = 'tabSwitcherAlarm';

// Helper para obter todas as configurações com valores padrão
async function getSettings() {
    return new Promise((resolve) => {
        chrome.storage.sync.get({
            isEnabled: false,
            mainInterval: 10,
            forceRefreshEnabled: false,
            delayRefreshEnabled: false,
            delayInterval: 1800,
            lastRefreshTime: 0,
            powerBiEnabled: false,
            chromeless: false,
            navContentPaneEnabled: false,
            allWindows: false
        }, (items) => {
            resolve(items);
        });
    });
}

// Função para atualizar o ícone da extensão
async function updateIcon() {
    const { isEnabled } = await getSettings();
    if (isEnabled) {
        chrome.action.setBadgeText({ text: ' ' });
        chrome.action.setBadgeBackgroundColor({ color: '#32CD32' });
        chrome.action.setTitle({ title: 'Trocador de Abas (Ativado)' });
    } else {
        chrome.action.setBadgeText({ text: '' });
        chrome.action.setTitle({ title: 'Trocador de Abas (Desativado)' });
    }
}

async function handleTabCycle() {
    const settings = await getSettings();
    const { allWindows, forceRefreshEnabled, delayRefreshEnabled, delayInterval, lastRefreshTime } = settings;

    // Decide once if a delayed refresh is due
    let aRefreshIsDue = false;
    const now = Date.now();
    if (forceRefreshEnabled && delayRefreshEnabled) {
        if ((now - lastRefreshTime) > (delayInterval * 1000)) {
            aRefreshIsDue = true;
        }
    }

    const processWindow = async (tabs) => {
        if (!tabs || tabs.length <= 1) return;
        const currentTab = tabs.find(tab => tab.active);
        if (!currentTab) return;

        // Step 1: Refresh logic
        if (forceRefreshEnabled) {
            try {
                if (delayRefreshEnabled) {
                    if (aRefreshIsDue) {
                        await chrome.tabs.reload(currentTab.id);
                    }
                } else { // Immediate refresh
                    await chrome.tabs.reload(currentTab.id);
                }
            } catch (error) {
                if (!error.message.includes('Cannot access a chrome:// URL') && !error.message.includes('No tab with id')) {
                    console.error(`Failed to reload tab ${currentTab.id}:`, error);
                }
            }
        }

        // Step 2: Switch to the next tab
        const nextTabIndex = (currentTab.index + 1) % tabs.length;
        const nextTab = tabs.find(tab => tab.index === nextTabIndex) || tabs[0];
        if (nextTab && nextTab.id !== currentTab.id) {
            await chrome.tabs.update(nextTab.id, { active: true });
        }
    };

    if (allWindows) {
        const allBrowserWindows = await chrome.windows.getAll({ populate: true, windowTypes: ['normal'] });
        for (const bWindow of allBrowserWindows) {
            await processWindow(bWindow.tabs);
        }
    } else {
        const currentWindowTabs = await chrome.tabs.query({ currentWindow: true });
        await processWindow(currentWindowTabs);
    }

    // Update the refresh time ONCE after all windows have been processed.
    if (aRefreshIsDue) {
        await chrome.storage.sync.set({ lastRefreshTime: now });
    }
}

// Agenda o próximo alarme de disparo único.
async function scheduleNextAlarm() {
    const { mainInterval } = await getSettings();
    chrome.alarms.create(TAB_SWITCHER_ALARM, {
        when: Date.now() + mainInterval * 1000,
    });
}

// Função principal de inicialização: limpa alarmes antigos e inicia o loop se necessário.
async function initializeSwitcher() {
    await updateIcon();
    await chrome.alarms.clear(TAB_SWITCHER_ALARM);

    const { isEnabled } = await getSettings();
    if (isEnabled) {
        scheduleNextAlarm();
    }
}

// Listener para quando o alarme disparar: executa o ciclo e agenda o próximo.
chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name === TAB_SWITCHER_ALARM) {
        // **LÓGICA REFORÇADA**: Verifica se a extensão ainda está ativa ANTES de rodar o ciclo.
        const { isEnabled } = await getSettings();
        if (isEnabled) {
            await handleTabCycle();
            scheduleNextAlarm(); // Continua o loop agendando o próximo alarme.
        } else {
            // Se a extensão foi desativada, garante que tudo pare.
            await chrome.alarms.clear(TAB_SWITCHER_ALARM);
            await updateIcon();
        }
    }
});

// Função para gerenciar os parâmetros de URL do Power BI
async function handlePowerBiUrlParams(changedSettings) {
    const urlSettingKeys = [
        'chromeless',
        'navContentPaneEnabled',
        'powerBiEnabled'
    ];

    if (!urlSettingKeys.some(key => changedSettings.hasOwnProperty(key))) {
        return;
    }

    const settings = await getSettings();
    const tabs = await chrome.tabs.query({ active: true, url: '*://app.powerbi.com/*' });
    if (tabs.length === 0) return;

    const tab = tabs[0];
    const url = new URL(tab.url);
    const originalUrl = url.href;

    const paramConfig = {
        chromeless: ['chromeless', '1'],
        navContentPaneEnabled: ['navContentPaneEnabled', 'false']
    };

    // Limpa todos os parâmetros gerenciados
    Object.values(paramConfig).forEach(([paramName]) => url.searchParams.delete(paramName));

    // Se o interruptor principal estiver ligado, adiciona os parâmetros para as opções ativadas
    if (settings.powerBiEnabled) {
        Object.keys(paramConfig).forEach(settingKey => {
            if (settings[settingKey]) {
                const [paramName, paramValue] = paramConfig[settingKey];
                url.searchParams.set(paramName, paramValue);
            }
        });
    }

    // Recarrega apenas se a URL tiver mudado
    if (url.href !== originalUrl) {
        await chrome.tabs.update(tab.id, { url: url.href });
    }
}


// Listeners para o ciclo de vida da extensão e mudanças nas configurações.
chrome.runtime.onInstalled.addListener(initializeSwitcher);
chrome.runtime.onStartup.addListener(initializeSwitcher);
chrome.storage.onChanged.addListener(async (changes, namespace) => {
    if (namespace === 'sync') {
        initializeSwitcher();
        await handlePowerBiUrlParams(changes);
    }
});