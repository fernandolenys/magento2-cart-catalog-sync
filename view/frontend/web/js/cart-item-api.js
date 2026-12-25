/**
 * Changes cart items through the Magento minicart controllers, for guests and logged in customers.
 * The "cart" section of customer-data is reloaded by Magento after each request.
 */
define([
    'jquery',
    'mage/cookies'
], function ($) {
    'use strict';

    /**
     * @param {String} url
     * @param {Object} data
     * @returns {jQuery.Deferred}
     */
    function post(url, data) {
        return $.ajax({
            url: url,
            type: 'post',
            dataType: 'json',
            data: $.extend({
                'form_key': $.mage.cookies.get('form_key')
            }, data)
        });
    }

    return {
        /**
         * @param {String|Number} itemId - Cart item id, not the product id
         * @param {Number} qty - The item is removed when it is 0
         * @returns {jQuery.Deferred}
         */
        setQty: function (itemId, qty) {
            if (qty <= 0) {
                return post(window.checkout.removeItemUrl, {
                    'item_id': itemId
                });
            }

            return post(window.checkout.updateItemQtyUrl, {
                'item_id': itemId,
                'item_qty': qty
            });
        }
    };
});
