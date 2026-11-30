// ==UserScript==
// @name         Yahoo Auction Resubmit Auto Presenter
// @namespace    https://example.com/yahoo-auction-helper
// @version      1.5
// @description  ページが開いた時点で自動的に最遅土曜＋20時を選択（送信は手動）
// @match        https://auctions.yahoo.co.jp/*/resubmit*
// @match        https://auctions.yahoo.co.jp/*resubmit*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    function findLatestSaturdayOption(select) {
        const options = Array.from(select.options);
        // テキスト表記から「土」が含まれるものを抽出
        const saturdayOptions = options.filter(opt => opt.textContent.includes('土'));

        if (saturdayOptions.length === 0) return null;

        // 一番最後の土曜日（最遅）を返す
        return saturdayOptions[saturdayOptions.length - 1];
    }

    function triggerChangeEvent(element) {
        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function executeAutoSelect() {
        const dateSelect = document.getElementById('ClosingYMD');
        const timeSelect = document.getElementById('ClosingTime');

        // 要素が揃っていない場合は処理しない
        if (!dateSelect || !timeSelect) return false;

        // 最遅の土曜日を取得
        const saturdayOpt = findLatestSaturdayOption(dateSelect);
        if (!saturdayOpt) return false;

        // 日付をセット（最遅土曜日）
        dateSelect.value = saturdayOpt.value;
        triggerChangeEvent(dateSelect);

        // 時間をセット（20: 午後8時から午後9時）
        timeSelect.value = '20';
        triggerChangeEvent(timeSelect);

        return true;
    }

    // 要素の出現を監視して自動実行する処理
    let isExecuted = false;

    function startObserve() {
        if (isExecuted) return;

        // すでに要素が存在すれば即実行
        if (executeAutoSelect()) {
            isExecuted = true;
            return;
        }

        // バックグラウンド等で読み込みが遅延している場合に備えてDOM変更を監視
        const observer = new MutationObserver(() => {
            if (!isExecuted && executeAutoSelect()) {
                isExecuted = true;
                observer.disconnect();
            }
        });

        observer.observe(document.body || document.documentElement, {
            childList: true,
            subtree: true
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startObserve);
    } else {
        startObserve();
    }
})();