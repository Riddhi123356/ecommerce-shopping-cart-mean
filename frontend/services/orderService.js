app.factory('orderService', function($http) {
  var baseUrl = 'http://localhost:5000/api/orders';

  return {
    placeOrder: function(shippingAddress, items) {
      var token = localStorage.getItem('token');
      return $http.post(baseUrl, { shippingAddress: shippingAddress, items: items }, {
        headers: { Authorization: 'Bearer ' + token }
      });
    },
    getUserOrders: function() {
      var token = localStorage.getItem('token');
      return $http.get(baseUrl, {
        headers: { Authorization: 'Bearer ' + token }
      });
    },
    getAllOrders: function() {
      var token = localStorage.getItem('token');
      return $http.get(baseUrl + '/admin', {
        headers: { Authorization: 'Bearer ' + token }
      });
    },
    updateOrderStatus: function(orderId, status) {
      var token = localStorage.getItem('token');
      return $http.put(baseUrl + '/' + orderId + '/status', { status: status }, {
        headers: { Authorization: 'Bearer ' + token }
      });
    }
  };
});
