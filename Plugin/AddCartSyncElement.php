<?php
/**
 * Copyright ©  All rights reserved.
 * See COPYING.txt for license details.
 */
declare(strict_types=1);

namespace Lenys\CatalogCartSync\Plugin;

use Magento\Catalog\Block\Product\ListProduct;
use Magento\Catalog\Model\Product;

class AddCartSyncElement
{
    /**
     * Add, below the price of each product, the element where the cart quantity component is mounted.
     * Only the product id is printed, so the page stays cacheable.
     *
     * @param ListProduct $subject
     * @param string|null $result
     * @param Product $product
     * @return string
     */
    public function afterGetProductDetailsHtml(ListProduct $subject, $result, Product $product): string
    {
        return $result . '<div class="lenys-cart-sync" data-product-id="' . (int)$product->getId() . '"></div>';
    }
}
