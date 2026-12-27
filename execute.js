const SIZE_RANK = {
    z: 0,
    c: 1,
    b: 2,
    h: 3,
    k: 4,
    '3k': 5,
    '4k': 6,
    '5k': 7,
    '6k': 8,
    o: 9,
};

function imageUrl(image) {
    const raw = image?.getAttribute('data-src') || image?.currentSrc || image?.src;
    if (!raw) return null;
    try {
        return new URL(raw, location.href).href;
    } catch {
        return null;
    }
}

function sizeRank(url) {
    if (!url) return -1;
    const path = new URL(url).pathname;
    const match = path.match(/_([a-z0-9]+)\.(?:jpe?g|png|gif|webp)$/i);
    return match ? (SIZE_RANK[match[1].toLowerCase()] ?? -1) : -1;
}

function largestUrl(images) {
    const candidates = [...images]
        .map(imageUrl)
        .filter(Boolean);
    return candidates.sort((a, b) => sizeRank(b) - sizeRank(a))[0] || null;
}

function findImageUrl() {
    // Flickr embeds the complete available-size list in its server-rendered
    // model export, including a signed URL for the original when available.
    const modelScripts = document.querySelectorAll('script.modelExport');
    for (const script of modelScripts) {
        const normalized = script.textContent
            .replace(/\\u002F/g, '/')
            .replace(/\\\//g, '/');
        const original = normalized.match(
            /(?:https?:)?\/\/live\.staticflickr\.com\/[^\s"'<>]+?_[a-f0-9]+_o\.(?:jpe?g|png|gif|webp)(?:\?[^\s"'<>\\]*)?/i
        );
        if (original) return new URL(original[0], location.href).href;
    }

    // If Flickr has rendered its native download menu, use its original-size
    // endpoint. Flickr performs the authorized download response there.
    const nativeOriginal = document.querySelector(
        'a.download-image-size[data-size-key="o"]'
    );
    if (nativeOriginal?.href) return nativeOriginal.href;

    const modal = document.querySelector('.zoom-map-modal[role="dialog"]');
    if (modal) {
        // Flickr keeps the active, potentially signed image URL in data-src.
        const active = modal.querySelector('.zoom-map-photo .zoom-large.selected, .zoom-map-photo .zoom-large.loaded');
        const activeUrl = imageUrl(active);
        if (activeUrl) return activeUrl;

        const zoomImages = modal.querySelectorAll('.zoom-map-photo img');
        const zoomUrl = largestUrl(zoomImages);
        if (zoomUrl) return zoomUrl;
    }

    // Older Flickr photo viewer layouts.
    const oldImages = document.querySelectorAll(
        '.max-zoom-level img, .zoom-photo-container img'
    );
    return largestUrl(oldImages);
}

function execute() {
    const url = findImageUrl();
    chrome.runtime.sendMessage({
        action: url ? 'DOWNLOAD_IMAGE' : 'DOWNLOAD_FAILED',
        url,
    });
}

chrome.runtime.onMessage.addListener((message) => {
    if (message.action === 'EXECUTE') execute();
});
