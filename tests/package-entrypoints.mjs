import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';

const require = createRequire(import.meta.url);

for (const [format, load] of [
    ['ESM', () => import('react-confirmation-box')],
    ['CommonJS', () => require('react-confirmation-box')],
]) {
    test(`${format} loads the built package and renders its provider`, async () => {
        const library = await load();
        assert.equal(typeof library.promptConfirmation, 'function');
        assert.equal(typeof library.createConfirmation, 'function');
        assert.equal(renderToString(createElement(library.ConfirmationProvider)), '');
    });
}
