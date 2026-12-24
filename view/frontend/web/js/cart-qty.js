/**
 * Quantity of a product currently in the customer's cart
 */
define([
    'uiComponent',
    'ko',
    'Magento_Customer/js/customer-data'
], function (Component, ko, customerData) {
    'use strict';

    return Component.extend({
        defaults: {
            template: 'Lenys_CatalogCartSync/cart-qty',
            productId: null
        },

        /** @inheritdoc */
        initialize: function () {
            var cart = customerData.get('cart');

            this._super();

            this.qty = ko.pureComputed(function () {
                return (cart().items || []).reduce(function (total, item) {
                    return String(item.product_id) === String(this.productId) ?
                        total + Number(item.qty) :
                        total;
                }.bind(this), 0);
            }, this);

            return this;
        }
    });
});
