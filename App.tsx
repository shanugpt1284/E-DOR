import React, { useState, useMemo } from 'react';
import { UserRole, ReportStatus, DORData, PipelineSegment, Batch, StockEntry, MonthlyLedgerEntry, VesselStatus, ILPPlan, DOROverrides } from './types';
import Layout from './components/Layout';
import SummaryDashboard from './components/SummaryDashboard';
import MonthlyLedger from './components/MonthlyLedger';
import { PumpingForm, ShutdownForm, StockEntryForm } from './components/DataEntryForms';
import BatchTracking from './components/BatchTracking';
import YearlyCumulative from './components/YearlyCumulative';
import CIDosingModule from './components/CIDosingModule';
import LandingPage from './components/LandingPage';
import ILPPlanning from './components/ILPPlanning';
import LoginPage from './components/LoginPage';
import ReviewApprove from './components/ReviewApprove';
import InfographicDashboard from './components/InfographicDashboard';
import { RECEIPT_LOCATIONS, INITIAL_STORAGE_CONFIG, IMS_INFO, AOP_TARGETS } from './constants';
import { calculateDailyTarget } from './utils/calculations';
import ExcelJS from 'exceljs';

const INITIAL_ILP: ILPPlan[] = RECEIPT_LOCATIONS.map(loc => {
  const annual = AOP_TARGETS[loc] || 350000;
  return {
    location: loc,
    monthlyTarget: 35100, 
    dailyTarget: 35100 / (new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()),
    aopMonthlyTarget: annual / 12,
    aopDailyTarget: annual / 365
  };
});

const INITIAL_OVERRIDES: DOROverrides = {
  offtake: { 'Chakan': '0.743', 'Shikrapur': '0.743', 'Patalganga': '0.743', 'Rasayani': '0.743' },
  reasonDay: { 'Chakan': 'NA', 'Patalganga': 'NA', 'Shikrapur': 'NA', 'Rasayani': 'NA' },
  reasonMonth: { 'Chakan': 'NA', 'Patalganga': 'NA', 'Shikrapur': 'NA', 'Rasayani': 'NA' },
  remarks: { 'Chakan': '', 'Patalganga': '', 'Shikrapur': '', 'Rasayani': '' },
  qcIssues: 'NIL',
  slowDown: 'NA',
  incident: 'NIL',
  auditRemarks: 'NIL'
};

