/**
 * @file Tests for mip-install-serviceworker/util.js — endsWith, removeFragment, isSecureUrl
 */

var path = require('path');
var helper = require('./amd-helper');

var filePath = path.resolve(__dirname, '../src/mip-install-serviceworker/util.js');

describe('mip-install-serviceworker/util', function () {

    var util;

    beforeAll(function () {
        // parseUrl uses document.createElement, so we provide a minimal mock
        var mockDocument = {
            createElement: function () {
                // Return a mock anchor element
                return {
                    href: '',
                    protocol: '',
                    host: '',
                    hostname: '',
                    port: '',
                    pathname: '/',
                    search: '',
                    hash: '',
                    origin: null
                };
            }
        };
        util = helper.loadAmdModule(filePath, {}, {document: mockDocument});
    });

    describe('endsWith', function () {
        it('should return true when string ends with suffix', function () {
            expect(util.endsWith('hello world', 'world')).toBe(true);
            expect(util.endsWith('abc', 'c')).toBe(true);
            expect(util.endsWith('test.localhost', '.localhost')).toBe(true);
        });

        it('should return false when string does not end with suffix', function () {
            expect(util.endsWith('hello world', 'hello')).toBe(false);
            expect(util.endsWith('abc', 'd')).toBe(false);
        });

        it('should return true for exact match', function () {
            expect(util.endsWith('abc', 'abc')).toBe(true);
        });

        it('should return false when suffix is longer than string', function () {
            expect(util.endsWith('ab', 'abc')).toBe(false);
        });

        it('should handle empty suffix', function () {
            expect(util.endsWith('abc', '')).toBe(true);
        });
    });

    describe('removeFragment', function () {
        it('should remove fragment from URL', function () {
            expect(util.removeFragment('http://example.com/page#section')).toBe('http://example.com/page');
        });

        it('should return same URL if no fragment', function () {
            expect(util.removeFragment('http://example.com/page')).toBe('http://example.com/page');
        });

        it('should handle URL with only a hash', function () {
            expect(util.removeFragment('#top')).toBe('');
        });

        it('should remove everything after first #', function () {
            expect(util.removeFragment('http://example.com#a#b')).toBe('http://example.com');
        });

        it('should handle empty string', function () {
            expect(util.removeFragment('')).toBe('');
        });
    });

    describe('isSecureUrl', function () {
        it('should return true for https URLs', function () {
            expect(util.isSecureUrl({protocol: 'https:', hostname: 'example.com'})).toBe(true);
        });

        it('should return true for localhost', function () {
            expect(util.isSecureUrl({protocol: 'http:', hostname: 'localhost'})).toBe(true);
        });

        it('should return true for *.localhost', function () {
            expect(util.isSecureUrl({protocol: 'http:', hostname: 'test.localhost'})).toBe(true);
        });

        it('should return false for plain http non-localhost', function () {
            expect(util.isSecureUrl({protocol: 'http:', hostname: 'example.com'})).toBe(false);
        });
    });
});
