(function () {
    'use strict';

    const colors = [
        null,
        '#000000',
        '#808080',
        '#FFFFFF',
        '#0000FF',
        '#0080FF',
        '#00FFFF',
        '#00FF80',
        '#00FF00',
        '#80FF00',
        '#FFFF00',
        '#FF8000',
        '#FF0000',
        '#FF0080',
        '#FF00FF',
        '#8000FF'
    ];

    function render(hex, size = 64) {
        if (
            typeof hex !== 'string' ||
            !/^[0-9a-fA-F]{64}$/.test(hex)
        ) {
            return null;
        }

        const canvas = document.createElement('canvas');

        canvas.width = 8;
        canvas.height = 8;
        canvas.style.width = size + 'px';
        canvas.style.height = size + 'px';
        canvas.style.imageRendering = 'pixelated';
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', '길드 마크');

        const ctx = canvas.getContext('2d');

        if (!ctx) return null;

        for (let i = 0; i < 64; i++) {
            const color = colors[parseInt(hex[i], 16)];

            if (color === null) continue;

            ctx.fillStyle = color;

            ctx.fillRect(
                i % 8,
                Math.floor(i / 8),
                1,
                1
            );
        }

        return canvas;
    }

    window.MuGuildMark = { render };

})();
