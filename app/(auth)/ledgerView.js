import * as FileSystem from 'expo-file-system/legacy';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Path, Svg } from 'react-native-svg';
import LedgerService from '../../src/services/LedgerService';

// --- SVG Icon Components ---
const BackIcon = () => (
    <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <Path d="M15 19.9201L8.47997 13.4001C7.70997 12.6301 7.70997 11.3701 8.47997 10.6001L15 4.08008" stroke="#FFFFFF" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
);

const ExportIcon = () => (
    <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <Path d="M12 15L12 3M12 15L15 12M12 15L9 12M17 21H7C4.79086 21 3 19.2091 3 17V7C3 4.79086 4.79086 3 7 3H9" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M21 17V12C21 11.4477 20.5523 11 20 11H15" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
);

// --- Custom Alert Component for Errors ---
const CustomAlert = ({ visible, title, message, onConfirm }) => {
    if (!visible) return null;
    return (
        <Modal transparent={true} animationType="fade" visible={visible}>
            <View className="flex-1 justify-center items-center bg-black/50">
                <View className="w-11/12 max-w-sm bg-white rounded-lg shadow-lg p-6">
                    <Text className="text-xl font-bold text-gray-800 mb-2">{title}</Text>
                    <Text className="text-base text-gray-600 mb-6">{message}</Text>
                    <View className="flex-row justify-end">
                        <TouchableOpacity onPress={onConfirm} className="bg-blue-500 py-2 px-6 rounded-lg">
                            <Text className="text-white font-semibold">OK</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const LedgerViewScreen = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { lgId, cpId, yrId } = params;
    const insets = useSafeAreaInsets();

    const [ledgerData, setLedgerData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [isExporting, setIsExporting] = useState(false);

    useEffect(() => {
        const fetchLedgerData = async () => {
            if (!lgId || !cpId || !yrId) {
                setError("Required information is missing.");
                setIsLoading(false);
                return;
            }
            try {
                setIsLoading(true);
                const response = await LedgerService.getLedgerDetails(lgId, cpId, yrId);
                setLedgerData(response.data);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load ledger details.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchLedgerData();
    }, [lgId, cpId, yrId]);

    const formatDate = (dateStr) => {
        if (!dateStr) return "N/A";
        const [day, month, year] = dateStr.split("-");
        return `${day}-${month}-${year}`;
    };

    const formatAmount = (amount) => {
        return (amount ?? 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    const handleExportToCsv = async () => {
        if (!ledgerData || isExporting) return;
        setIsExporting(true);
    
        try {
            // --- 1. Get all the data and calculated totals ---
            const {
                transactions = [],
                openingBalance = 0,
                openingBalanceType = "dr",
                closingBalance = 0,
                fromDate = "01-04-2025",
                toDate = "31-03-2026",
                ledger = { lgName: "Ledger" }
            } = ledgerData;
    
            // Re-use the same calculations from your component
            const effectiveBalanceType = ["dr", "cr"].includes(openingBalanceType) ? openingBalanceType : "dr";
            const transactionDebitTotal = transactions.reduce((sum, txn) => (txn.acctEntryType === "dr" ? sum + txn.acctAmount : sum), 0);
            const transactionCreditTotal = transactions.reduce((sum, txn) => (txn.acctEntryType === "cr" ? sum + txn.acctAmount : sum), 0);
            const currentDebitTotal = transactionDebitTotal + (effectiveBalanceType === "dr" ? openingBalance : 0);
            const currentCreditTotal = transactionCreditTotal + (effectiveBalanceType === "cr" ? openingBalance : 0);
            const finalDebitTotal = closingBalance < 0 ? currentDebitTotal + Math.abs(closingBalance) : currentDebitTotal;
            const finalCreditTotal = closingBalance > 0 ? currentCreditTotal + closingBalance : currentCreditTotal;
    
    
            // --- 2. Build the CSV rows in the correct order ---
            const header = ["Date", "Particulars", "Voucher Type", "Voucher No", "Debit", "Credit"];
            const rows = [header.join(",")];
    
            const sanitize = (value) => `"${String(value || '').replace(/"/g, '""')}"`;
    
            // Opening Balance
            const openingDebit = effectiveBalanceType === 'dr' ? openingBalance.toFixed(2) : "";
            const openingCredit = effectiveBalanceType === 'cr' ? openingBalance.toFixed(2) : "";
            rows.push([formatDate(fromDate), "", "", "Opening Balance", openingDebit, openingCredit].join(','));
    
            // Transaction Rows
            transactions.forEach(txn => {
                const particular = txn.acctType === "salary" ? `Salary (${formatDate(txn.eapFromDate)} to ${formatDate(txn.eapToDate)})` : txn.acctType;
                const debit = txn.acctEntryType === "dr" ? txn.acctAmount.toFixed(2) : "";
                const credit = txn.acctEntryType === "cr" ? txn.acctAmount.toFixed(2) : "";
                rows.push([
                    formatDate(txn.acctTransactionDate),
                    sanitize(particular),
                    sanitize(txn.acctType),
                    sanitize(txn.acctReferenceId),
                    debit,
                    credit
                ].join(','));
            });
            
            // Add a blank line for spacing, just like in the UI
            rows.push(["", "", "", "", "", ""].join(','));
    
            // Current Total (Transactions only)
            rows.push(["", "", "", "Current Total", transactionDebitTotal.toFixed(2), transactionCreditTotal.toFixed(2)].join(','));
    
            // Opening Balance (The second one from your UI code)
            rows.push([formatDate(fromDate), "", "", "Opening Balance", openingDebit, openingCredit].join(','));
    
            // Current Total (with Opening Balance)
            rows.push(["", "", "", "Current Total", currentDebitTotal.toFixed(2), currentCreditTotal.toFixed(2)].join(','));
            
            // Closing Balance
            const closingDebitVal = closingBalance > 0 ? closingBalance.toFixed(2) : "";
            const closingCreditVal = closingBalance < 0 ? Math.abs(closingBalance).toFixed(2) : "";
            rows.push([formatDate(toDate), "", "", "Closing Balance", closingDebitVal, closingCreditVal].join(','));
    
            // Grand Total
            rows.push(["", "", "", "Total", finalDebitTotal.toFixed(2), finalCreditTotal.toFixed(2)].join(','));
            
            // --- 3. Write file and share ---
            const csvContent = rows.join("\n");
            const filename = `${ledger.lgName.replace(/ /g, '_')}_Statement.csv`;
            const fileUri = FileSystem.cacheDirectory + filename;
    
            await FileSystem.writeAsStringAsync(fileUri, csvContent, { encoding: 'utf8' });
    
            await Sharing.shareAsync(fileUri, {
                mimeType: 'text/csv',
                dialogTitle: 'Export Ledger Statement',
            });
    
        } catch (err) {
            console.error("Failed to export CSV:", err);
            setError("Could not export the file. Please try again.");
        } finally {
            setIsExporting(false);
        }
    };

    if (isLoading) {
        return (
            <SafeAreaView className="flex-1 bg-gray-100 justify-center items-center">
                <ActivityIndicator size="large" color="#2563eb" />
            </SafeAreaView>
        );
    }
    
    if (error) {
        return (
            <SafeAreaView className="flex-1 bg-gray-100">
                <CustomAlert visible={true} title="Error" message={error} onConfirm={() => {
                    setError("");
                    if (!ledgerData) router.back();
                }} />
            </SafeAreaView>
        );
    }

    if (!ledgerData) {
        return (
            <SafeAreaView className="flex-1 bg-gray-100 justify-center items-center">
                <Text className="text-lg text-gray-600">No data available for this ledger.</Text>
            </SafeAreaView>
        );
    }
    
    const {
        company = { cpName: "Noble Tech Pvt Ltd", cpAddress: "123, Noble Tech Park, Sangli, Maharashtra", cpContNo: "9876543212", cpGstNo: "57AAECN1234AF1Z4" },
        ledger = { lgName: "XYZ Enterprises", lgAddress: "123, Business Park, Sangli", lgContNo: "96857415830" },
        transactions = [],
        openingBalance = 0,
        openingBalanceType = "dr",
        closingBalance = 0,
        fromDate = "01-04-2025",
        toDate = "31-03-2026",
    } = ledgerData;
    
    const effectiveBalanceType = ["dr", "cr"].includes(openingBalanceType) ? openingBalanceType : "dr";
    const transactionDebitTotal = transactions.reduce((sum, txn) => (txn.acctEntryType === "dr" ? sum + txn.acctAmount : sum), 0);
    const transactionCreditTotal = transactions.reduce((sum, txn) => (txn.acctEntryType === "cr" ? sum + txn.acctAmount : sum), 0);
    const currentDebitTotal = transactionDebitTotal + (effectiveBalanceType === "dr" ? openingBalance : 0);
    const currentCreditTotal = transactionCreditTotal + (effectiveBalanceType === "cr" ? openingBalance : 0);
    const finalDebitTotal = closingBalance < 0 ? currentDebitTotal + Math.abs(closingBalance) : currentDebitTotal;
    const finalCreditTotal = closingBalance > 0 ? currentCreditTotal + closingBalance : currentCreditTotal;

    const TableRow = ({ date, particulars, vchType, vchNo, debit, credit, isHeader, isSummary, index }) => (
        <View className={`flex-row border border-gray-300 py-2 ${isHeader ? 'bg-gray-200' : isSummary ? 'bg-gray-100' : index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
            <Text className="w-[60px] p-2 text-sm text-left border-r border-gray-300">{date}</Text>
            <Text className="w-[120px] p-2 text-sm text-left border-r border-gray-300">{particulars}</Text>
            <Text className="w-[80px] p-2 text-sm text-left border-r border-gray-300">{vchType}</Text>
            <Text className="w-[80px] p-2 text-sm text-left border-r border-gray-300">{vchNo}</Text>
            <Text className="w-[80px] p-2 text-sm text-right border-r border-gray-300">{debit}</Text>
            <Text className="w-[80px] p-2 text-sm text-right">{credit}</Text>
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-white">
            <View style={{ paddingTop: insets.top }} className="bg-blue-600 shadow-md">
                <View className="p-4 flex-row justify-between items-center">
                    <TouchableOpacity onPress={() => router.back()} className="p-2">
                        <BackIcon />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-white">Ledger Statement</Text>
                    
                    <TouchableOpacity onPress={handleExportToCsv} disabled={isExporting} className="p-2">
                        {isExporting ? <ActivityIndicator color="#FFFFFF" /> : <ExportIcon />}
                    </TouchableOpacity>
                </View>
            </View>
            <ScrollView className="flex-1">
                <View className="p-4">
                    <Text className="text-xl font-bold text-center text-gray-800">{company.cpName}</Text>
                    <Text className="text-sm text-center text-gray-600">{company.cpAddress}</Text>
                    <Text className="text-sm text-center text-gray-600">Mobile: {company.cpContNo}</Text>
                    {company.cpGstNo && <Text className="text-sm text-center text-gray-600">GSTIN: {company.cpGstNo}</Text>}
                    <View className="h-2" />
                    <Text className="text-lg font-bold text-center text-blue-600">{ledger.lgName}</Text>
                    <Text className="text-sm text-center text-gray-600">Ledger Account</Text>
                    <Text className="text-sm text-center text-gray-600">{ledger.lgAddress}</Text>
                    <Text className="text-sm text-center text-gray-600">Mobile: {ledger.lgContNo}</Text>
                    <Text className="text-sm text-center text-gray-600 mt-2">{formatDate(fromDate)} To {formatDate(toDate)}</Text>
                </View>
                
                <View className="mx-2 mt-4">
                    <ScrollView horizontal>
                        <View className="min-w-[420px]">
                            <TableRow 
                                isHeader
                                date="Date"
                                particulars="Particulars"
                                vchType="Voucher Type"
                                vchNo="Voucher No"
                                debit="Debit"
                                credit="Credit"
                            />
                            <TableRow 
                                date={formatDate(fromDate)}
                                particulars=""
                                vchType=""
                                vchNo="Opening Balance"
                                debit={effectiveBalanceType === 'dr' ? formatAmount(openingBalance) : ""}
                                credit={effectiveBalanceType === 'cr' ? formatAmount(openingBalance) : ""}
                            />
                            {transactions.map((txn, index) => (
                                <TableRow
                                    key={index}
                                    date={formatDate(txn.acctTransactionDate)}
                                    particulars={txn.acctType === "salary" ? `Salary (${formatDate(txn.eapFromDate)} to ${formatDate(txn.eapToDate)})` : txn.acctType}
                                    vchType={txn.acctType}
                                    vchNo={txn.acctReferenceId}
                                    debit={txn.acctEntryType === "dr" ? formatAmount(txn.acctAmount) : ""}
                                    credit={txn.acctEntryType === "cr" ? formatAmount(txn.acctAmount) : ""}
                                    index={index}
                                />
                            ))}
                            <TableRow 
                                isSummary
                                date=""
                                particulars=""
                                vchType=""
                                vchNo="Current Total"
                                debit={formatAmount(transactionDebitTotal)}
                                credit={formatAmount(transactionCreditTotal)}
                            />
                             <TableRow 
                                date={formatDate(fromDate)}
                                particulars=""
                                vchType=""
                                vchNo="Opening Balance"
                                debit={effectiveBalanceType === 'dr' ? formatAmount(openingBalance) : ""}
                                credit={effectiveBalanceType === 'cr' ? formatAmount(openingBalance) : ""}
                             />
                            <TableRow 
                                isSummary
                                date=""
                                particulars=""
                                vchType=""
                                vchNo="Current Total"
                                debit={formatAmount(currentDebitTotal)}
                                credit={formatAmount(currentCreditTotal)}
                            />
                            <TableRow 
                                isSummary
                                date={formatDate(toDate)}
                                particulars=""
                                vchType=""
                                vchNo="Closing Balance"
                                debit={closingBalance > 0 ? formatAmount(closingBalance) : ""}
                                credit={closingBalance < 0 ? formatAmount(Math.abs(closingBalance)) : ""}
                            />
                            <TableRow 
                                isSummary
                                date=""
                                particulars=""
                                vchType=""
                                vchNo="Total"
                                debit={formatAmount(finalDebitTotal)}
                                credit={formatAmount(finalCreditTotal)}
                            />
                        </View>
                    </ScrollView>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default LedgerViewScreen;