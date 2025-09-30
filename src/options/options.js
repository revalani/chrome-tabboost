// Salva as opções no chrome.storage
function saveOptions() {
    const interval = document.getElementById('interval').value;
    const isEnabled = document.getElementById('isEnabled').checked;

    chrome.storage.sync.set({
        interval: interval,
        isEnabled: isEnabled
    }, () => {
        // Atualiza o status para o usuário saber que foi salvo.
        const status = document.getElementById('status');
        status.textContent = 'Opções salvas.';
        setTimeout(() => {
            status.textContent = '';
        }, 1500);
    });
}

// Restaura o estado das opções salvas no chrome.storage.
function restoreOptions() {
    chrome.storage.sync.get({
        interval: 10,
        isEnabled: false
    }, (items) => {
        document.getElementById('interval').value = items.interval;
        document.getElementById('isEnabled').checked = items.isEnabled;
    });
}

document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('save').addEventListener('click', saveOptions);