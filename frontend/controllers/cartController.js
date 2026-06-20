app.controller("cartController", function ($scope, $rootScope, $location, orderService, authService) {
  $scope.checkoutData = { shippingAddress: "" };

  function loadCart() {
    $scope.cart = JSON.parse(localStorage.getItem("cart")) || [];
    
    // Autofill address from profile if logged in
    if (localStorage.getItem("token")) {
      authService.getProfile().then(function(res) {
        if (res.data.user && res.data.user.address) {
          $scope.checkoutData.shippingAddress = res.data.user.address;
        }
      }).catch(function(err) {
        console.error("Could not load profile address", err);
      });
    }
  }

  loadCart();

  $scope.increase = function (item) {
    item.qty++;
    save();
  };

  $scope.decrease = function (item) {
    if (item.qty > 1) {
      item.qty--;
    } else {
      $scope.cart = $scope.cart.filter(function (i) { return i._id !== item._id; });
    }
    save();
  };

  $scope.remove = function (index) {
    $scope.cart.splice(index, 1);
    save();
  };

  function save() {
    localStorage.setItem("cart", JSON.stringify($scope.cart));
    $rootScope.$emit("cartUpdated");
  }

  $scope.getTotal = function () {
    return $scope.cart.reduce(function (sum, item) {
      return sum + item.price * item.qty;
    }, 0);
  };

  $scope.continueShopping = function () {
    $location.path("/");
  };

  $scope.checkout = function () {
    if (!localStorage.getItem("token")) {
      $rootScope.$emit("showToast", { msg: "Please login to place an order.", type: "error" });
      $location.path("/login");
      return;
    }

    if (!$scope.checkoutData.shippingAddress || $scope.checkoutData.shippingAddress.trim() === "") {
      $rootScope.$emit("showToast", { msg: "Please enter a shipping address.", type: "error" });
      return;
    }

    // Call our new orderService
    orderService.placeOrder($scope.checkoutData.shippingAddress, $scope.cart)
      .then(function(res) {
        $rootScope.$emit("showToast", { msg: "🎉 Order placed successfully!", type: "success" });
        $scope.cart = [];
        localStorage.removeItem("cart");
        $rootScope.$emit("cartUpdated");
        $location.path("/orders"); // redirect to orders page
      })
      .catch(function(err) {
        console.error(err);
        var msg = (err.data && err.data.message) ? err.data.message : "Error placing order.";
        $rootScope.$emit("showToast", { msg: msg, type: "error" });
      });
  };

});