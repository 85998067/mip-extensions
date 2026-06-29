/**
 * @file Tests for mip-form/mip-form-fn.js — verification function (REGS)
 * @description The form module's `verification` method validates user input
 *   against built-in regex patterns (EMAIL, PHONE, IDCAR) and a "must" rule.
 *   We extract the module by mocking its heavy dependencies.
 */

var path = require('path');
var helper = require('./amd-helper');

var filePath = path.resolve(__dirname, '../src/mip-form/mip-form-fn.js');

describe('mip-form/mip-form-fn — verification', function () {

    var formFn;

    beforeAll(function () {
        var mockTemplates = {render: function () { return Promise.resolve(''); }};
        var mockUtil = {
            css: function () {},
            fn: {extend: function () { return {}; }},
            dom: {create: function () { return {}; }, insert: function () {}}
        };
        var mockViewer = {
            isIframed: false,
            sendMessage: function () {},
            eventAction: {execute: function () {}}
        };

        formFn = helper.loadAmdModule(filePath, {
            'templates': mockTemplates,
            'util': mockUtil,
            'viewer': mockViewer
        });
    });

    describe('type = "must" (required field)', function () {
        it('should return false for empty string', function () {
            expect(formFn.verification('must', '')).toBe(false);
        });

        it('should return true for non-empty string', function () {
            expect(formFn.verification('must', 'anything')).toBe(true);
        });
    });

    describe('type = "email"', function () {
        it('should validate correct emails', function () {
            expect(formFn.verification('email', 'user@example.com')).toBe(true);
            expect(formFn.verification('email', 'a.b+c@d.e.com')).toBe(true);
        });

        it('should reject invalid emails', function () {
            expect(formFn.verification('email', 'not-an-email')).toBe(false);
            expect(formFn.verification('email', '@missing.com')).toBe(false);
            expect(formFn.verification('email', 'user@')).toBe(false);
        });
    });

    describe('type = "phone"', function () {
        it('should validate 11-digit Chinese mobile numbers', function () {
            expect(formFn.verification('phone', '13800138000')).toBe(true);
            expect(formFn.verification('phone', '18612345678')).toBe(true);
        });

        it('should reject invalid phone numbers', function () {
            expect(formFn.verification('phone', '12345')).toBe(false);
            expect(formFn.verification('phone', '0138001380001')).toBe(false);
            expect(formFn.verification('phone', 'abcdefghijk')).toBe(false);
        });
    });

    describe('type = "idcar" (ID card)', function () {
        it('should validate 15-digit ID numbers', function () {
            expect(formFn.verification('idcar', '123456789012345')).toBe(true);
        });

        it('should validate 18-digit ID numbers', function () {
            expect(formFn.verification('idcar', '123456789012345678')).toBe(true);
        });

        it('should reject short non-matching strings', function () {
            expect(formFn.verification('idcar', '12345678')).toBe(false);
            expect(formFn.verification('idcar', 'abcdefghijklmno')).toBe(false);
        });

        // Note: the source regex /^\d{15}|\d{18}$/ has an operator-precedence
        // quirk — `^` only anchors the first alternative and `$` only the
        // second, so strings longer than 15 digits can match the ^\d{15} branch.
        it('should match strings of 15+ digits due to regex precedence', function () {
            expect(formFn.verification('idcar', '12345678901234567')).toBe(true);
        });
    });
});
