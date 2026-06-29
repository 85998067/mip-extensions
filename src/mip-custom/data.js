/**
 * @file mip-custom/data
 * @author pearl
 */
define(function (require) {

    var ecomData = require('_shared/ecom-data');
    var regexs = ecomData.regexs;
    var getHashData = ecomData.getHashData;

    var params = {
        logid: '',
        query: '',
        title: '',
        originalUrl: ecomData.subStr(location.pathname, regexs.regHttps)
            || ecomData.subStr(location.pathname, regexs.regHttp)
            || location.href
    };

    var logData = {
        host: 'https://sp1.baidu.com/5b1ZeDe5KgQFm2e88IuM_a/owb.gif',
        params: {
            type: 3,
            pid: 1106,
            qid: getHashData('lid'),
            q: getHashData('word'),
            srcid: getHashData('srcid')
        },
        exposure: {
            fm: 'view',
            data: encodeURIComponent('[{"type": "w", "action": "show"}]')
        },
        error: {
            fm: 'ex',
            en: 'mip_async_err'
        }
    };
    var performanceData = {
        host: 'https://sp1.baidu.com/5b1ZeDe5KgQFm2e88IuM_a/mwb2.gif',
        params: {
            pid: '1_4',
            type: 'pf_comm',
            lid: getHashData('lid'),
            info: {},
            group: 'common',
            ts: new Date() - 0
        }
    };
    var config = {
        domain: 'https://mipengine.baidu.com/',
        paths: {
            'js/nav': 'static/js/nav',
            'js/util': 'static/js/util',
            'js/mip-ecom/ck': 'static/js/mip-ecom/ck',
            'js/mip-ecom/mip-ecom-phoneDail':'static/js/mip-ecom/phoneDail'
        }
    };

    return {
        domain: 'https://mipengine.baidu.com/',
        ajaxUrl: 'https://mipengine.baidu.com/common?',
        topAjaxUrl: 'https://mipengine.baidu.com/commonTop?',
        regexs: regexs,
        params: params,
        config: config,
        addPaths: ecomData.addPaths,
        subStr: ecomData.subStr,
        logData: logData,
        performanceData: performanceData,
        getHashData: ecomData.getHashData
    };

});
