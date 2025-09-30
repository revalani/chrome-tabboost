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
            lastRefreshTime: 0
        }, (items) => {
            resolve(items);
        });
    });
}

// Lógica principal unificada para o ciclo de troca e atualização
async function handleTabCycle() {
    const settings = await getSettings();
    const { forceRefreshEnabled, delayRefreshEnabled, delayInterval, lastRefreshTime } = settings;

    const allTabs = await chrome.tabs.query({ currentWindow: true });
    if (allTabs.length <= 1) return;

    const activeTabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (activeTabs.length === 0) return;

    const currentTab = activeTabs[0];

    // Etapa 1: Lógica de atualização (se habilitada)
    if (forceRefreshEnabled) {
        try {
            if (delayRefreshEnabled) {
                // Cenário 3: Atualização com atraso
                const now = Date.now();
                if ((now - lastRefreshTime) > (delayInterval * 1000)) {
                    await chrome.tabs.reload(currentTab.id);
                    // **CORREÇÃO DEFINITIVA APLICADA**: Salva o novo horário da última atualização.
                    await chrome.storage.sync.set({ lastRefreshTime: now });
                }
            } else {
                // Cenário 2: Atualização imediata
                await chrome.tabs.reload(currentTab.id);
            }
        } catch (error) {
            console.error(`Falha ao atualizar a aba ${currentTab.id}:`, error);
        }
    }

    // Etapa 2: Mudar para a próxima aba
    // Recalcula a lista de abas para o caso de uma ter sido fechada durante a atualização
    const finalTabs = await chrome.tabs.query({ currentWindow: true });
    if (finalTabs.length <= 1) return;

    const nextTabIndex = (currentTab.index + 1) % finalTabs.length;
    const nextTab = finalTabs.find(tab => tab.index === nextTabIndex) || finalTabs[0];

    if (nextTab && nextTab.id !== currentTab.id) {
        await chrome.tabs.update(nextTab.id, { active: true });
    }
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

// Cria ou limpa o alarme e atualiza o ícone
async function setupAlarmAndIcon() {
    const { mainInterval, isEnabled } = await getSettings();
    
    await chrome.alarms.clear(TAB_SWITCHER_ALARM);

    if (isEnabled) {
        const periodInMinutes = parseFloat(mainInterval) / 60;
        chrome.alarms.create(TAB_SWITCHER_ALARM, {
            delayInMinutes: periodInMinutes,
            periodInMinutes: periodInMinutes,
        });
    }
    await updateIcon();
}

// Listeners do ciclo de vida da extensão
chrome.runtime.onInstalled.addListener(setupAlarmAndIcon);
chrome.runtime.onStartup.addListener(setupAlarmAndIcon);

// Listener para quando o alarme disparar
chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name === TAB_SWITCHER_ALARM) {
        const { isEnabled } = await getSettings();
        if (isEnabled) {
            handleTabCycle();
        } else {
            await setupAlarmAndIcon();
        }
    }
});

// Listener para mudanças nas configurações
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync') {
        setupAlarmAndIcon();
    }
});