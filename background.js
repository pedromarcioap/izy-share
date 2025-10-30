// background.js

const SHARE_PLATFORMS = {
  twitter: {
    name: "X (Twitter)",
    url: "https://twitter.com/intent/tweet?text={text}&url={url}",
  },
  facebook: {
    name: "Facebook",
    url: "https://www.facebook.com/sharer/sharer.php?u={url}&quote={text}",
  },
  linkedin: {
    name: "LinkedIn",
    url: "https://www.linkedin.com/shareArticle?mini=true&url={url}&title={title}&summary={text}",
  },
  reddit: {
    name: "Reddit",
    url: "https://www.reddit.com/submit?url={url}&title={text}",
  },
  whatsapp: {
    name: "WhatsApp",
    url: "https://api.whatsapp.com/send?text={text}%20{url}",
  },
};

chrome.runtime.onInstalled.addListener(() => {
  const parentMenuId = "sharehub-parent";

  chrome.contextMenus.create({
    id: parentMenuId,
    title: "Share selection via ShareHub",
    contexts: ["selection"],
  });

  for (const [id, platform] of Object.entries(SHARE_PLATFORMS)) {
    chrome.contextMenus.create({
      id: `sharehub-${id}`,
      parentId: parentMenuId,
      title: platform.name,
      contexts: ["selection"],
    });
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'share') {
        const { platform: platformId, text, url, title } = request;
        const platform = SHARE_PLATFORMS[platformId];

        if (platform) {
            const shareUrl = platform.url
              .replace("{text}", encodeURIComponent(text))
              .replace("{url}", encodeURIComponent(url))
              .replace("{title}", encodeURIComponent(title));

            chrome.tabs.create({ url: shareUrl });
        }
    }
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const platformId = info.menuItemId.replace("sharehub-", "");
  const platform = SHARE_PLATFORMS[platformId];

  if (platform) {
    const selectedText = info.selectionText;
    const pageUrl = tab.url;
    const pageTitle = tab.title;

    const shareUrl = platform.url
      .replace("{text}", encodeURIComponent(selectedText))
      .replace("{url}", encodeURIComponent(pageUrl))
      .replace("{title}", encodeURIComponent(pageTitle));

    chrome.tabs.create({ url: shareUrl });
  }
});
