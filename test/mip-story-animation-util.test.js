/**
 * @file Tests for mip-story/animation-util.js — timeStrFormat
 */

var path = require('path');
var helper = require('./amd-helper');

var filePath = path.resolve(__dirname, '../src/mip-story/animation-util.js');
var mod = helper.loadAmdModule(filePath);
var timeStrFormat = mod.timeStrFormat;

describe('mip-story/animation-util — timeStrFormat', function () {

    it('should return 0 for falsy input', function () {
        expect(timeStrFormat(null)).toBe(0);
        expect(timeStrFormat(undefined)).toBe(0);
        expect(timeStrFormat('')).toBe(0);
        expect(timeStrFormat(0)).toBe(0);
    });

    it('should parse millisecond strings', function () {
        expect(timeStrFormat('100ms')).toBe(100);
        expect(timeStrFormat('0ms')).toBe(0);
        expect(timeStrFormat('1500ms')).toBe(1500);
    });

    it('should parse second strings', function () {
        expect(timeStrFormat('1s')).toBe(1000);
        expect(timeStrFormat('2.5s')).toBe(2500);
        expect(timeStrFormat('0.3s')).toBe(300);
    });

    it('should handle pure numbers by treating them as ms', function () {
        expect(timeStrFormat(500)).toBe(500);
        expect(timeStrFormat('200')).toBe(200);
    });

    it('should be case-insensitive', function () {
        expect(timeStrFormat('100MS')).toBe(100);
        expect(timeStrFormat('2S')).toBe(2000);
    });

    it('should return 0 for invalid strings', function () {
        expect(timeStrFormat('abc')).toBe(0);
        expect(timeStrFormat('10x')).toBe(0);
    });
});
