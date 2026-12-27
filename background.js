chrome.runtime.onMessage.addListener((message, sender) => {
    if (message.action === 'DOWNLOAD_FAILED') {
        chrome.runtime.sendMessage({ action: 'DOWNLOAD_STATUS', ok: false });
        return;
    }

    if (message.action !== 'DOWNLOAD_IMAGE' || !message.url) return;

    chrome.downloads.download(
        { url: message.url, saveAs: false },
        (downloadId) => {
            chrome.runtime.sendMessage({
                action: 'DOWNLOAD_STATUS',
                ok: typeof downloadId === 'number',
                error: chrome.runtime.lastError?.message,
            });
        }
    );
});
