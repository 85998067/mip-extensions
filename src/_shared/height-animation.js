/**
 * @file Shared height animation utility
 *
 * Make height transition for elements with unknown height.
 * Extracted from mip-accordion and mip-showmore where it was duplicated.
 *
 * @author liangjiaying<jiaojiaomao220@163.com>
 */
define(function (require) {

    var DEFAULT_TRANSITION_TIME = 0.24;
    var MAX_TRANSITION_TIME = 1;

    /**
     * Parse and clamp a transition time value.
     *
     * @param  {*}      raw  raw value (may be undefined, NaN, or a numeric string)
     * @return {number}      clamped transition time in seconds
     */
    function parseTransitionTime(raw) {
        if (raw === undefined || raw === null || isNaN(raw)) {
            return DEFAULT_TRANSITION_TIME;
        }
        return Math.min(Math.abs(parseFloat(raw)), MAX_TRANSITION_TIME);
    }

    /**
     * Animate an element's height between two values.
     *
     * @param {Object} opt options
     * @param {HTMLElement} opt.ele            target DOM element
     * @param {string}      opt.type           "fold" or "unfold"
     * @param {number}      [opt.transitionTime] seconds, default 0.24
     * @param {string}      [opt.tarHeight]    target height (CSS value)
     * @param {string}      [opt.oriHeight]    origin height (CSS value)
     * @param {Function}    [opt.cbFun]        callback after animation
     * @return {Array}      array of timeout/raf IDs for cleanup
     */
    function heightAni(opt) {
        var element = opt.ele;
        var type = opt.type;
        var timeoutIds = [];

        if (!type || !element) {
            return timeoutIds;
        }

        var transitionTime = parseTransitionTime(opt.transitionTime);

        var oriHeight = (opt.oriHeight !== undefined
            ? opt.oriHeight
            : getComputedStyle(element).height);
        var tarHeight;
        var cbFun = opt.cbFun || function () {};

        if (type === 'unfold') {
            if (opt.tarHeight !== undefined) {
                tarHeight = opt.tarHeight;
            }
            else {
                element.style.transition = 'height 0s';
                element.style.height = 'auto';
                tarHeight = getComputedStyle(element).height;
            }

            var t1 = setTimeout(function () {
                element.style.transition = 'height 0s';
                element.style.height = 'auto';
            }, transitionTime * 1000);
            timeoutIds.push(t1);
        }
        else if (type === 'fold') {
            tarHeight = opt.tarHeight || 0;
        }

        element.style.height = oriHeight;
        element.style.transition = 'height ' + transitionTime + 's';

        var t2 = (typeof requestAnimationFrame === 'function')
            ? requestAnimationFrame(function () {
                element.style.height = tarHeight;
            })
            : setTimeout(function () {
                element.style.height = tarHeight;
            }, 10);

        var t3 = setTimeout(function () {
            cbFun();
        }, transitionTime * 1000);

        timeoutIds.push(t2);
        timeoutIds.push(t3);

        return timeoutIds;
    }

    return {
        heightAni: heightAni,
        parseTransitionTime: parseTransitionTime
    };
});
