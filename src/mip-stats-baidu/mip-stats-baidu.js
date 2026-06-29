/**
 * @file 百度统计插件
 *
 * @author menglingjun, Jenny_L, dongshihao
 * From: mip-stats-baidu
 */
/* global MIP */
define(function (require) {
    var viewer = require('viewer');
    var util = require('util');
    var Gesture = util.Gesture;
    var fn = require('util').fn;
    var statsBinding = require('_shared/stats-binding');

    var customElement = require('customElement').create();

    customElement.prototype.createdCallback = function () {
        var elem = this.element;
        var config = this.getConfig();
        var token = config.token;

        /**
         * 检测token是否存在
         */
        if (token) {
            window._hmt = window._hmt || [];
            window._hmt.push([
                '_setAccount',
                token
            ]);

            // XXX: 解决来自百度搜索，内外域名不一致问题
            if (viewer.isIframed) {
                bdSearchCase();
            }
            if (config && Array.isArray(config.conf) && config.conf.length) {
                var conf = config.conf;
                for (var i = 0; i < conf.length; i++) {
                    window._hmt.push(conf[i]);
                }
            }

            bindEle();

            var hm = document.createElement('script');
            hm.src = 'https://hm.baidu.com/hm.js?' + token;


            elem.appendChild(hm);
        }
        else {
            console.warn('token is unavailable'); // eslint-disable-line
        }

    };

    /**
     * get config from script has type="application/json"
     *
     * @return {Object} config  return stats config
     */
    customElement.prototype.getConfig = function () {
        var config = {};
        var setconfig = this.element.getAttribute('setconfig');
        try {
            var script = this.element.querySelector('script[type="application/json"]');
            if (script) {
                var textContent = JSON.parse(script.textContent);
                if (JSON.stringify(textContent) !== '{}') {
                    config.token = textContent.token;
                    util.fn.del(textContent, 'token');
                    config.conf = this.objToArray(textContent);
                }
                return config;
            }
        }
        catch (e) {
            console.warn('json is illegal'); // eslint-disable-line
            console.warn(e); // eslint-disable-line
        }
        return {
            token: this.element.getAttribute('token'),
            conf: setconfig ? new Array(buildArray(decodeURIComponent(setconfig))) : null
        };
    };

    /**
     * JSON object to Array
     *
     * @param {Object} configObj configObj from script has type="application/json"
     * @return {Object} outConfigArray return stats array
     */
    customElement.prototype.objToArray = function (configObj) {
        var outConfigArray = [];
        if (!configObj) {
            return;
        }
        for (var key in configObj) {
            if (configObj.hasOwnProperty(key) && Array.isArray(configObj[key])) {
                configObj[key].unshift(key);
                outConfigArray.push(configObj[key]);
            }
        }
        return outConfigArray;
    };

    // 绑定事件追踪
    function bindEle() {
        statsBinding.bindEle({
            attrName: 'data-stats-baidu-obj',
            pushData: function (data) {
                window._hmt.push(data);
            },
            createGesture: function (element, handler) {
                if (fn.hasTouch()) {
                    var gesture = new Gesture(element);
                    gesture.on('tap', handler);
                }
                else {
                    element.addEventListener('click', handler, false);
                }
            }
        });
    }

    var buildArray = statsBinding.buildArray;

    /**
     * 解决来自百度搜索，内外域名不一致问题
     */
    function bdSearchCase() {
        var originUrl = '';
        var hashObj = {};

        var hashWord = MIP.hash.get('word') || '';
        var hashEqid = MIP.hash.get('eqid') || '';
        var from = MIP.hash.get('from') || '';

        if (isMatch(from, 'result')) {
            if ((hashWord || hashEqid) && document.referrer) {
                hashObj.url = '';
                hashObj.eqid = hashEqid;
                hashObj.word = hashWord;
                originUrl = document.referrer;
            }
        }
        else {
            hashObj.url = '';
            originUrl = location.origin + location.pathname + location.search;
        }
        window._hmt.push(['_setReferrerOverride', makeReferrer(originUrl, hashObj)]);
    }

    /**
     * to determine whether from the targetFrom
     *
     * @param  {string} from  referrer from mipService
     * @param  {string} targetFrom  the target that `from` need to match.
     * @return {boolean}     return whether from the results page
     */
    function isMatch(from, targetFrom) {
        if (from && targetFrom && from === targetFrom) {
            return true;
        }
        return false;
    }

    /**
     * 生成百度统计_setReferrerOverride对应的referrer
     *
     * @param  {string} url       需要被添加参数的 url
     * @param  {Object} hashObj   参数对象
     * @return {string}           拼装后的 url
     */
    function makeReferrer(url, hashObj) {
        var referrer = '';
        var conjMark = url.indexOf('?') < 0 ? '?' : '&';
        var urlData = '';
        for (var key in hashObj) {
            urlData += '&' + key + '=' + hashObj[key];
        }
        urlData = urlData.slice(1);
        if (url.indexOf('#') < 0 && urlData) {
            referrer = url + conjMark + urlData;
        }
        else {
            referrer = url.replace('#', conjMark + urlData + '#');
        }
        return referrer;
    }
    return customElement;
});
