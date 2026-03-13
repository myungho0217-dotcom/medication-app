import { useState } from 'react';
import { format, startOfMonth, endOfMonth, parseISO } from 'date-fns';
import { BarChart2, CheckCircle, XCircle, Download } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function StatsScreen({ history, medications }) {
  const [reportMonth, setReportMonth] = useState(format(new Date(), 'yyyy-MM'));

  // Calculate stats for the selected period
  const calculateStats = () => {
    // Determine start/end of the current month filter
    const year = parseInt(reportMonth.split('-')[0]);
    const month = parseInt(reportMonth.split('-')[1]) - 1; // 0-indexed
    
    const start = startOfMonth(new Date(year, month));
    const end = endOfMonth(new Date(year, month));

    // Filter history to current month
    const filteredHistory = history.filter(h => {
      const actualTime = parseISO(h.actualTime);
      return actualTime >= start && actualTime <= end;
    });

    const taken = filteredHistory.filter(h => h.status === 'TAKEN').length;
    const skipped = filteredHistory.filter(h => h.status === 'SKIPPED').length;
    const total = taken + skipped;
    const adherenceRate = total > 0 ? Math.round((taken / total) * 100) : 0;

    // By Medication Breakdown
    const breakdown = {};
    medications.forEach(med => {
      breakdown[med.id] = { name: med.name, taken: 0, skipped: 0 };
    });

    filteredHistory.forEach(h => {
      if (breakdown[h.medicationId]) {
        if (h.status === 'TAKEN') breakdown[h.medicationId].taken++;
        if (h.status === 'SKIPPED') breakdown[h.medicationId].skipped++;
      }
    });

    return { taken, skipped, total, adherenceRate, breakdown: Object.values(breakdown).filter(m => m.taken > 0 || m.skipped > 0) };
  };

  const exportToExcel = () => {
    // 1. 등록된 약품 시트 데이터 준비
    const medData = medications.map(med => ({
      '약품명': med.name,
      '복용 시작일': med.startDate,
      '복용 종료일': med.endDate,
      '복용 시간': med.times.join(', '),
      '특이사항': med.note || ''
    }));

    // 2. 전체 복용 기록 시트 데이터 준비
    const historyData = history.map(h => {
      const med = medications.find(m => m.id === h.medicationId);
      return {
        '날짜/시간': format(parseISO(h.actualTime), 'yyyy-MM-dd HH:mm:ss'),
        '약품명': med ? med.name : '알수없음',
        '예정시간': h.scheduledTime,
        '상태': h.status === 'TAKEN' ? '복용' : '보류/미복용'
      };
    }).sort((a, b) => new Date(b['날짜/시간']) - new Date(a['날짜/시간'])); // 최신순

    // 워크북 생성
    const wb = XLSX.utils.book_new();
    
    // 시트 추가
    const wsHistory = XLSX.utils.json_to_sheet(historyData.length > 0 ? historyData : [{ '알림': '기록이 없습니다' }]);
    const wsMeds = XLSX.utils.json_to_sheet(medData.length > 0 ? medData : [{ '알림': '등록된 약품이 없습니다' }]);
    
    XLSX.utils.book_append_sheet(wb, wsHistory, "복용 기록");
    XLSX.utils.book_append_sheet(wb, wsMeds, "등록된 약품 목록");

    // 파일 저장
    const timestamp = format(new Date(), 'yyyyMMdd_HHmm');
    XLSX.writeFile(wb, `약복용관리_백업_${timestamp}.xlsx`);
  };

  const stats = calculateStats();

  return (
    <div className="stats-screen glass" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ margin: 0, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BarChart2 size={24} />
          복용 통계
        </h2>
        <button 
          onClick={exportToExcel}
          className="btn"
          style={{ background: 'var(--surface-bg)', border: '1px solid var(--primary)', color: 'var(--primary)', padding: '0.4rem 0.75rem', fontSize: '0.875rem' }}
        >
          <Download size={16} style={{ marginRight: '0.25rem' }} /> EXCEL 저장
        </button>
      </div>

      <div className="form-group">
        <label className="form-label">조회 월 선택</label>
        <input 
          type="month" 
          className="form-control" 
          value={reportMonth} 
          onChange={(e) => setReportMonth(e.target.value)}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ background: 'var(--surface-bg)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--surface-border)', textAlign: 'center' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>전체 복용률</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>{stats.adherenceRate}%</div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ background: 'var(--surface-bg)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--surface-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem' }}><CheckCircle size={16} color="var(--secondary)"/> 복용 완료</span>
            <strong style={{ color: 'var(--secondary)' }}>{stats.taken}회</strong>
          </div>
          <div style={{ background: 'var(--surface-bg)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--surface-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem' }}><XCircle size={16} color="var(--danger)"/> 미복용</span>
            <strong style={{ color: 'var(--danger)' }}>{stats.skipped}회</strong>
          </div>
        </div>
      </div>

      <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>약품별 상세</h3>
      {stats.breakdown.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem 0' }}>해당 월에 기록된 데이터가 없습니다.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {stats.breakdown.map((item, i) => (
            <div key={i} style={{ background: 'var(--surface-bg)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--surface-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <strong>{item.name}</strong>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  복용률 {Math.round((item.taken / (item.taken + item.skipped)) * 100)}%
                </span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'var(--surface-border)', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: `${(item.taken / (item.taken + item.skipped)) * 100}%`, background: 'var(--secondary)' }}></div>
                <div style={{ width: `${(item.skipped / (item.taken + item.skipped)) * 100}%`, background: 'var(--danger)' }}></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
