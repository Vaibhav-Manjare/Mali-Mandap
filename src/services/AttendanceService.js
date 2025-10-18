import apiClient from './api';

class AttendanceService {
  createAttendances(payload) {
    return apiClient.post('/attendance/createMultiple', payload);
  }

  getByAdSelectionDate(selectionDate, cpId, yrId) {
    return apiClient.get(`/attendance/getByDate/${selectionDate}/${cpId}/${yrId}`);
  }

  deleteAttendanceById(id) {
    return apiClient.delete(`/attendance/delete/${id}`);
  }
}

export default new AttendanceService();