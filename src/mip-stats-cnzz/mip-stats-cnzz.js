/**
* @file CNZZ统计插件
* @exports modulename
* @author chenrui09@baidu.com
* @version 1.0
* @copyright 2016 Baidu.com, Inc. All Rights Reserved
*/

define(function (require) {
    var $ = require('zepto');
    var customElement = require('customElement').create();
    var statsBinding = require('_shared/stats-binding');

    customElement.prototype.build = function () {
        var element = this.element;
        var $element = $(element);
        var token = element.getAttribute('token');
        var setConfig = element.getAttribute('setconfig');
        var baseUrl = getBaseUrl(element.getAttribute('nodes'));
        if (token) {
            window._czc = window._czc || [];
            _czc.push([
                '_setAccount',
                token
            ]);
            // 检测setconfig是否存在
            if (setConfig) {
                var setCustom = buildArry(decodeURIComponent(setConfig));
                _czc.push(setCustom);
            }
            var cnzzScript = document.createElement('script');
            var src = baseUrl + '?id=' + token + '&web_id=' + token;
            cnzzScript.setAttribute('language', 'JavaScript');
            cnzzScript.src = src;
            $element.append($(cnzzScript));
            bindEle();
        }
        else {
            console.error('请配置统计所需 token');
        }
    };

    // 获取 cnzz 统计的 URL
    function getBaseUrl (src) {
        if (!src) {
            return getDefaultNode();
        }
        var nodes = src.split(',');
        var num = getRandomNode(0, nodes.length - 1);
        var name = nodes[num];
        return 'https://s' + name + '.cnzz.com/z_stat.php';
    }

    // 获取默认 1-10 的 cnzz 节点
    function getDefaultNode () {
        return 'https://s11.cnzz.com/z_stat.php';
    }

    // 获取 min-max 之间的随机数
    function getRandomNode (max, min) {
        var range = max - min;
        var rand = Math.random();
        var num = min + Math.round(rand * range);
        return num;
    }

    // 绑定事件
    function bindEle() {
        statsBinding.bindEle({
            attrName: 'data-stats-cnzz-obj',
            pushData: function (data) {
                _czc.push(data);
            }
        });
    }

    var buildArry = statsBinding.buildArray;
    return customElement;
});
