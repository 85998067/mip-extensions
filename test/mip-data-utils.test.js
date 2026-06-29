/**
 * @file Tests for data utility functions in mip-ad-ecom/data.js and mip-custom/data.js
 * @description Both modules expose getSubString and addPaths as pure helpers.
 */

var path = require('path');
var helper = require('./amd-helper');

// We test both data modules since they share the same utility functions
var ecomDataPath = path.resolve(__dirname, '../src/mip-ad-ecom/data.js');
var customDataPath = path.resolve(__dirname, '../src/mip-custom/data.js');

function loadDataModule(filePath) {
    return helper.loadAmdModule(filePath);
}

describe.each([
    ['mip-ad-ecom/data', ecomDataPath],
    ['mip-custom/data', customDataPath]
])('%s — utility functions', function (label, filePath) {

    var data;

    beforeAll(function () {
        data = loadDataModule(filePath);
    });

    describe('subStr (getSubString)', function () {
        it('should extract first capture group by default', function () {
            var result = data.subStr('/c/s/www.example.com', /\/c\/s\/(\S*)/);
            expect(result).toBe('www.example.com');
        });

        it('should return empty string when no match', function () {
            var result = data.subStr('no-match-here', /\/c\/(\S*)/);
            expect(result).toBe('');
        });

        it('should return full match when pos is truthy', function () {
            var result = data.subStr('/c/s/www.example.com', /\/c\/s\/(\S*)/, 1);
            expect(result).toBe('/c/s/www.example.com');
        });

        it('should handle regex with no capture group', function () {
            var result = data.subStr('hello', /hello/);
            expect(result).toBe('');
        });
    });

    describe('addPaths', function () {
        it('should prepend domain to each path value', function () {
            var config = {
                domain: 'https://example.com/',
                paths: {
                    'a': 'static/a',
                    'b': 'static/b'
                }
            };
            var result = data.addPaths(config);
            expect(result.paths['a']).toBe('https://example.com/static/a');
            expect(result.paths['b']).toBe('https://example.com/static/b');
        });

        it('should return config unchanged if no paths', function () {
            var config = {domain: 'https://example.com/'};
            var result = data.addPaths(config);
            expect(result).toEqual(config);
        });
    });

    describe('regexs', function () {
        it('should have expected regex keys', function () {
            expect(data.regexs).toHaveProperty('script');
            expect(data.regexs).toHaveProperty('style');
            expect(data.regexs).toHaveProperty('regHttp');
            expect(data.regexs).toHaveProperty('regHttps');
            expect(data.regexs).toHaveProperty('domain');
        });

        it('domain regex should match baidu.com URLs', function () {
            expect(data.regexs.domain.test('https://www.baidu.com')).toBe(true);
            expect(data.regexs.domain.test('http://m.baidu.com')).toBe(true);
            expect(data.regexs.domain.test('https://example.com')).toBe(false);
        });

        it('regHttp should extract path after /c/', function () {
            var match = '/c/www.example.com/page'.match(data.regexs.regHttp);
            expect(match).not.toBeNull();
            expect(match[1]).toBe('www.example.com/page');
        });

        it('regHttps should extract path after /c/s/', function () {
            var match = '/c/s/www.example.com/page'.match(data.regexs.regHttps);
            expect(match).not.toBeNull();
            expect(match[1]).toBe('www.example.com/page');
        });
    });

    describe('getHashData', function () {
        it('should return empty string when MIP.hash is not available', function () {
            expect(data.getHashData('someKey')).toBe('');
        });
    });

    describe('module constants', function () {
        it('should export domain', function () {
            expect(data.domain).toBe('https://mipengine.baidu.com/');
        });

        it('should export ajaxUrl', function () {
            expect(data.ajaxUrl).toContain('https://mipengine.baidu.com/');
        });
    });
});
