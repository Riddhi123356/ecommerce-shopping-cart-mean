function formatCart(cartDocument) {
  const items = cartDocument.items.map((item) => ({
    product: item.product,
    quantity: item.quantity,
    lineTotal: (item.product?.price || 0) * item.quantity
  }));

  return {
    id: cartDocument._id,
    user: cartDocument.user,
    items,
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
    totalPrice: items.reduce((sum, item) => sum + item.lineTotal, 0)
  };
}

module.exports = { formatCart };
