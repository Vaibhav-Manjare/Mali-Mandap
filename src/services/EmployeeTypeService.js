import apiClient from './api';

class EmployeeTypeService {
  getAllEmployeeTypes() {
    return apiClient.get('/employeeType/getAll');
  }
}

export default new EmployeeTypeService();