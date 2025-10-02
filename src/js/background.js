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

// Lógica principal unificada para o ciclo de troca e atualização
async function handleTabCycle() {
    const settings = await getSettings();
    const { forceRefreshEnabled, delayRefreshEnabled, delayInterval, lastRefreshTime } = settings;

    const allTabs = await chrome.tabs.query({ currentWindow: true });
    if (allTabs.length <= 1) return;

    const currentTab = allTabs.find(tab => tab.active);
    if (!currentTab) return;

    // Etapa 1: Lógica de atualização (se habilitada)
    if (forceRefreshEnabled) {
        try {
            if (delayRefreshEnabled) {
                // Cenário 3: Atualização com atraso
                const now = Date.now();
                if ((now - lastRefreshTime) > (delayInterval * 1000)) {
                    await chrome.tabs.reload(currentTab.id);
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
    const nextTabIndex = (currentTab.index + 1) % allTabs.length;
    const nextTab = allTabs.find(tab => tab.index === nextTabIndex) || allTabs[0];

    if (nextTab && nextTab.id !== currentTab.id) {
        await chrome.tabs.update(nextTab.id, { active: true });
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

// Listeners para o ciclo de vida da extensão e mudanças nas configurações.
chrome.runtime.onInstalled.addListener(initializeSwitcher);
chrome.runtime.onStartup.addListener(initializeSwitcher);
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync') {
        initializeSwitcher();
    }
});