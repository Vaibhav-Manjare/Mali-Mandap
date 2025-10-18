import apiClient from './api';

class EmployeeService {
  getAllEmployeesByCompanyIdAndEmployeeTypeId(cpId, etId) {
    if (etId) {
      return apiClient.get(`/employee/getByCompanyIdAndTypeId/${cpId}/${etId}`);
    }
    return apiClient.get(`/employee/getByCompanyId/${cpId}`);
  }
}

export default new EmployeeService();