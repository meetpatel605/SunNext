export class JwtService {
  static getToken() {
    return localStorage.getItem('sunnext_token')
  }

  static setToken(token) {
    localStorage.setItem('sunnext_token', token)
  }

  static clearToken() {
    localStorage.removeItem('sunnext_token')
  }

  static isAuthenticated() {
    return Boolean(this.getToken())
  }
}
