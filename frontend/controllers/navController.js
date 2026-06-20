app.controller("navController", function ($scope, $rootScope, $location) {

  $scope.isLoggedIn = function () {
    return !!localStorage.getItem("token");
  };

  $scope.isAdmin = function () {
    return localStorage.getItem("role") === "admin";
  };

  $scope.getCartCount = function () {
    var cart = JSON.parse(localStorage.getItem("cart")) || [];
    var total = 0;
    cart.forEach(function (item) { total += item.qty; });
    return total;
  };

  // Listen for cart updates to refresh navbar count
  $rootScope.$on("cartUpdated", function () {
    $scope.$applyAsync();
  });

  // LOGIN / LOGOUT BUTTON
  $scope.handleAuth = function () {
    if ($scope.isLoggedIn()) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("cart");
      $location.path("/login");
    } else {
      $location.path("/login");
    }
  };

  // ADD ITEM NAVIGATION
  $scope.goToAddProduct = function () {
    $location.path("/add-product");
  };

});