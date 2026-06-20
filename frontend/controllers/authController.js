app.controller("authController", function ($scope, $rootScope, $http, $location) {

  const API = "http://localhost:5000/api/auth";

  // Helper: show toast
  function showToast(msg, type) {
    $rootScope.$emit("showToast", { msg: msg, type: type || "success" });
  }

  $scope.user = {};

  $scope.login = function () {
    $http.post(API + "/login", $scope.user)
      .then(function (res) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.user.role);

        showToast("✅ Welcome back, " + res.data.user.name + "!");

        if (res.data.user.role === "admin") {
          $location.path("/admin");
        } else {
          $location.path("/");
        }
      })
      .catch(function (err) {
        var msg = (err.data && err.data.message) ? err.data.message : "Login failed";
        showToast("❌ " + msg, "error");
        console.error(err);
      });
  };

  $scope.register = function () {
    $http.post(API + "/register", $scope.user)
      .then(function (res) {
        showToast("✅ Registered successfully! Please login.");
        $location.path("/login");
      })
      .catch(function (err) {
        var msg = (err.data && err.data.message) ? err.data.message : "Registration failed";
        showToast("❌ " + msg, "error");
      });
  };

});