const INITIAL_DATA: DORData = {
  id: 'DOR-' + new Date().toLocaleDateString(),
  date: new Date().toISOString().split('T')[0], // Standardized ISO for better parsing
  status: ReportStatus.DRAFT,
  shiftOfficer: 'Rahul Sharma',
  pumping: [],
  shutdowns: [],
  locationStocks: INITIAL_STORAGE_CONFIG,
  stocks: [], 
  lineFill: [],
  ilpPlans: INITIAL_ILP,
  ciStock: {
    openingStock: 2500,
    monthlyReceipt: 1200,
    dailyConsumptionAvg: 70
  },
  monthlyLedger: [],
  overrides: INITIAL_OVERRIDES
};

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<'landing' | 'login' | 'app'>('landing');
  const [activeRole, setActiveRole] = useState<UserRole>(UserRole.SHIFT_OFFICER);
  const [currentUser, setCurrentUser] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [dorData, setDorData] = useState<DORData>(INITIAL_DATA);

  const handleLogin = (role: UserRole, username: string) => {
    setActiveRole(role);
    setCurrentUser(username);
    setViewMode('app');
    setActiveTab('dashboard');
  };

  const handleStatusUpdate = (status: ReportStatus) => {
    setDorData(prev => ({ ...prev, status }));
  };

  const handleOverrideUpdate = (newOverrides: Partial<DOROverrides>) => {
    setDorData(prev => ({ ...prev, overrides: { ...prev.overrides, ...newOverrides } }));
  };

  const lineFill = useMemo(() => {
    const JUNCTIONS: Record<string, number> = { uran: 737, patalganga: 1936, rasayani: 1936, chakan: 5697, shikrapur: 7355 };
    const SPUR_CAPS: Record<string, number> = { patalganga: 42, rasayani: 88, chakan: 224 };
    const TRUNK_CAPACITY = 7355;
    const URAN_KM = 737;
    let trunk: Batch[] = [{ batchNumber: 'INITIAL-LINEFILL', company: 'HPCL', quantity: TRUNK_CAPACITY }]; 
    let spurs: Record<string, Batch[]> = { 'patalganga': [], 'rasayani': [], 'chakan': [] };
    const sortedEntries = [...dorData.pumping].sort((a, b) => a.id.localeCompare(b.id));

    sortedEntries.forEach(entry => {
      const Q = entry.readings.source.calculated;
      const dest = entry.destination.toLowerCase();
      const junctionJ = JUNCTIONS[dest] || TRUNK_CAPACITY;
      const injectionKM = entry.source.toUpperCase().includes('URAN') ? URAN_KM : 0;
      const spurKey = Object.keys(SPUR_CAPS).find(k => dest.includes(k));

      let unaffectedUpstream: Batch[] = [];
      let affectedPart: Batch[] = [];
      let currentVol = 0;
      trunk.forEach(b => {
        if (currentVol + b.quantity <= injectionKM) {
          unaffectedUpstream.push(b);
          currentVol += b.quantity;
        } else if (currentVol < injectionKM) {
          const fitUp = injectionKM - currentVol;
          const fitDown = b.quantity - fitUp;
          unaffectedUpstream.push({ ...b, quantity: fitUp });
          affectedPart.push({ ...b, quantity: fitDown });
          currentVol += b.quantity;
        } else {
          affectedPart.push(b);
          currentVol += b.quantity;
        }
      });

      let batchesToJunction: Batch[] = [];
      let batchesAfterJunction: Batch[] = [];
      let trunkVolFromInjection = injectionKM;
      affectedPart.forEach(b => {
        if (trunkVolFromInjection < junctionJ) {
          const availableToJ = junctionJ - trunkVolFromInjection;
          const fitsToJ = Math.min(b.quantity, availableToJ);
          const fitsAfterJ = b.quantity - fitsToJ;
          if (fitsToJ > 0) batchesToJunction.push({ ...b, quantity: fitsToJ });
          if (fitsAfterJ > 0) batchesAfterJunction.push({ ...b, quantity: fitsAfterJ });
          trunkVolFromInjection += b.quantity;
        } else {
          batchesAfterJunction.push(b);
        }
      });

      let diverted: Batch[] = [];
      let newSection: Batch[] = [];
      let sectionCapacity = junctionJ - injectionKM;
      const newBatchQuantityInTrunk = Math.min(Q, sectionCapacity);
      const newBatchOverflow = Q - newBatchQuantityInTrunk;
      newSection.push({ batchNumber: entry.batchNumber, company: entry.company, quantity: newBatchQuantityInTrunk });
      if (newBatchOverflow > 0) diverted.push({ batchNumber: entry.batchNumber, company: entry.company, quantity: newBatchOverflow });

      let currentSectionTotal = newBatchQuantityInTrunk;
      batchesToJunction.forEach(b => {
        if (currentSectionTotal < sectionCapacity) {
          const spaceRemaining = sectionCapacity - currentSectionTotal;
          const staysInTrunk = Math.min(b.quantity, spaceRemaining);
          const entersDestination = b.quantity - staysInTrunk;
          if (staysInTrunk > 0) newSection.push({ ...b, quantity: staysInTrunk });
          if (entersDestination > 0) diverted.push({ ...b, quantity: entersDestination });
          currentSectionTotal += staysInTrunk;
        } else {
          diverted.push(b);
        }
      });

      trunk = [...unaffectedUpstream, ...newSection, ...batchesAfterJunction];
      if (spurKey && diverted.length > 0) {
        [...diverted].reverse().forEach(d => spurs[spurKey!].unshift(d));
        let spurTotal = 0;
        spurs[spurKey] = spurs[spurKey].filter(b => {
          spurTotal += b.quantity;
          return (spurTotal - b.quantity) < SPUR_CAPS[spurKey!];
        }).map((b, i, arr) => {
          let prevTotal = arr.slice(0, i).reduce((sum, x) => sum + x.quantity, 0);
          return { ...b, quantity: Math.min(b.quantity, SPUR_CAPS[spurKey!] - prevTotal) };
        });
      }
    });

    const segments: PipelineSegment[] = [
      { name: 'MUPL (Mahul → Uran)', capacity: 737, batches: [] },
      { name: 'URAN → SV4', capacity: 1936 - 737, batches: [] },
      { name: 'SV4 → SV11', capacity: 5697 - 1936, batches: [] },
      { name: 'SV11 → Shikrapur', capacity: 7355 - 5697, batches: [] }
    ];

    let offset = 0;
    trunk.forEach(b => {
      segments.forEach((seg, idx) => {
        const segDef = [{ s: 0, e: 737 }, { s: 737, e: 1936 }, { s: 1936, e: 5697 }, { s: 5697, e: 7355 }][idx];
        const oStart = Math.max(offset, segDef.s);
        const oEnd = Math.min(offset + b.quantity, segDef.e);
        if (oEnd > oStart) seg.batches.push({ ...b, quantity: oEnd - oStart });
      });
      offset += b.quantity;
    });

    Object.entries(spurs).forEach(([key, batches]) => {
      const nameMap: Record<string, string> = { patalganga: 'SV4 → Patalganga', rasayani: 'SV4 → Rasayani', chakan: 'SV11 → Chakan' };
      segments.push({ name: nameMap[key], capacity: SPUR_CAPS[key], batches, isSpur: true });
    });
    return segments;
  }, [dorData.pumping]);

  const handleExport = async () => {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = currentUser || 'UCSPL User';
    workbook.lastModifiedBy = currentUser || 'UCSPL User';
    workbook.created = new Date();
    workbook.modified = new Date();

    // Reusable Styling Helpers
    const styles = {
      header: { font: { bold: true, size: 12, color: { argb: 'FFFFFFFF' } }, fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } }, alignment: { horizontal: 'center', vertical: 'middle', wrapText: true }, border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } } },
      subHeader: { font: { bold: true, size: 10, color: { argb: 'FFFFFFFF' } }, fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF334155' } }, alignment: { horizontal: 'center', vertical: 'middle' }, border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } } },
      cell: { font: { size: 10 }, alignment: { vertical: 'middle', horizontal: 'center' }, border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } } },
      greenCell: { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } }, font: { color: { argb: 'FF065F46' }, bold: true }, alignment: { horizontal: 'center' }, border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } } },
      redCell: { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } }, font: { color: { argb: 'FF991B1B' }, bold: true }, alignment: { horizontal: 'center' }, border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } } },
      amberHeader: { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFBBF24' } }, font: { bold: true, color: { argb: 'FF000000' }, size: 10 }, alignment: { horizontal: 'center', vertical: 'middle' }, border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } } },
      emeraldHeader: { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF059669' } }, font: { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 }, alignment: { horizontal: 'center', vertical: 'middle' }, border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } } },
      darkHeader: { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } }, font: { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 }, alignment: { horizontal: 'center' }, border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } } }
    };

    const applyStyle = (cell: ExcelJS.Cell, style: any) => {
      Object.assign(cell, style);
    };

    // SHEET 1: DOR Summary (COMPREHENSIVE UI REPLICATION)
    const summarySheet = workbook.addWorksheet('DOR Summary');
    summarySheet.columns = [{ width: 25 }, { width: 15 }, { width: 18 }, { width: 15 }, { width: 12 }, { width: 12 }, { width: 12 }, { width: 12 }, { width: 12 }, { width: 12 }, { width: 15 }, { width: 20 }, { width: 20 }, { width: 20 }];
    
    // Header Block
    summarySheet.mergeCells('A1:B2');
    summarySheet.getCell('A1').value = 'HPCL LOGO AREA'; 
    summarySheet.getCell('A1').alignment = { vertical: 'middle', horizontal: 'center' };
    
    summarySheet.mergeCells('C1:N1');
    applyStyle(summarySheet.getCell('C1'), styles.header);
    summarySheet.getCell('C1').value = 'HINDUSTAN PETROLEUM CORPORATION LIMITED';
    summarySheet.getCell('C1').font = { bold: true, size: 16, color: { argb: 'FFFFFFFF' } };

    summarySheet.mergeCells('C2:N2');
    applyStyle(summarySheet.getCell('C2'), styles.header);
    summarySheet.getCell('C2').value = 'URAN CHAKAN SHIKRAPUR LPG PIPELINE (UCSPL)';
    summarySheet.getCell('C2').font = { bold: true, size: 12, color: { argb: 'FFFFFFFF' } };

    summarySheet.mergeCells('A3:B3');
    summarySheet.getCell('A3').value = 'TITLE:';
    summarySheet.getCell('A3').font = { bold: true };
    summarySheet.mergeCells('C3:N3');
    summarySheet.getCell('C3').value = 'Daily Operating Report (DOR)';
    summarySheet.getCell('C3').alignment = { horizontal: 'center' };
    summarySheet.getCell('C3').font = { bold: true, size: 14 };

    // IMS Info Row
    summarySheet.addRow(['ISSUE NO. : ' + IMS_INFO.issueNo, '', 'REVISION NO. : ' + IMS_INFO.revisionNo, '', 'EFFECTIVE DATE : ' + IMS_INFO.effectiveDate, '', 'DOCUMENT NO. ' + IMS_INFO.documentNo, '', '', '', '', '', '', 'SHEET : 1 OF 1']);
    summarySheet.mergeCells('A4:B4');
    summarySheet.mergeCells('C4:D4');
    summarySheet.mergeCells('E4:F4');
    summarySheet.mergeCells('G4:M4');
    summarySheet.getRow(4).eachCell(c => { applyStyle(c, styles.subHeader); c.font.size = 9; });

    summarySheet.addRow([]);

    // DOR Metadata Row
    summarySheet.addRow(['DOR Date:', dorData.date, '', 'Workflow Status:', dorData.status]);
    summarySheet.getRow(6).getCell(1).font = { bold: true };
    summarySheet.getRow(6).getCell(4).font = { bold: true };

    summarySheet.addRow([]);

    // Throughput Table - Primary Headers
    const mainHead = summarySheet.addRow(['Thruput Day (TMT)', '', '', '', '', '', 'Thruput Month (TMT)', '', '', '', 'Required Daily thruput', 'Reason Day Short Fall', 'Reason Month Cum short fall', 'Remarks']);
    summarySheet.mergeCells(`A${mainHead.number}:F${mainHead.number}`);
    summarySheet.mergeCells(`G${mainHead.number}:J${mainHead.number}`);
    summarySheet.mergeCells(`K${mainHead.number}:K${mainHead.number + 1}`);
    summarySheet.mergeCells(`L${mainHead.number}:L${mainHead.number + 1}`);
    summarySheet.mergeCells(`M${mainHead.number}:M${mainHead.number + 1}`);
    summarySheet.mergeCells(`N${mainHead.number}:N${mainHead.number + 1}`);
    mainHead.eachCell(c => applyStyle(c, styles.header));

    // Throughput Table - Sub Headers
    const subHead = summarySheet.addRow(['Pumping Location', 'Qty Pumped (URAN)', 'Reciept Location', 'Qty Received', 'Plan (ILP)', 'Variation', 'MDP', 'MTD Actual', 'Cum. Plan', 'Variation']);
    subHead.eachCell(c => applyStyle(c, styles.emeraldHeader));

    // Calculate Data
    const reportDate = new Date(dorData.date);
    const reportDay = reportDate.getDate();
    const reportMonth = reportDate.getMonth();
    const reportYear = reportDate.getFullYear();

    const throughputRows: any[] = [];
    dorData.ilpPlans.forEach(plan => {
      const isBPC = plan.location === 'Shikrapur' || plan.location === 'Rasayani';
      const sources = isBPC 
        ? [{ name: 'BPCL-MR (Direct)', r: 0.5 }, { name: 'BPCL-Uran MSV', r: 0.5 }]
        : [{ name: 'HPCL-MR (Direct)', r: 0.4 }, { name: 'HPCL-MR-AEGIS', r: 0.4 }, { name: 'HPCL-Uran MSV', r: 0.2 }];

      const dayActual = (dorData.pumping.filter(p => p.destination === plan.location && new Date(p.entryDate).getDate() === reportDay).reduce((s,p)=>s+p.readings.receipt.calculated, 0)) / 1000;
      const dayPumped = (dorData.pumping.filter(p => p.destination === plan.location && new Date(p.entryDate).getDate() === reportDay).reduce((s,p)=>s+p.readings.uran.calculated, 0)) / 1000;
      const mtdActual = (dorData.pumping.filter(p => p.destination === plan.location && new Date(p.entryDate).getMonth() === reportMonth).reduce((s,p)=>s+p.readings.receipt.calculated, 0)) / 1000;
      const mtdPlan = (plan.dailyTarget * reportDay) / 1000;

      sources.forEach((s, sIdx) => {
        throughputRows.push({
          source: s.name,
          pLoc: plan.location,
          qtyP: (dayPumped * s.r).toFixed(2),
          qtyR: dayActual.toFixed(2),
          planI: (plan.dailyTarget / 1000).toFixed(2),
          varD: (dayActual - plan.dailyTarget/1000).toFixed(2),
          mdp: (plan.monthlyTarget / 1000).toFixed(2),
          mtdA: mtdActual.toFixed(2),
          mtdP: mtdPlan.toFixed(2),
          mtdV: (mtdActual - mtdPlan).toFixed(2),
          req: ((plan.dailyTarget / 1000) * 2).toFixed(2), 
          isFirst: sIdx === 0,
          rowSpan: sources.length,
          loc: plan.location
        });
      });
    });

    throughputRows.forEach(r => {
      const nr = summarySheet.addRow([
        r.source, r.qtyP, r.loc, r.qtyR, r.planI, r.varD, r.mdp, r.mtdA, r.mtdP, r.mtdV, r.req, 
        dorData.overrides.reasonDay[r.loc] || 'NA',
        dorData.overrides.reasonMonth[r.loc] || 'NA',
        dorData.overrides.remarks[r.loc] || 'NIL'
      ]);
      nr.eachCell(c => applyStyle(c, styles.cell));
      if (parseFloat(r.varD) < 0) applyStyle(nr.getCell(6), styles.redCell);
      if (parseFloat(r.mtdV) < 0) applyStyle(nr.getCell(10), styles.redCell);
    });

    const totalRow = summarySheet.addRow(['TOTAL UCSPL', '', '', '', '', '', '', '', '', '', '', '', '', '']);
    summarySheet.mergeCells(`A${totalRow.number}:B${totalRow.number}`);
    totalRow.eachCell(c => applyStyle(c, styles.amberHeader));

    summarySheet.addRow([]);

    // Stock and Ullage Details Table
    const stockHead = summarySheet.addRow(['UCSPL Stock and Ullage details', '', '', '', '', '']);
    summarySheet.mergeCells(`A${stockHead.number}:E${stockHead.number}`);
    applyStyle(stockHead.getCell(1), styles.emeraldHeader);

    const stockSub = summarySheet.addRow(['Location', 'HPC CHAKAN', 'BPC SHIKRAPUR', 'HPC PATALGANGA', 'BPC RASAYANI']);
    stockSub.eachCell(c => applyStyle(c, styles.subHeader));

    const offtakeRows = [
      ['Pumping receipt plant (TMT)', '1.170', '1.170', '1.170', '1.170'],
      ['TMT Off-take', dorData.overrides.offtake['Chakan'], dorData.overrides.offtake['Shikrapur'], dorData.overrides.offtake['Patalganga'], dorData.overrides.offtake['Rasayani']],
      ['TMT Available stock', '2.140', '1.850', '2.010', '1.770'],
      ['TMT ullage', '0.450', '0.320', '0.210', '0.190'],
      ['TMT Coverage days', '2.5', '1.8', '2.1', '1.9']
    ];

    offtakeRows.forEach(or => {
      const r = summarySheet.addRow(or);
      r.eachCell(c => applyStyle(c, styles.cell));
    });

    summarySheet.addRow([]);

    // Shutdown and Admin sections
    const shutAdminHead = summarySheet.addRow(['Shutdown Details', '', '', 'Administrative Overview', '', '']);
    summarySheet.mergeCells(`A${shutAdminHead.number}:C${shutAdminHead.number}`);
    summarySheet.mergeCells(`D${shutAdminHead.number}:F${shutAdminHead.number}`);
    applyStyle(shutAdminHead.getCell(1), styles.header);
    applyStyle(shutAdminHead.getCell(4), styles.darkHeader);

    const adminDetails = [
      ['Total Not Attributable', '00:00', '', 'QC Product quality issues', dorData.overrides.qcIssues, ''],
      ['Total Attributable', '00:00', '', 'Slow down speed restrictions', dorData.overrides.slowDown, ''],
      ['', '', '', 'Incident safety report', dorData.overrides.incident, ''],
      ['Remarks:', 'NIL', '', 'Audit General remarks', dorData.overrides.auditRemarks, '']
    ];

    adminDetails.forEach(ad => {
      const r = summarySheet.addRow(ad);
      summarySheet.mergeCells(`A${r.number}:B${r.number}`);
      summarySheet.mergeCells(`D${r.number}:E${r.number}`);
      r.eachCell(c => { if(c.value) applyStyle(c, styles.cell); });
    });

    // Final workbook generation
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    const cleanDate = dorData.date.replace(/\//g, '-');
    anchor.download = `e-DOR_${cleanDate}_UCSPL_HQO.xlsx`;
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  if (viewMode === 'landing') {
    return <LandingPage onEnter={() => setViewMode('login')} />;
  }

  if (viewMode === 'login') {
    return <LoginPage onLogin={handleLogin} onBack={() => setViewMode('landing')} />;
  }

  return (
    <Layout 
      activeRole={activeRole} 
      setActiveRole={setActiveRole} 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
      onLogout={() => setViewMode('landing')}
      onExport={handleExport}
    >
      {activeTab === 'dashboard' && (
        <InfographicDashboard 
          data={dorData} 
          onDateChange={(newDate) => setDorData(prev => ({ ...prev, date: newDate }))}
        />
      )}
      {activeTab === 'summary' && (
        <SummaryDashboard 
          data={dorData} 
          updateOverrides={handleOverrideUpdate}
          onDateChange={(newDate) => setDorData(prev => ({ ...prev, date: newDate }))}
        />
      )}
      {activeTab === 'ledger' && <MonthlyLedger data={dorData} />}
      {activeTab === 'pumping' && (
        <PumpingForm 
          entries={dorData.pumping} 
          onAdd={(e) => setDorData({ ...dorData, pumping: [...dorData.pumping, e] })}
          onDelete={(id) => setDorData({ ...dorData, pumping: dorData.pumping.filter(p => p.id !== id) })}
        />
      )}
      {activeTab === 'batch' && <BatchTracking segments={lineFill} />}
      {activeTab === 'ci' && (
        <CIDosingModule 
          data={dorData} 
          updateCIStock={(s) => setDorData({ ...dorData, ciStock: s })}
        />
      )}
      {activeTab === 'stock' && (
        <StockEntryForm 
          locationStocks={dorData.locationStocks} 
          onUpdate={(ls) => setDorData({ ...dorData, locationStocks: ls })}
        />
      )}
      {activeTab === 'ilp' && (
        <ILPPlanning 
          plans={dorData.ilpPlans} 
          onUpdate={(plans) => setDorData({ ...dorData, ilpPlans: plans })}
          reportDate={dorData.date}
        />
      )}
      {activeTab === 'shutdown' && (
        <ShutdownForm 
          entries={dorData.shutdowns} 
          onAdd={(s) => setDorData({ ...dorData, shutdowns: [...dorData.shutdowns, s] })}
          onDelete={(id) => setDorData({ ...dorData, shutdowns: dorData.shutdowns.filter(s => s.id !== id) })}
        />
      )}
      {activeTab === 'yearly' && <YearlyCumulative pumping={dorData.pumping} />}
      {activeTab === 'review' && (
        <ReviewApprove 
          data={dorData} 
          activeRole={activeRole} 
          onStatusUpdate={handleStatusUpdate} 
        />
      )}
    </Layout>
  );
};

export default App;