/**
 * @file Shared DOM rendering for ecom-style ad components
 *
 * Extracted from mip-custom/dom and mip-ad-ecom/dom where getCss,
 * renderStyleOrScript, createTemplateNode, createCustomNode,
 * getConfigScriptElement, addPlaceholder, and removePlaceholder
 * were duplicated.
 */
define(function (require) {

    var util = require('util');
    var templates = require('templates');
    var fixedElement = require('fixed-element');

    /**
     * Parse a CSS property value as an integer.
     *
     * @param  {HTMLElement} elem  DOM node
     * @param  {string}      style CSS property name
     * @return {number}            integer value or 0
     */
    function getCss(elem, style) {
        var res = parseInt(util.css(elem, style), 10);
        return res || 0;
    }

    /**
     * Extract and inject style or script blocks from a template string.
     *
     * @param {string}      str       raw template string
     * @param {RegExp}      reg       regex to match style/script blocks
     * @param {string}      tag       'style' or 'script'
     * @param {string}      attr      attribute marker for dedup
     * @param {HTMLElement} container parent to append into
     */
    function renderStyleOrScript(str, reg, tag, attr, container) {
        var node = container.querySelector(tag + '[' + attr + ']') || document.createElement(tag);
        node.setAttribute(attr, '');
        var substrs = str.match(reg);
        substrs && substrs.forEach(function (tmp) {
            var innerReg = new RegExp('<' + tag + '>([\\S\\s]*)</' + tag + '>', 'g');
            var substr = innerReg.exec(tmp);
            var innerhtml = substr && substr[1] ? substr[1] : '';

            if (node.innerHTML.indexOf(innerhtml) === -1) {
                node.innerHTML += innerhtml;
            }
        });

        container.appendChild(node);
    }

    /**
     * Create a <template type="mip-mustache"> node.
     *
     * @param  {string}  html raw HTML for inner content
     * @param  {Object}  dataProcessor  data module with subStr and regexs
     * @param  {string}  [id] template id
     * @return {HTMLElement}  template element
     */
    function createTemplateNode(html, dataProcessor, id) {
        var tpl = document.createElement('template');
        tpl.setAttribute('type', 'mip-mustache');
        if (id) {
            tpl.id = id;
        }
        tpl.innerHTML = dataProcessor.subStr(html, dataProcessor.regexs.innerHtml);
        return tpl;
    }

    /**
     * Create a custom MIP element node from an HTML string.
     *
     * @param  {string} html           raw HTML with tag and attributes
     * @param  {string} customTag      the custom element tag name
     * @param  {Object} dataProcessor  data module with subStr and regexs
     * @param  {Object} [opts]         extra options
     * @param  {boolean} [opts.generateId] whether to generate a random template id
     * @return {HTMLElement}           custom element node
     */
    function createCustomNode(html, customTag, dataProcessor, opts) {
        opts = opts || {};
        var node = document.createElement(customTag);
        var tagandAttrs = dataProcessor.subStr(html, dataProcessor.regexs.tagandAttr).split(' ');

        for (var i = 0; i < tagandAttrs.length; i++) {
            var attrs = tagandAttrs[i].split('=');
            if (attrs[0] && attrs[1]) {
                node.setAttribute(attrs[0], attrs[1].replace(/"/ig, ''));
            }
        }

        var id = opts.generateId
            ? customTag + '-' + Math.random().toString(36).slice(2)
            : null;
        if (id) {
            node.setAttribute('template', id);
        }
        node.appendChild(createTemplateNode(html, dataProcessor, id));
        return node;
    }

    /**
     * Get the <script type="application/json"> config element.
     *
     * @param  {HTMLElement} elem          component element
     * @param  {boolean}     [checkForAttr] also look for script[for="{id}"] outside
     * @return {HTMLScriptElement|undefined}
     */
    function getConfigScriptElement(elem, checkForAttr) {
        if (!elem) {
            return;
        }
        var scriptJson = elem.querySelector('script[type="application/json"]');
        if (!scriptJson && checkForAttr) {
            scriptJson = document.querySelector('script[for="' + elem.id + '"]');
        }
        return scriptJson;
    }

    /**
     * Add a loading placeholder to a component element.
     *
     * @param {HTMLElement} element   component element
     * @param {string}      cssPrefix CSS class prefix (e.g. 'mip-custom' or 'mip-ad-ecom')
     * @return {HTMLElement}          the placeholder element
     */
    function addPlaceholder(element, cssPrefix) {
        var placeholder = document.createElement('div');
        placeholder.classList.add(cssPrefix + '-placeholder');
        placeholder.setAttribute(cssPrefix + '-container', '');
        placeholder.innerHTML = ''
            + '<span class="' + cssPrefix + '-placeholder-title"></span>'
            + '<span class="' + cssPrefix + '-placeholder-text text1"></span>'
            + '<span class="' + cssPrefix + '-placeholder-text text2"></span>'
            + '<span class="' + cssPrefix + '-placeholder-text text3"></span>'
            + '<span class="' + cssPrefix + '-placeholder-space"></span>'
            + '<span class="' + cssPrefix + '-placeholder-title"></span>'
            + '<span class="' + cssPrefix + '-placeholder-text text1"></span>'
            + '<span class="' + cssPrefix + '-placeholder-text text2"></span>'
            + '<span class="' + cssPrefix + '-placeholder-text text3"></span>';
        element.appendChild(placeholder);
        return placeholder;
    }

    /**
     * Remove a placeholder with a fade-out transition.
     *
     * @param {HTMLElement} placeholder the placeholder element
     */
    function removePlaceholder(placeholder) {
        placeholder.classList.add('fadeout');
        var onEnd = function () {
            placeholder.remove();
        };
        placeholder.addEventListener('transitionend', onEnd, false);
        placeholder.addEventListener('webkitTransitionend', onEnd, false);
    }

    return {
        getCss: getCss,
        renderStyleOrScript: renderStyleOrScript,
        createTemplateNode: createTemplateNode,
        createCustomNode: createCustomNode,
        getConfigScriptElement: getConfigScriptElement,
        addPlaceholder: addPlaceholder,
        removePlaceholder: removePlaceholder
    };
});
