import apiClient from './api';

class LedgerService {
  createLedger(ledger) {
    return apiClient.post('/ledger/create', ledger);
  }

  getLedgerById(id) {
    return apiClient.get(`/ledger/get/${id}`);
  }

  updateLedgerById(id, ledger) {
    return apiClient.put(`/ledger/update/${id}`, ledger);
  }

  deleteLedgerById(id) {
    return apiClient.delete(`/ledger/delete/${id}`);
  }

  getAllLedgers() {
    return apiClient.get('/ledger/getAll');
  }

  getFilteredLedgers() {
    return apiClient.get('/ledger/filtered');
  }

  // This is the function used by your AddVendorAttendanceScreen
  getFilteredLedgersByCompanyId(id) {
    return apiClient.get(`/ledger/filtered/${id}`);
  }

  getAllLedgersByCompanyId(id) {
    return apiClient.get(`/ledger/getByCompanyId/${id}`);
  }

  getLedgerByEmployeeId(id) {
    return apiClient.get(`/ledger/getByEmployeeId/${id}`);
  }

  getUnassignedLedgersByCompanyId(id) {
    return apiClient.get(`/ledger/unassigned/${id}`);
  }

  getLedgerDetails(lgId, cpId, yrId) {
    return apiClient.get('/ledger/getLedgerDetails', { params: { lgId, cpId, yrId } });
  }

  getAllLedgersByCompanyIdWithPages(cpId, page, size) {
    return apiClient.get(`/ledger/getAllLedgersByCompanyIdWithPages/${cpId}`, { params: { page, size } });
  }
}

export default new LedgerService();