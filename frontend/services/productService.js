app.factory('productService', function($http) {
  return {
    getProducts: function() {
      return $http.get('http://localhost:5000/api/products');
    }
  };
});