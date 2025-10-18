import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
const API_BASE_URL = "http://192.168.43.116:9090";

class YearService {
  async getAuthHeaders() {
    const token = await AsyncStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
  async getAllYears() {
    const headers = await this.getAuthHeaders();
    return axios.get(`${API_BASE_URL}/year/getAll`, {
      headers: { "Content-Type": "application/json", ...headers },
    });
  }
}
export default new YearService();