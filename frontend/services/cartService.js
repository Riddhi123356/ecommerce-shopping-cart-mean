app.factory('cartService', function($http) {
  return {
    getCart: function() {
      var token = localStorage.getItem('token');
      return $http.get('http://localhost:5000/api/cart', {
        headers: { Authorization: `Bearer ${token}` }
      });
    },
    addToCart: function(productId, quantity) {
      var token = localStorage.getItem('token');
      return $http.post('http://localhost:5000/api/cart', { productId, quantity }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    }
  };
});