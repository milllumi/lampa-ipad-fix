const assert = require('node:assert/strict');
const fs = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(require('node:path').join(__dirname, '../lampa-ipad-panel-fix.js'), 'utf8');

function fixture({ platform = 'MacIntel', touchPoints = 5, browser = 'Safari/605' } = {}) {
    const state = { visible: false, controller: 'player', blocked: false, calls: 0 };
    const video = { webkitDisplayingFullscreen: false };
    const panel = { matches: () => state.visible };
    const backdrop = {
        matches: selector => selector.startsWith('.player:') && !state.blocked,
        querySelector: selector => selector === '.player-video video' ? video : panel
    };
    let handler;
    const document = {
        addEventListener(type, callback, options) {
            assert.equal(type, 'click');
            assert.equal(options.passive, true);
            handler = callback;
        }
    };
    const window = {
        Lampa: {
            Controller: { enabled: () => ({ name: state.controller }) },
            PlayerPanel: {
                visibleStatus: () => state.visible,
                mousemove: () => { state.calls++; state.visible = true; }
            }
        }
    };
    vm.runInNewContext(source, {
        document, window, navigator: { platform, maxTouchPoints: touchPoints, userAgent: browser }
    });

    return {
        state, video,
        click: overrides => handler?.({
            target: backdrop, isTrusted: true, defaultPrevented: false,
            button: 0, pointerType: 'mouse', ...overrides
        })
    };
}

test('replays the iPad trace: click with pointerType mouse on .player reveals the panel', () => {
    const ui = fixture();
    ui.click();
    ui.click();
    assert.equal(ui.state.calls, 1);
});

for (const [label, overrides] of [
    ['video/control click', { target: { matches: () => false } }],
    ['canceled click', { defaultPrevented: true }],
    ['synthetic click', { isTrusted: false }],
    ['secondary click', { button: 2 }]
]) {
    test('ignores a ' + label, () => {
        const ui = fixture();
        ui.click(overrides);
        assert.equal(ui.state.calls, 0);
    });
}

for (const [field, value] of Object.entries({ visible: true, controller: 'select', blocked: true })) {
    test('respects player state: ' + field, () => {
        const ui = fixture();
        ui.state[field] = value;
        ui.click();
        assert.equal(ui.state.calls, 0);
    });
}

test('ignores native video fullscreen', () => {
    const ui = fixture();
    ui.video.webkitDisplayingFullscreen = true;
    ui.click();
    assert.equal(ui.state.calls, 0);
});

for (const options of [{ touchPoints: 0 }, { browser: 'CriOS/140 Safari/605' }]) {
    test('does not activate on ' + JSON.stringify(options), () => {
        const ui = fixture(options);
        ui.click();
        assert.equal(ui.state.calls, 0);
    });
}
