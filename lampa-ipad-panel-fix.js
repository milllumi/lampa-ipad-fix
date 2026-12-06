/* Recover Lampa's hidden inline player panel from a click on the iPad Safari player backdrop. */
(function () {
    'use strict';

    var ua = navigator.userAgent;
    var ipad = /\biPad\b/.test(ua) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var safari = /\bSafari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|YaBrowser/.test(ua);

    if (!ipad || !safari || window.__lampaIpadPanelFix) return;
    window.__lampaIpadPanelFix = true;

    var backdrop = '.player:not(.iptv):not(.tv):not(.youtube):not(.player--ios):not(.player--loading)';

    function revealOnBackdropClick(event) {
        var player = event.target;
        if (!event.isTrusted || event.defaultPrevented || event.button !== 0 ||
            !player || !player.matches || !player.matches(backdrop)) return;

        var video = player.querySelector('.player-video video');
        var panel = player.querySelector('.player-panel');
        var fullscreen = document.fullscreenElement || document.webkitFullscreenElement;
        if (!video || video.webkitDisplayingFullscreen || fullscreen === video || !panel ||
            panel.matches('.panel--visible, .panel--footer-open')) return;

        var lampa = window.Lampa;
        var controller = lampa && lampa.Controller && typeof lampa.Controller.enabled === 'function' &&
            lampa.Controller.enabled();
        if (!controller || (controller.name || controller) !== 'player') return;

        var api = lampa.PlayerPanel;
        if (api && typeof api.mousemove === 'function' &&
            typeof api.visibleStatus === 'function' && !api.visibleStatus()) {
            api.mousemove();
        }
    }

    // Only the root itself qualifies. Clicks within .player-video still follow Lampa's own path.
    document.addEventListener('click', revealOnBackdropClick, { passive: true });
})();
