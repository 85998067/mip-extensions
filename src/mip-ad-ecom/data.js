/**
 * @file mip-ad-ecom/data
 * @author pearl
 */
define(function (require) {

    var ecomData = require('_shared/ecom-data');
    var regexs = ecomData.regexs;

    var params = {
        logid: '',
        query: '',
        title: '',
        originalUrl: ecomData.subStr(location.pathname, regexs.regHttps)
            || ecomData.subStr(location.pathname, regexs.regHttp)
    };

    var config = {
        domain: 'https://mipengine.baidu.com/',
        paths: {
            'js/nav': 'static/js/nav',
            'js/util': 'static/js/util',
            'js/mip-ecom/ck': 'static/js/mip-ecom/ck'
        }
    };

    return {
        domain: 'https://mipengine.baidu.com/',
        ajaxUrl: 'https://mipengine.baidu.com/common?',
        regexs: regexs,
        params: params,
        config: config,
        addPaths: ecomData.addPaths,
        subStr: ecomData.subStr,
        getHashData: ecomData.getHashData
    };

});
