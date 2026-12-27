const status = document.getElementById('status');

chrome.runtime.onMessage.addListener((message) => {
    if (message.action !== 'DOWNLOAD_STATUS' || !status) return;
    status.textContent = message.ok
        ? '已開始下載 Flickr 圖片。'
        : '找不到可下載圖片，請先開啟相片縮放視窗。';
});

chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
    if (!tab?.id || !tab.url?.startsWith('https://www.flickr.com/')) {
        status.textContent = '請在 Flickr 相片頁面使用此擴充功能。';
        return;
    }

    chrome.tabs.sendMessage(tab.id, { action: 'EXECUTE' }, () => {
        if (chrome.runtime.lastError && status) {
            status.textContent = '請重新載入 Flickr 頁面後再試一次。';
        }
    });
});
