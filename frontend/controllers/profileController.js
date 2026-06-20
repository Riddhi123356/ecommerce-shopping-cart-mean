app.controller("profileController", function ($scope, $rootScope, $location, authService) {
  
  if (!localStorage.getItem("token")) {
    $location.path("/login");
    return;
  }

  $scope.user = {};

  $scope.isAdmin = function() {
    return localStorage.getItem("role") === "admin";
  };

  function loadProfile() {
    authService.getProfile().then(function(res) {
      $scope.user = res.data.user;
    }).catch(function(err) {
      console.error(err);
      $rootScope.$emit("showToast", { msg: "Failed to load profile", type: "error" });
    });
  }

  loadProfile();

  $scope.saveProfile = function() {
    authService.updateProfile({ name: $scope.user.name, address: $scope.user.address })
      .then(function(res) {
        $rootScope.$emit("showToast", { msg: "Profile updated successfully!", type: "success" });
        $scope.user = res.data.user;
      })
      .catch(function(err) {
        console.error(err);
        $rootScope.$emit("showToast", { msg: "Failed to update profile", type: "error" });
      });
  };

  $scope.logout = function() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("cart");
    $rootScope.$emit("showToast", { msg: "Logged out successfully", type: "success" });
    $location.path("/login");
  };

});
