// ==UserScript==
// @name         Yahoo Auctions Open All Relist Links for Unsold Items
// @namespace    https://auctions.yahoo.co.jp/
// @version      1.1
// @description  落札なしページにあるすべての再出品リンクを一括で新タブで開きます
// @author       You
// @match        https://auctions.yahoo.co.jp/my/closed*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=yahoo.co.jp
// @grant        GM_openInTab
// ==/UserScript==

(function () {
    'use strict';

    function createButton() {
        if (document.getElementById('open-resubmit-links-btn')) return;

        // ボタンの挿入先を取得
        const targetContainer = document.querySelector('#dll .sc-1f24f079-2') || document.querySelector('#dll');
        if (!targetContainer) return;

        const btn = document.createElement('button');
        btn.id = 'open-resubmit-links-btn';
        btn.textContent = '再出品リンクをすべて開く';
        btn.style.cssText = `
            margin-left: 12px;
            padding: 6px 12px;
            background-color: #ff0033;
            color: #ffffff;
            border: none;
            border-radius: 4px;
            font-weight: bold;
            font-size: 12px;
            cursor: pointer;
            z-index: 9999;
        `;

        btn.addEventListener('click', () => {
            // 提供いただいたHTML構造に合わせて「再出品」アンカータグを抽出
            const resubmitLinks = Array.from(document.querySelectorAll('a[href*="/show/resubmit?aID="]'));

            if (resubmitLinks.length === 0) {
                alert('再出品リンクが見つかりませんでした。');
                return;
            }

            // ブロック回避のため、わずかに間隔を空けて開く (50ms)
            resubmitLinks.forEach((a, index) => {
                setTimeout(() => {
                    // GM_openInTabを利用してバックグラウンドで開く
                    if (typeof GM_openInTab !== 'undefined') {
                        GM_openInTab(a.href, { active: false, insert: true });
                    } else {
                        window.open(a.href, '_blank');
                    }
                }, index * 50);
            });
        });

        targetContainer.appendChild(btn);
    }

    // 動的な要素読み込みに対応
    const observer = new MutationObserver(() => {
        createButton();
    });

    observer.observe(document.body, { childList: true, subtree: true });
    createButton();
})();