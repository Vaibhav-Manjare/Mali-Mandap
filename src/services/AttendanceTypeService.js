import apiClient from './api';

class AttendanceTypeService {
  getAllAttendanceTypesByCompanyId(companyId) {
    return apiClient.get(`/attendanceType/getByCompanyId/${companyId}`);
  }
}

export default new AttendanceTypeService();