
document.addEventListener('DOMContentLoaded', () => {
    const shareButtonsContainer = document.getElementById('share-buttons');

    chrome.runtime.sendMessage({ action: 'getPlatforms' }, (response) => {
        const SHARE_PLATFORMS = response.platforms;

        for (const [id, platform] of Object.entries(SHARE_PLATFORMS)) {
            const button = document.createElement('button');
            button.textContent = platform.name;
            button.dataset.platform = id;
            shareButtonsContainer.appendChild(button);
        }
    });

    shareButtonsContainer.addEventListener('click', (event) => {
        const target = event.target;
        if (target.tagName === 'BUTTON') {
            const platform = target.dataset.platform;

            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                const activeTab = tabs[0];
                chrome.runtime.sendMessage({
                    action: 'share',
                    platform: platform,
                    text: activeTab.title,
                    url: activeTab.url,
                    title: activeTab.title
                });
            });
        }
    });
});
