/**
 * @file Tests for mip-bind/mip-deps.js — Deps class
 */

var path = require('path');
var helper = require('./amd-helper');

var filePath = path.resolve(__dirname, '../src/mip-bind/mip-deps.js');

describe('mip-bind/mip-deps — Deps', function () {

    var Deps;

    beforeEach(function () {
        // Reload module each time to reset uid counter
        Deps = helper.loadAmdModule(filePath);
    });

    it('should create Deps instances with incrementing ids', function () {
        var d1 = new Deps();
        var d2 = new Deps();
        expect(d2.id).toBe(d1.id + 1);
    });

    it('should initialise with an empty subs array', function () {
        var d = new Deps();
        expect(d.subs).toEqual([]);
    });

    describe('addWatcher', function () {
        it('should call Deps.target.addWatcher with itself', function () {
            var d = new Deps();
            var mockWatcher = {addWatcher: jest.fn()};
            Deps.target = mockWatcher;
            d.addWatcher();
            expect(mockWatcher.addWatcher).toHaveBeenCalledWith(d);
            Deps.target = null;
        });
    });

    describe('notify', function () {
        it('should call update on every subscriber', function () {
            var d = new Deps();
            var sub1 = {update: jest.fn()};
            var sub2 = {update: jest.fn()};
            d.subs.push(sub1, sub2);

            d.notify();
            expect(sub1.update).toHaveBeenCalledTimes(1);
            expect(sub2.update).toHaveBeenCalledTimes(1);
        });

        it('should handle empty subs without error', function () {
            var d = new Deps();
            expect(function () { d.notify(); }).not.toThrow();
        });
    });

    describe('update', function () {
        it('should call watcher.update if watcher has an update method', function () {
            var d = new Deps();
            var watcher = {update: jest.fn()};
            d.update(watcher);
            expect(watcher.update).toHaveBeenCalledTimes(1);
        });

        it('should not throw if watcher is null or undefined', function () {
            var d = new Deps();
            expect(function () { d.update(null); }).not.toThrow();
            expect(function () { d.update(undefined); }).not.toThrow();
        });

        it('should not throw if watcher has no update method', function () {
            var d = new Deps();
            expect(function () { d.update({}); }).not.toThrow();
        });
    });
});
