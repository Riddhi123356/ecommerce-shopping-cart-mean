app.controller("adminOrdersController", function ($scope, $rootScope, $location, orderService) {
  $scope.orders = [];

  function loadOrders() {
    orderService.getAllOrders().then(function(res) {
      $scope.orders = res.data;
    }).catch(function(err) {
      console.error("Failed to load orders:", err);
      $rootScope.$emit("showToast", { msg: "Failed to load orders.", type: "error" });
    });
  }

  loadOrders();

  $scope.updateOrderStatus = function(orderId, status) {
    orderService.updateOrderStatus(orderId, status).then(function(res) {
      $rootScope.$emit("showToast", { msg: "✅ Order status updated", type: "success" });
      loadOrders();
    }).catch(function(err) {
      $rootScope.$emit("showToast", { msg: "❌ Failed to update order", type: "error" });
    });
  };

});
