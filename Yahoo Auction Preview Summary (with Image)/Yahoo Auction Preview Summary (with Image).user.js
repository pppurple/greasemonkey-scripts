// ==UserScript==
// @name         Yahoo Auction Preview Summary (with Image)
// @namespace    https://example.com/yahoo-auction-preview
// @version      1.2
// @description  確認画面で画像・商品名・価格・終了日時をボタン下に表示
// @match        https://auctions.yahoo.co.jp/sell/jp/show/preview*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    function getTextByXPath(xpath) {
        const result = document.evaluate(
            xpath,
            document,
            null,
            XPathResult.FIRST_ORDERED_NODE_TYPE,
            null
        );
        return result.singleNodeValue
            ? result.singleNodeValue.textContent.trim()
            : '取得できません';
    }

    function getMainImageSrc() {
        const img = document.querySelector(
            '.ProductImage__image.is-on img'
        );
        return img ? img.src : null;
    }

    function createPanel(data) {
        const panel = document.createElement('div');
        panel.id = 'gm-preview-summary';
        panel.style.background = '#fff';
        panel.style.border = '1px solid #ccc';
        panel.style.boxShadow = '0 2px 6px rgba(0,0,0,0.12)';
        panel.style.padding = '12px 14px';
        panel.style.marginTop = '12px';
        panel.style.fontSize = '14px';
        panel.style.lineHeight = '1.5';
        panel.style.maxWidth = '600px';

        let imageHtml = '';
        if (data.image) {
            imageHtml = `
                <div style="margin-bottom:10px;">
                    <img src="${data.image}"
                         style="max-width:120px;height:auto;border:1px solid #ccc;">
                </div>
            `;
        }

        panel.innerHTML = `
            <div style="font-weight:bold;margin-bottom:8px;">
                出品前 最終確認
            </div>
            ${imageHtml}
            <div>
                <strong>商品名：</strong><br>
                ${data.title}
            </div>
            <hr style="margin:8px 0">
            <div><strong>現在価格：</strong> ${data.price}</div>
            <div><strong>終了日時：</strong> ${data.endTime}</div>
        `;

        return panel;
    }

    function run() {
        // 二重挿入防止
        if (document.getElementById('gm-preview-summary')) return;

        const submitBtn = document.getElementById('auc_preview_submit_up');
        if (!submitBtn) return;

        // 「修正する」「出品する」を含む table を基準にする
        const buttonTable = submitBtn.closest('table');
        if (!buttonTable) return;

        const data = {
            title: getTextByXPath(
                '/html/body/div[1]/div[2]/details/div/div[2]/div[2]/div/div[1]/div/div/h1'
            ),
            price: getTextByXPath(
                '/html/body/div[1]/div[2]/details/div/div[2]/div[2]/div/div[2]/div/div[1]/div[2]/div/ul/li[2]/div/div[2]/dl/dd'
            ),
            endTime: getTextByXPath(
                '/html/body/div[1]/div[2]/details/div/div[2]/div[2]/div/div[2]/div/div[1]/div[1]/div/div[2]/div/div/div[1]/ul/li[3]/dl/dd'
            ),
            image: getMainImageSrc()
        };

        const panel = createPanel(data);

        // ボタン table の「直後」に挿入
        buttonTable.parentNode.insertBefore(
            panel,
            buttonTable.nextSibling
        );
    }

    window.addEventListener('load', run);
})();
