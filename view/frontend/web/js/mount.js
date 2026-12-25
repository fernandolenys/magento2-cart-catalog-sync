/**
 * Creates one UI component instance next to each "Add to Cart" form, passing the product id of the form to it.
 * When config.button is set, that button of the form is hidden while the product is in the cart,
 * except for configurable products.
 */
define([
    'jquery',
    'uiLayout',
    'uiRegistry',
    'Magento_Ui/js/lib/knockout/bootstrap'
], function ($, layout, registry) {
    'use strict';

    var index = 0;

    return function (config, form) {
        var name = 'lenysCartQty-' + (++index),
            productId = $(form).find('input[name="product"]').val(),
            button = config.button ? $(form).find(config.button) : $();

        if (!productId) {
            return;
        }

        layout([{
            name: name,
            component: config.component,
            productId: productId
        }]);

        $('<div class="lenys-cart-sync" data-bind="scope: \'' + name + '\'">' +
            '<!-- ko template: getTemplate() --><!-- /ko --></div>')
            .insertAfter(form)
            .applyBindings();

        if (button.length) {
            registry.get(name, function (component) {
                /** Shows or hides the button according to the cart */
                function toggleButton() {
                    button.toggle(component.canAddToCart());
                }

                component.canAddToCart.subscribe(toggleButton);
                toggleButton();
            });
        }
    };
});
