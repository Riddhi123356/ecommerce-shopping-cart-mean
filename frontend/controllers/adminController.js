app.controller("adminController", function ($scope, $rootScope, $http, $location, orderService) {

  const API = "http://localhost:5000/api/products";

  $scope.products = [];
  $scope.editingId = null;
  $scope.editProduct = {};

  $scope.searchQuery = "";
  $scope.selectedCategory = "";
  $scope.categories = [];

  $scope.filterProducts = function(p) {
    var matchSearch = true;
    if ($scope.searchQuery) {
      var q = $scope.searchQuery.toLowerCase();
      matchSearch = p.name.toLowerCase().includes(q) || (p.description && p.description.toLowerCase().includes(q));
    }
    var matchCategory = true;
    if ($scope.selectedCategory) {
      matchCategory = p.category === $scope.selectedCategory;
    }
    return matchSearch && matchCategory;
  };

  // LOAD PRODUCTS
  function loadProducts() {
    $http.get(API).then(function (res) {
      $scope.products = res.data.products;
      
      // Extract unique categories
      var cats = [];
      $scope.products.forEach(function(p) {
        if (p.category && cats.indexOf(p.category) === -1) {
          cats.push(p.category);
        }
      });
      $scope.categories = cats;

    }).catch(function (err) {
      console.error("Failed to load products:", err);
    });
  }

  loadProducts();

  // HELPER: Show toast
  function showToast(msg, type) {
    $rootScope.$emit("showToast", { msg: msg, type: type || "success" });
  }

  // START INLINE EDIT
  $scope.startEdit = function (p) {
    $scope.editingId = p._id;
    $scope.editProduct = angular.copy(p);
  };

  // CANCEL EDIT
  $scope.cancelEdit = function () {
    $scope.editingId = null;
    $scope.editProduct = {};
  };

  // SAVE EDIT (UPDATE)
  $scope.updateProduct = function (id) {
    var token = localStorage.getItem("token");

    $http.put(API + "/" + id, $scope.editProduct, {
      headers: { Authorization: "Bearer " + token }
    }).then(function () {
      $scope.editingId = null;
      $scope.editProduct = {};
      showToast("✅ Product updated!");
      loadProducts();
    }).catch(function (err) {
      showToast("❌ Update failed", "error");
      console.error(err);
    });
  };

  // DELETE PRODUCT
  $scope.deleteProduct = function (id) {
    if (!confirm("Are you sure you want to delete this product?")) return;

    var token = localStorage.getItem("token");

    $http.delete(API + "/" + id, {
      headers: { Authorization: "Bearer " + token }
    }).then(function () {
      showToast("🗑️ Product deleted");
      loadProducts();
    }).catch(function (err) {
      showToast("❌ Delete failed", "error");
      console.error(err);
    });
  };

  // NAVIGATE TO ADD PRODUCT PAGE
  $scope.goToAddProduct = function () {
    $location.path("/add-product");
  };

  $scope.isAdmin = function () {
    return localStorage.getItem("role") === "admin";
  };

});