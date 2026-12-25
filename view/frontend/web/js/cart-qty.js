/**
 * Quantity of a product currently in the customer's cart, with controls to change it
 */
define([
    'uiComponent',
    'ko',
    'Magento_Customer/js/customer-data',
    'Magento_Ui/js/modal/alert',
    'mage/translate',
    'Lenys_CatalogCartSync/js/cart-item-api'
], function (Component, ko, customerData, alert, $t, cartItemApi) {
    'use strict';

    // Longest wait for the cart reload before the controls are enabled again
    var RELOAD_TIMEOUT = 10000;

    /**
     * Option values may contain HTML (e.g. the price of bundle options)
     *
     * @param {String|Array} value
     * @returns {String}
     */
    function toText(value) {
        return new DOMParser().parseFromString([].concat(value).join(', '), 'text/html').body.textContent;
    }

    /**
     * @param {Object} item - Item of the "cart" section
     * @returns {Object}
     */
    function createLine(item) {
        var qty = Number(item.qty);

        return {
            itemId: item['item_id'],
            productType: item['product_type'],
            qty: qty,
            // Value of the text field
            inputQty: ko.observable(qty),
            // Chosen options, e.g. "M / White"
            label: (item.options || []).map(function (option) {
                return toText(option.value);
            }).join(' / ')
        };
    }

    return Component.extend({
        defaults: {
            template: 'Lenys_CatalogCartSync/cart-qty',
            productId: null
        },

        /** @inheritdoc */
        initialize: function () {
            var cart = customerData.get('cart');

            this._super();

            this.cart = cart;
            this.isUpdating = ko.observable(false);

            // Cart lines of this product. A configurable product has one line per chosen option.
            // They are created again on each cart reload, so the text fields always show the cart quantity.
            this.lines = ko.pureComputed(function () {
                return (cart().items || []).filter(function (item) {
                    return String(item['product_id']) === String(this.productId);
                }, this).map(createLine);
            }, this);

            // A configurable product can always be added again, with other options
            this.canAddToCart = ko.pureComputed(function () {
                return this.lines().every(function (line) {
                    return line.productType === 'configurable';
                });
            }, this);

            return this;
        },

        /**
         * "+" button
         *
         * @param {Object} line
         */
        increase: function (line) {
            this.updateQty(line, line.qty + 1);
        },

        /**
         * "-" button. The line is removed from the cart when its quantity gets to 0.
         *
         * @param {Object} line
         */
        decrease: function (line) {
            this.updateQty(line, Math.max(line.qty - 1, 0));
        },

        /**
         * Text field change
         *
         * @param {Object} line
         */
        applyInput: function (line) {
            var typed = String(line.inputQty()).trim().replace(',', '.'),
                qty = Number(typed);

            if (typed === '' || !isFinite(qty) || qty < 0) {
                this.resetInput(line);

                return;
            }

            this.updateQty(line, qty);
        },

        /**
         * Shows the cart quantity in the text field again
         *
         * @param {Object} line
         */
        resetInput: function (line) {
            line.inputQty(line.qty);
            // The typed text may differ from the observable value (e.g. "2.0" and 2)
            line.inputQty.valueHasMutated();
        },

        /**
         * @param {Object} line
         * @param {Number} qty
         */
        updateQty: function (line, qty) {
            if (this.isUpdating() || qty === line.qty) {
                this.resetInput(line);

                return;
            }

            this.isUpdating(true);

            cartItemApi.setQty(line.itemId, qty)
                .done(function (response) {
                    if (!response.success) {
                        this.showError(response['error_message']);
                    }
                }.bind(this))
                .fail(function () {
                    this.showError();
                }.bind(this))
                .always(this.unlockAfterReload.bind(this, line));
        },

        /**
         * Magento reloads the cart after the request. The controls stay disabled until then,
         * otherwise a fast second click would be calculated from the old quantity.
         *
         * @param {Object} line
         */
        unlockAfterReload: function (line) {
            var subscription,
                timer,
                unlock = function () {
                    clearTimeout(timer);
                    subscription.dispose();
                    this.resetInput(line);
                    this.isUpdating(false);
                }.bind(this);

            subscription = this.cart.subscribe(unlock);
            timer = setTimeout(unlock, RELOAD_TIMEOUT);
        },

        /**
         * @param {String} [message]
         */
        showError: function (message) {
            alert({
                content: message || $t('The cart could not be updated. Please try again.')
            });
        }
    });
});
