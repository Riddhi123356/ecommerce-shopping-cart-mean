app.controller("orderController", function ($scope, $location, orderService, $rootScope) {
  $scope.orders = [];

  function loadOrders() {
    var token = localStorage.getItem('token');
    if (!token) {
      $location.path('/login');
      return;
    }

    orderService.getUserOrders()
      .then(function(res) {
        $scope.orders = res.data;
      })
      .catch(function(err) {
        console.error("Error loading orders", err);
        $rootScope.$emit("showToast", { msg: "Failed to load orders.", type: "error" });
      });
  }

  loadOrders();

  $scope.continueShopping = function () {
    $location.path("/");
  };
});
