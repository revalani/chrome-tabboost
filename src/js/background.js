const TAB_SWITCHER_ALARM = 'tabSwitcherAlarm';

// Helper para obter configurações com valores padrão
async function getSettings() {
    return new Promise((resolve) => {
        chrome.storage.sync.get({ interval: 10, isEnabled: false }, (items) => {
            resolve(items);
        });
    });
}

// Lógica principal de troca de abas
async function switchTab() {
    const tabs = await chrome.tabs.query({ currentWindow: true });
    if (tabs.length <= 1) {
        return; // Não faz nada se houver apenas uma aba
    }

    const activeTabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (activeTabs.length === 0) {
        return;
    }

    const currentTab = activeTabs[0];
    const nextTabIndex = (currentTab.index + 1) % tabs.length;
    const nextTab = tabs.find(tab => tab.index === nextTabIndex) || tabs[0];

    await chrome.tabs.update(nextTab.id, { active: true });
    await chrome.tabs.reload(nextTab.id);
}

// Cria ou limpa o alarme com base nas configurações
async function setupAlarm() {
    const { interval, isEnabled } = await getSettings();
    
    await chrome.alarms.clear(TAB_SWITCHER_ALARM);

    if (isEnabled) {
        chrome.alarms.create(TAB_SWITCHER_ALARM, {
            delayInMinutes: parseFloat(interval) / 60,
            periodInMinutes: parseFloat(interval) / 60,
        });
    }
}

// Listeners do ciclo de vida da extensão
chrome.runtime.onInstalled.addListener(setupAlarm);
chrome.runtime.onStartup.addListener(setupAlarm);

// Listener para quando o alarme disparar
chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name === TAB_SWITCHER_ALARM) {
        const { isEnabled } = await getSettings();
        if (isEnabled) {
            switchTab();
        } else {
            // Garante que o alarme seja limpo se estiver desativado
            await chrome.alarms.clear(TAB_SWITCHER_ALARM);
        }
    }
});

// Listener para mudanças nas configurações
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync' && (changes.interval || changes.isEnabled)) {
        setupAlarm();
    }
});

// Listener para o clique no ícone da extensão
chrome.action.onClicked.addListener(() => {
    chrome.runtime.openOptionsPage();
});