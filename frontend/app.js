var app = angular.module("ecommerceApp", ["ngRoute"]);

app.config(function ($routeProvider) {
  $routeProvider
    .when("/", {
      templateUrl: "views/home.html",
      controller: "productController"
    })
    .when("/login", {
      templateUrl: "views/login.html",
      controller: "authController"
    })
    .when("/register", {
      templateUrl: "views/register.html",
      controller: "authController"
    })
    .when("/cart", {
      templateUrl: "views/cart.html",
      controller: "cartController"
    })
    .when("/profile", {
      templateUrl: "views/profile.html",
      controller: "profileController"
    })
    .when("/orders", {
      templateUrl: "views/orders.html",
      controller: "orderController"
    })
    .when("/admin", {
      templateUrl: "views/admin.html",
      controller: "adminController",
      resolve: {
        check: function ($location) {
          if (localStorage.getItem("role") !== "admin") {
            alert("Access Denied! Admins only.");
            $location.path("/");
          }
        }
      }
    })
    .when("/admin-orders", {
      templateUrl: "views/adminOrders.html",
      controller: "adminOrdersController",
      resolve: {
        check: function ($location) {
          if (localStorage.getItem("role") !== "admin") {
            alert("Access Denied! Admins only.");
            $location.path("/");
          }
        }
      }
    })
    .when("/add-product", {
      templateUrl: "views/addProduct.html",
      controller: "productController",
      resolve: {
        check: function ($location) {
          if (localStorage.getItem("role") !== "admin") {
            alert("Access Denied! Admins only.");
            $location.path("/");
          }
        }
      }
    })
    .otherwise({ redirectTo: "/" });
});

// Global toast notification system
app.run(function ($rootScope) {
  $rootScope.$on("showToast", function (event, data) {
    var container = document.getElementById("toastContainer");
    if (!container) return;

    var toast = document.createElement("div");
    toast.className = "toast " + (data.type || "success");
    toast.textContent = data.msg;

    container.appendChild(toast);

    setTimeout(function () {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      toast.style.transition = "all 0.3s ease";
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, 3000);
  });
});