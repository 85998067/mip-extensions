/**
 * @file Shared URL query-string builder
 *
 * Extracted from mip-list and mip-infinitescroll where getUrl logic
 * for appending pagination params was duplicated.
 */
define(function (require) {

    /**
     * Append a query parameter to a URL, handling the '?' vs '&' separator.
     *
     * @param  {string} src   base URL
     * @param  {string} name  parameter name
     * @param  {*}      value parameter value
     * @return {string}       URL with the parameter appended
     */
    function appendParam(src, name, value) {
        if (!src) {
            return '';
        }
        var separator;
        if (src.indexOf('?') > 0) {
            separator = src[src.length - 1] === '?' ? '' : '&';
        }
        else {
            separator = '?';
        }
        return src + separator + name + '=' + value;
    }

    /**
     * Build a URL string from a base URL and a params object.
     *
     * @param  {string} baseUrl  base URL (may already include '?')
     * @param  {Object} params   key-value pairs to append
     * @return {string}          full URL
     */
    function buildUrl(baseUrl, params) {
        var url = baseUrl;
        for (var key in params) {
            if (params.hasOwnProperty(key)) {
                url = appendParam(url, key, params[key]);
            }
        }
        return url;
    }

    return {
        appendParam: appendParam,
        buildUrl: buildUrl
    };
});
