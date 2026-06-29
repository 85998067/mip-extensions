/**
 * @file mip-ad-ecom/dom
 * @author JennyL
 */
define(function (require) {

    var util = require('util');
    var templates = require('templates');
    var fixedElement = require('fixed-element');
    var ecomDom = require('_shared/ecom-dom');

    // var log = require('mip-ad-ecom/log');
    var dataProcessor = require('mip-ad-ecom/data');
    var regexs = dataProcessor.regexs;

    var maxzIndex = 0;
    var excr = 44;

    var getCss = ecomDom.getCss;
    var renderStyleOrScript = ecomDom.renderStyleOrScript;

    function createCustomNode(html, customTag) {
        return ecomDom.createCustomNode(html, customTag, dataProcessor, {generateId: true});
    }

    /**
     * [renderHtml 渲染html]
     *
     * @param  {DOM}     element   mip-ad-ecom 节点
     * @param  {string}  str       返回的 tpl 字符串
     * @param  {integer} len       模块中第几个组件
     * @param  {Object}  result    渲染mustache模板的数据
     * @param  {DOM}     container 装载定制化组件节点的容器
     * @return {string}  customTag 定制化组件标签
     */
    function renderHtml(element, str, len, result, container) {
        var html = str.replace(regexs.script, '').replace(regexs.style, '');
        var customTag = (new RegExp(regexs.tag, 'g')).exec(html);
        customTag = customTag && customTag[1] ? customTag[1] : null;

        if (!customTag) {
            return null;
        }

        // html 处理
        var customNode = createCustomNode(html, customTag);
        var itemNode = document.createElement('div');
        itemNode.setAttribute('mip-ad-ecom-item', len);
        itemNode.appendChild(customNode);
        container.appendChild(itemNode);
        // 模板渲染
        templates.render(customNode, result, true).then(function (res) {
            res.element.innerHTML = res.html;

            if (res.element.hasAttribute('mip-fixed')
                && res.element.parentNode.getAttribute('type') === 'bottom') {
                fixedElement.setPlaceholder();
                var zIndex = getCss(res.element.parentNode, 'z-index');

                if (zIndex >= maxzIndex) {
                    maxzIndex = zIndex;
                    // alert(getCss(res.element, 'height') - 10)
                    fixedElement.setPlaceholder(getCss(res.element, 'height') - excr);
                }
            }
        });

        return customTag;
    }

    /**
     * [render dom 渲染]
     *
     * @param  {DOM}   element   mip-ad-ecom 节点
     * @param  {Array} tplData   渲染mustache模板的数据数组
     * @param  {DOM}   container 装载定制化组件节点的容器
     */
    function render(element, tplData, container) {
        for (var len = 0; len < tplData.length; len++) {

            // 某条结果为空时不渲染此条结果
            var result = tplData[len].tplData;
            if (!result || (result instanceof Array && !result.length)
                || (result instanceof Object && !Object.keys(result).length)) {
                continue;
            }

            // 某条结果 tpl 为空时不渲染此条结果
            var str = tplData[len].tpl ? decodeURIComponent(tplData[len].tpl) : null;
            if (!str) {
                continue;
            }

            // style 处理
            renderStyleOrScript(str, regexs.style, 'style', 'mip-ad-ecom-css', document.head);

            // html 处理
            var customTag = renderHtml(element, str, len, result, container);

            if (!customTag) {
                continue;
            }

            // script 处理
            renderStyleOrScript(str, regexs.script, 'script', customTag, document.body);

        }
    }

    /**
     * [proxyLink a 标签事件代理]
     *
     * @param  {DOM} element    mip-ad-ecom, 只监听当前组件下的 a 标签
     * @param  {DOM} fixedLayer fixed body
     */
    function proxyLink(element, fixedLayer) {
        util.event.delegate(element, 'a', 'click', function (event) {
            if (this.hasAttribute('mip-link') || /clk_info/.test(this.href)) {
                return;
            }

            // 处理需要单独发送日志的 a 标签
            var link = this.getAttribute('data-log-href');

            var path = null;
            if (fixedLayer) {
                path = log.getXPath(this, fixedLayer);
                path.unshift('.mip-fixedlayer');
            }
            else {
                path = log.getXPath(this, element);
            }
            var xpath = path ? path.join('_') : '';

            var logUrl = (link) ? link : this.href;
            logUrl += ((logUrl[logUrl.length - 1] === '&') ? '' : '&')
                      + 'clk_info=' + JSON.stringify({xpath: xpath});
            if (link) {
                // log.sendLog(logUrl, {});
            }
            else {
                this.href = logUrl;
            }
        });
    }


    function getConfigScriptElement(elem) {
        return ecomDom.getConfigScriptElement(elem, true);
    }

    function addPlaceholder() {
        this.placeholder = ecomDom.addPlaceholder(this.element, 'mip-ad-ecom');
    }

    function removePlaceholder() {
        ecomDom.removePlaceholder(this.placeholder);
    }

    return {
        render: render,
        proxyLink: proxyLink,
        getConfigScriptElement: getConfigScriptElement,
        addPlaceholder: addPlaceholder,
        removePlaceholder: removePlaceholder
    };
});
