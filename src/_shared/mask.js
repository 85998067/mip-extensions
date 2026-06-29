/**
 * @file Shared mask/overlay utility
 *
 * Extracted from mip-lightbox and mip-sidebar where mask creation
 * and show/hide logic was duplicated.
 */
define(function (require) {

    var util = require('util');

    /**
     * Create a mask element and append it as a sibling of the given element.
     *
     * @param {Object}      opts
     * @param {HTMLElement}  opts.element       the component element (mask is appended as sibling)
     * @param {string}       opts.id            mask element id
     * @param {string}       [opts.className]   CSS class for the mask
     * @param {string}       [opts.closeTarget] id used in on="tap:{id}.close"
     * @param {boolean}      [opts.preventTouch] whether to prevent touchmove (default true)
     * @param {Object}       [opts.extraAttrs]  extra attributes to set {key: value}
     * @return {HTMLElement} the mask element
     */
    function createMask(opts) {
        var mask = document.createElement('div');
        mask.id = opts.id;
        if (opts.className) {
            mask.className = opts.className;
        }
        if (opts.closeTarget) {
            mask.setAttribute('on', 'tap:' + opts.closeTarget + '.close');
        }

        var extraAttrs = opts.extraAttrs || {};
        for (var key in extraAttrs) {
            if (extraAttrs.hasOwnProperty(key)) {
                mask.setAttribute(key, extraAttrs[key]);
            }
        }

        opts.element.parentNode.appendChild(mask);

        if (opts.preventTouch !== false) {
            mask.addEventListener('touchmove', function (evt) {
                evt.preventDefault();
            }, false);
        }

        return mask;
    }

    /**
     * Show a mask element.
     *
     * @param {HTMLElement} maskElement the mask DOM node
     */
    function showMask(maskElement) {
        if (maskElement) {
            util.css(maskElement, {display: 'block'});
        }
    }

    /**
     * Hide a mask element.
     *
     * @param {HTMLElement} maskElement the mask DOM node
     */
    function hideMask(maskElement) {
        if (maskElement) {
            util.css(maskElement, {display: 'none'});
        }
    }

    return {
        createMask: createMask,
        showMask: showMask,
        hideMask: hideMask
    };
});
