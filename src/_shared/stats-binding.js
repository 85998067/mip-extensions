/**
 * @file Shared stats event-binding utility
 *
 * Extracted from mip-stats-baidu and mip-stats-cnzz where bindEle,
 * eventHandler, and buildArray were nearly identical.
 */
define(function (require) {

    /**
     * Parse a stats data string into an array.
     * Handles both JSON arrays and legacy string format "[a, b, c]".
     *
     * @param  {string|Array} arrayStr stats config data
     * @return {Array|undefined}
     */
    function buildArray(arrayStr) {
        if (!arrayStr) {
            return;
        }
        if (typeof arrayStr === 'object') {
            return arrayStr;
        }

        var strArr = arrayStr.slice(1, arrayStr.length - 1).split(',');
        var newArray = [];

        for (var index = 0; index < strArr.length; index++) {
            var item = strArr[index].replace(/(^\s*)|(\s*$)/g, '').replace(/\'/g, '');
            if (item === 'false' || item === 'true') {
                item = Boolean(item);
            }
            newArray.push(item);
        }
        return newArray;
    }

    /**
     * Bind stat-tracking events to DOM elements.
     *
     * @param {Object}   opts
     * @param {string}   opts.attrName   data attribute name (e.g. 'data-stats-baidu-obj')
     * @param {Function} opts.pushData   callback to push tracking data, e.g. function(data) { _hmt.push(data); }
     * @param {Function} [opts.createGesture] optional function(element) to handle tap events
     */
    function bindEle(opts) {
        var attrName = opts.attrName;
        var pushData = opts.pushData;
        var createGesture = opts.createGesture;

        var tagBox = document.querySelectorAll('*[' + attrName + ']');

        for (var index = 0; index < tagBox.length; index++) {
            var statusData = tagBox[index].getAttribute(attrName);

            if (!statusData) {
                continue;
            }

            try {
                statusData = JSON.parse(decodeURIComponent(statusData));
            }
            catch (e) {
                console.warn('事件追踪' + attrName + '数据不正确');
                continue;
            }

            var eventType = statusData.type;

            if (!statusData.data) {
                continue;
            }

            var data = buildArray(statusData.data);

            if (eventType !== 'click' && eventType !== 'mouseup' && eventType !== 'load') {
                continue;
            }

            if (tagBox[index].classList.contains('mip-stats-eventload')) {
                continue;
            }

            tagBox[index].classList.add('mip-stats-eventload');

            if (eventType === 'load') {
                pushData(data);
            }
            else if (createGesture
                && eventType === 'click'
                && tagBox[index].hasAttribute('on')
                && tagBox[index].getAttribute('on').match('tap:')) {
                createGesture(tagBox[index], makeEventHandler(attrName, pushData));
            }
            else {
                tagBox[index].addEventListener(eventType, makeEventHandler(attrName, pushData), false);
            }
        }
    }

    /**
     * Create an event handler that reads stats data from the element and pushes it.
     *
     * @param  {string}   attrName  the data attribute name
     * @param  {Function} pushData  callback to push data
     * @return {Function}           event handler
     */
    function makeEventHandler(attrName, pushData) {
        return function () {
            var tempData = this.getAttribute(attrName);
            if (!tempData) {
                return;
            }
            var statusJson;
            try {
                statusJson = JSON.parse(decodeURIComponent(tempData));
            }
            catch (e) {
                console.warn('事件追踪' + attrName + '数据不正确');
                return;
            }
            if (!statusJson.data) {
                return;
            }
            pushData(buildArray(statusJson.data));
        };
    }

    return {
        buildArray: buildArray,
        bindEle: bindEle
    };
});
