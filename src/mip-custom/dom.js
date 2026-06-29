/**
 * @file mip-custom/dom
 * @author pearl
 */
define(function (require) {

    var util = require('util');
    var templates = require('templates');
    var fixedElement = require('fixed-element');
    var ecomDom = require('_shared/ecom-dom');

    var log = require('mip-custom/log');
    var dataProcessor = require('mip-custom/data');
    var regexs = dataProcessor.regexs;

    var maxzIndex = 0;
    var excr = 44;

    var getCss = ecomDom.getCss;

    /**
     * [moveToFixedLayer 需要悬浮的组件外层嵌套mip-fixed并移动到 fixed layer]
     *
     * @param  {DOM} element    mip-custom 节点
     * @param  {DOM} customNode 定制化组件节点
     * @param  {DOM} container  装载定制化组件节点的容器
     */
    function moveToFixedLayer(element, customNode, container) {
        var type = customNode.getAttribute('mip-fixed');
        var top = customNode.getAttribute('top') || null;
        var bot = customNode.getAttribute('bottom') || null;
        var fixedParent = document.createElement('mip-fixed');

        // 兼容 酷派手机 UC 浏览器
        if (util.platform.isIos()) {
            container.remove();
            excr = 10;
        }

        // 存在悬浮时, 设置距离 top/bottom 的距离
        if (customNode.hasAttribute('top') && top) {
            util.css(fixedParent, {top: top});
        }
        if (customNode.hasAttribute('bottom') && bot) {
            util.css(fixedParent, {bottom: bot});
        }
        fixedParent.setAttribute('type', type);
        fixedParent.appendChild(customNode);
        element.appendChild(fixedParent);

        // 初始化底部fixed元素一开始在页面外部, 动画滑入页面
        // 预先增加下移样式，当元素被插入页面后（setTimeout执行），动画执行。
        if (type === 'bottom') {
            fixedParent.classList.add('mip-custom-transit-from-bottom');
            setTimeout(function () {
                fixedParent.classList.add('mip-custom-transit-end');
            }, 0);
        }

        // 结果页打开, 移动到 fixed layer
        if (fixedElement._fixedLayer) {
            fixedElement.setFixedElement([fixedParent], true);
            // 为悬浮节点添加代理事件
            proxyLink(customNode, fixedElement._fixedLayer);
        }
    }

    var renderStyleOrScript = ecomDom.renderStyleOrScript;

    function createCustomNode(html, customTag) {
        return ecomDom.createCustomNode(html, customTag, dataProcessor);
    }

    /**
     * [renderHtml 渲染html]
     *
     * @param  {DOM}     element   mip-custom 节点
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
        itemNode.setAttribute('mip-custom-item', len);
        // XXX work around: 由于需要在template渲染后把渲染结果插入到itemNode，container里面，
        // 只能把这些参数绑定在 customNode 里传给render.then中，通过res.element.itemNode获取
        customNode.itemNode = itemNode;
        customNode.container = container;

        if (customNode.hasAttribute('mip-fixed')) {
            moveToFixedLayer(element, customNode, container);
        }

        // 模板渲染
        templates.render(customNode, result, true).then(function (res) {
            res.element.innerHTML = res.html;
            // XXX: 在模板渲染resolve后把custom element插入到页面
            // 防止组件先插入页面后触发firstInviewCallback方法，但内容只有待渲染的template，
            // 此时在组件中获取不到渲染后dom，无法绑定事件
            res.element.itemNode.appendChild(res.element);
            res.element.container.appendChild(res.element.itemNode);

            if (res.element.hasAttribute('mip-fixed')
                && res.element.getAttribute('mip-fixed') === 'bottom') {
                moveToFixedLayer(element, customNode, container);
                fixedElement.setPlaceholder();
                var zIndex = getCss(res.element.parentNode, 'z-index');

                if (zIndex >= maxzIndex) {
                    maxzIndex = zIndex;
                    fixedElement.setPlaceholder(getCss(res.element, 'height') - excr);
                }
            }
        });

        return customTag;
    }

    /**
     * [render dom 渲染]
     *
     * @param  {DOM}   element   mip-custom 节点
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
            renderStyleOrScript(str, regexs.style, 'style', 'mip-custom-css', document.head);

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
     * @param  {DOM} element    mip-custom, 只监听当前组件下的 a 标签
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
                log.sendLog(logUrl, {});
            }
            else {
                this.href = logUrl;
            }
        });
    }


    function getConfigScriptElement(elem) {
        return ecomDom.getConfigScriptElement(elem);
    }

    function addPlaceholder() {
        this.placeholder = ecomDom.addPlaceholder(this.element, 'mip-custom');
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
