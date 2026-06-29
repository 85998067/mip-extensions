/**
 * @file Shared data processing for ecom-style ad components
 *
 * Extracted from mip-custom/data and mip-ad-ecom/data where regexs,
 * getHashData, getSubString, and addPaths were duplicated.
 */
define(function (require) {

    var regexs = {
        html: /<mip-\S*>(.*)<\/mip-\S*></,
        script: /<script[^>]*>(.*?)<\/script>/g,
        style: /<style[^>]*>(.*?)<\/style>/g,
        innerHtml: />([\S\s]*)<\//,
        customTag: /<(mip-\S+)>/,
        tag: '\<([^\\s|\>]*)',
        tagandAttr: /<(mip-[^>]*)>/,
        regHttp: /\/c\/(\S*)/,
        regHttps: /\/c\/s\/(\S*)/,
        domain: /^(http(s)?:\/\/)?[^\/]*baidu.com/
    };

    /**
     * Get a value from MIP.hash by key.
     *
     * @param  {string} key hash key
     * @return {string}     value or empty string
     */
    function getHashData(key) {
        var MIP = window.MIP || {};
        return MIP && MIP.hash && MIP.hash.get ? MIP.hash.get(key) : '';
    }

    /**
     * Extract a substring via regex match.
     *
     * @param  {string}  str  source string
     * @param  {RegExp}  reg  regex with capture group
     * @param  {number}  [pos] capture group index (default 1)
     * @return {string}       matched substring or ''
     */
    function getSubString(str, reg, pos) {
        pos = pos ? 0 : 1;
        var res = str.match(reg) && str.match(reg)[pos] ? str.match(reg)[pos] : '';
        return res;
    }

    /**
     * Resolve relative paths in a config object to absolute URLs.
     *
     * @param  {Object} config  config with .domain and .paths
     * @return {Object}         config with resolved paths
     */
    function addPaths(config) {
        if (config.paths) {
            for (var key in config.paths) {
                if (config.paths.hasOwnProperty(key)) {
                    config.paths[key] = config.domain + config.paths[key];
                }
            }
        }
        return config;
    }

    return {
        regexs: regexs,
        getHashData: getHashData,
        subStr: getSubString,
        addPaths: addPaths
    };
});
