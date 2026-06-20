app.controller("productController", function ($scope, $rootScope, $http, $location) {

  const API = "http://localhost:5000/api/products";

  $scope.products = [];
  $scope.form     = {};
  $scope.editMode = false;
  $scope.cartMap  = {}; // { productId: qty } — used by template for instant binding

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

  // ── Products ────────────────────────────────────────────────────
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

    }).catch(function () {
      showToast("Failed to load products", "error");
    });
  }

  loadProducts();

  // ── Cart sync ───────────────────────────────────────────────────
  // Keep $scope.cartMap in sync with localStorage.
  // Angular watches plain objects well, so changes to cartMap trigger re-render.
  function syncCart() {
    var cart = JSON.parse(localStorage.getItem("cart")) || [];
    var map  = {};
    cart.forEach(function (item) {
      map[item._id] = item.qty;
    });
    $scope.cart    = cart;
    $scope.cartMap = map;
  }

  syncCart(); // initial load on page open

  // Re-sync when cart changes from any controller (e.g. cart page)
  $rootScope.$on("cartUpdated", function () {
    syncCart();
  });

  // ── Add to cart (first time) ────────────────────────────────────
  $scope.addToCart = function (p) {
    var cart = JSON.parse(localStorage.getItem("cart")) || [];
    var existing = cart.find(function (i) { return i._id === p._id; });

    if (existing) {
      existing.qty++;
    } else {
      cart.push({
        _id:      p._id,
        name:     p.name,
        price:    p.price,
        imageUrl: p.imageUrl,
        qty:      1
      });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    syncCart();                        // update cartMap immediately
    $rootScope.$emit("cartUpdated");   // tell navbar to update count
    showToast("Added \"" + p.name + "\" to cart");
  };

  // ── Increase qty of a product already in cart ───────────────────
  $scope.increaseQty = function (p) {
    var cart = JSON.parse(localStorage.getItem("cart")) || [];
    var item = cart.find(function (i) { return i._id === p._id; });
    if (item) {
      item.qty++;
      localStorage.setItem("cart", JSON.stringify(cart));
      syncCart();
      $rootScope.$emit("cartUpdated");
    }
  };

  // ── Decrease qty; remove from cart when it hits 0 ───────────────
  $scope.decreaseQty = function (p) {
    var cart = JSON.parse(localStorage.getItem("cart")) || [];
    var item = cart.find(function (i) { return i._id === p._id; });
    if (!item) return;

    item.qty--;
    if (item.qty <= 0) {
      cart = cart.filter(function (i) { return i._id !== p._id; });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    syncCart();
    $rootScope.$emit("cartUpdated");
  };

  // ── Admin: go to add product page ──────────────────────────────
  $scope.editProductPage = function (p) {
    localStorage.setItem("editProduct", JSON.stringify(p));
    $location.path("/add-product");
  };

  // ── Pre-fill form if coming from "Edit" ────────────────────────
  if ($location.path() === "/add-product") {
    var stored = localStorage.getItem("editProduct");
    if (stored) {
      $scope.form     = JSON.parse(stored);
      $scope.editMode = true;
      localStorage.removeItem("editProduct");
    }
  }

  // ── Save product (add or update) ───────────────────────────────
  $scope.saveProduct = function () {
    var token = localStorage.getItem("token");

    if ($scope.editMode) {
      $http.put(API + "/" + $scope.form._id, $scope.form, {
        headers: { Authorization: "Bearer " + token }
      }).then(function () {
        showToast("Product updated");
        $location.path("/");
      }).catch(function () { showToast("Update failed", "error"); });

    } else {
      $http.post(API, $scope.form, {
        headers: { Authorization: "Bearer " + token }
      }).then(function () {
        showToast("Product added");
        $location.path("/");
      }).catch(function () { showToast("Failed to add product", "error"); });
    }
  };

  // ── Delete product (admin) ─────────────────────────────────────
  $scope.deleteProduct = function (id) {
    if (!confirm("Delete this product?")) return;
    var token = localStorage.getItem("token");
    $http.delete(API + "/" + id, {
      headers: { Authorization: "Bearer " + token }
    }).then(function () {
      showToast("Product deleted");
      loadProducts();
    }).catch(function () { showToast("Delete failed", "error"); });
  };

  // ── Utilities ──────────────────────────────────────────────────
  $scope.isAdmin = function () {
    return localStorage.getItem("role") === "admin";
  };

  function showToast(msg, type) {
    $rootScope.$emit("showToast", { msg: msg, type: type || "success" });
  }

});