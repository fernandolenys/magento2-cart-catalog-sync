/**
 * Creates one UI component instance per element, passing the element's data-product-id to it
 */
define([
    'jquery',
    'uiLayout',
    'Magento_Ui/js/lib/knockout/bootstrap'
], function ($, layout) {
    'use strict';

    var index = 0;

    return function (config, element) {
        var name = 'lenysCartQty-' + (++index);

        layout([{
            name: name,
            component: config.component,
            productId: element.dataset.productId
        }]);

        $('<div data-bind="scope: \'' + name + '\'">' +
            '<!-- ko template: getTemplate() --><!-- /ko --></div>')
            .appendTo(element)
            .applyBindings();
    };
});
