import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
const API_BASE_URL = "http://192.168.43.116:9090";

class CompanyService {
  async getAuthHeaders() {
    const token = await AsyncStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async getAllCompanies() {
    const headers = await this.getAuthHeaders();
    return axios.get(`${API_BASE_URL}/company/getAll`, {
      headers: { "Content-Type": "application/json", ...headers },
    });
  }
}
export default new CompanyService();





