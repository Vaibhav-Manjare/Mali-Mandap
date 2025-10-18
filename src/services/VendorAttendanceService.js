import apiClient from './api';

class VendorAttendanceService {
  // Corresponds to your "Create Vendor" API
  createVendorAttendance(payload) {
    return apiClient.post('/vendorAttendance/create', payload);
  }

  // Corresponds to "Get Vendor By id" API
  getVendorAttendanceById(vendorId) {
    return apiClient.get(`/vendorAttendance/get/${vendorId}`);
  }

  // Corresponds to your "View Page" API
  getAllVendorAttendancesByCompanyIdAndYearId(companyId, yearId) {
    return apiClient.get(`/vendorAttendance/getByCompanyIdAndYearId/${companyId}/${yearId}`);
  }

  // UPDATED: Now uses your live "Update Vendor" API
  updateVendorAttendanceById(id, payload) {
    return apiClient.put(`/vendorAttendance/update/${id}`, payload);
  }

  // UPDATED: Now uses your live "Delete Vendor" API
  deleteVendorAttendanceById(id) {
    return apiClient.delete(`/vendorAttendance/delete/${id}`);
  }

  // --- Other methods from your original file (if needed later) ---

  getAllVendorAttendances() {
    return apiClient.get('/vendorAttendance/getAll');
  }
  
  updateBySelectionDate(selectionDate, cpId, yrId, vendorAttendances) {
    return apiClient.put(`/vendorAttendance/updateByDate/${selectionDate}/${cpId}/${yrId}`, vendorAttendances);
  }
}

export default new VendorAttendanceService();