/**
 * @file AMD module helper for Jest tests
 * @description Provides a minimal AMD `define` shim so source files
 *   written with `define(function (require, exports, module) { ... })`
 *   can be loaded in a Node/Jest environment.
 */

var fs = require('fs');
var path = require('path');
var vm = require('vm');

/**
 * Load an AMD module and return its exports.
 *
 * @param {string} filePath absolute path to the source file
 * @param {Object} [mockRequires] map of module-id -> mock value
 * @return {*} whatever the AMD factory returns / assigns to exports
 */
function loadAmdModule(filePath, mockRequires) {
    mockRequires = mockRequires || {};
    var code = fs.readFileSync(filePath, 'utf8');
    var moduleExports;

    var define = function (factory) {
        var exports = {};
        var module = {exports: exports};

        var require = function (id) {
            if (mockRequires.hasOwnProperty(id)) {
                return mockRequires[id];
            }
            throw new Error('AMD require not mocked for: ' + id);
        };

        var result = factory(require, exports, module);
        moduleExports = result !== undefined ? result : exports;
    };

    var sandbox = {
        define: define,
        console: console,
        window: typeof window !== 'undefined' ? window : {},
        document: typeof document !== 'undefined' ? document : {},
        location: typeof location !== 'undefined' ? location : {pathname: '/', href: 'http://localhost/'},
        setTimeout: setTimeout,
        setInterval: setInterval,
        clearTimeout: clearTimeout,
        clearInterval: clearInterval,
        RegExp: RegExp,
        Object: Object,
        Array: Array,
        String: String,
        Number: Number,
        Math: Math,
        Date: Date,
        JSON: JSON,
        Error: Error,
        encodeURIComponent: encodeURIComponent,
        decodeURIComponent: decodeURIComponent,
        parseInt: parseInt,
        parseFloat: parseFloat,
        isNaN: isNaN,
        Image: function () {},
        Function: Function
    };

    vm.runInNewContext(code, sandbox, {filename: filePath});
    return moduleExports;
}

module.exports = {loadAmdModule: loadAmdModule};
