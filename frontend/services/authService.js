app.factory('authService', function($http) {
  return {
    login: function(credentials) {
      return $http.post('http://localhost:5000/api/auth/login', credentials);
    },
    register: function(user) {
      return $http.post('http://localhost:5000/api/auth/register', user);
    },
    getProfile: function() {
      var token = localStorage.getItem('token');
      return $http.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: 'Bearer ' + token }
      });
    },
    updateProfile: function(data) {
      var token = localStorage.getItem('token');
      return $http.put('http://localhost:5000/api/auth/profile', data, {
        headers: { Authorization: 'Bearer ' + token }
      });
    }
  };
});