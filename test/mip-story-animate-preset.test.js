/**
 * @file Tests for mip-story/animate-preset.js
 */

var path = require('path');
var helper = require('./amd-helper');

var filePath = path.resolve(__dirname, '../src/mip-story/animate-preset.js');
var presets = helper.loadAmdModule(filePath);

describe('mip-story/animate-preset', function () {

    it('should export a preset object with known animation names', function () {
        var expectedNames = [
            'fade-in', 'fly-in-top', 'fly-in-bottom', 'fly-in-left', 'fly-in-right',
            'fade-in-top', 'fade-in-bottom', 'fade-in-left', 'fade-in-right',
            'scale-in', 'twirl-in',
            'whoosh-in-left', 'whoosh-in-right',
            'rotate-in-left', 'rotate-in-right'
        ];
        expectedNames.forEach(function (name) {
            expect(presets).toHaveProperty(name);
        });
    });

    describe('fade-in', function () {
        it('should have static keyframes from opacity 0 to 1', function () {
            var preset = presets['fade-in'];
            expect(preset.duration).toBe(500);
            expect(preset.easing).toBe('ease-in');
            expect(preset.keyframes).toEqual([{opacity: 0}, {opacity: 1}]);
        });
    });

    describe('fly-in-top', function () {
        it('should compute keyframes based on offset', function () {
            var preset = presets['fly-in-top'];
            var offset = {top: 100, height: 50, left: 0, width: 0, pageHeight: 800, pageWidth: 400};
            var kf = preset.keyframes(offset);
            expect(kf).toHaveLength(2);
            expect(kf[0].transform).toBe('translate3d(0, -150px, 0)');
            expect(kf[1].transform).toBe('translate3d(0, 0, 0)');
        });
    });

    describe('fly-in-bottom', function () {
        it('should compute keyframes using pageHeight', function () {
            var preset = presets['fly-in-bottom'];
            var offset = {top: 200, height: 50, left: 0, width: 0, pageHeight: 800, pageWidth: 400};
            var kf = preset.keyframes(offset);
            expect(kf[0].transform).toBe('translate3d(0, 600px, 0)');
        });
    });

    describe('fly-in-left', function () {
        it('should compute negative x offset', function () {
            var preset = presets['fly-in-left'];
            var offset = {top: 0, height: 0, left: 60, width: 100, pageHeight: 800, pageWidth: 400};
            var kf = preset.keyframes(offset);
            expect(kf[0].transform).toBe('translate3d(-160px, 0, 0)');
        });
    });

    describe('fly-in-right', function () {
        it('should compute positive x offset using pageWidth', function () {
            var preset = presets['fly-in-right'];
            var offset = {top: 0, height: 0, left: 60, width: 100, pageHeight: 800, pageWidth: 400};
            var kf = preset.keyframes(offset);
            expect(kf[0].transform).toBe('translate3d(340px, 0, 0)');
        });
    });

    describe('scale-in', function () {
        it('should scale from 1 to 1.1', function () {
            var preset = presets['scale-in'];
            expect(preset.duration).toBe(1000);
            var kf = preset.keyframes({});
            expect(kf[0].transform).toBe('scale(1)');
            expect(kf[1].transform).toBe('scale(1.1)');
        });
    });

    describe('twirl-in', function () {
        it('should have static keyframes with rotation', function () {
            var preset = presets['twirl-in'];
            expect(preset.duration).toBe(1000);
            expect(preset.keyframes[0].opacity).toBe(0);
            expect(preset.keyframes[1].opacity).toBe(1);
        });
    });

    describe('whoosh-in-left', function () {
        it('should scale and translate from left', function () {
            var preset = presets['whoosh-in-left'];
            var offset = {left: 30, width: 70, top: 0, height: 0, pageHeight: 800, pageWidth: 400};
            var kf = preset.keyframes(offset);
            expect(kf[0].opacity).toBe(0);
            expect(kf[0].transform).toContain('-100px');
            expect(kf[0].transform).toContain('scale(.15)');
            expect(kf[1].opacity).toBe(1);
        });
    });

    describe('rotate-in-left', function () {
        it('should rotate -360deg from left', function () {
            var preset = presets['rotate-in-left'];
            var offset = {left: 20, width: 80, top: 0, height: 0, pageHeight: 800, pageWidth: 400};
            var kf = preset.keyframes(offset);
            expect(kf[0].transform).toContain('-100px');
            expect(kf[0].transform).toContain('rotate(-360deg)');
        });
    });

    describe('rotate-in-right', function () {
        it('should rotate 360deg from right', function () {
            var preset = presets['rotate-in-right'];
            var offset = {left: 20, width: 80, top: 0, height: 0, pageHeight: 800, pageWidth: 400};
            var kf = preset.keyframes(offset);
            expect(kf[0].transform).toContain('100px');
            expect(kf[0].transform).toContain('rotate(360deg)');
        });
    });

    it('all presets should have duration, easing, delay, and keyframes', function () {
        Object.keys(presets).forEach(function (name) {
            var p = presets[name];
            expect(typeof p.duration).toBe('number');
            expect(typeof p.easing).toBe('string');
            expect(p.delay).toBeDefined();
            expect(p.keyframes).toBeDefined();
        });
    });
});
