import { format, isToday, parseISO, differenceInDays } from 'date-fns';
import { Pill, Clock, AlertTriangle } from 'lucide-react';

export default function HomeScreen({ medications, history, onRecordDose }) {
  // Get today's scheduled medications
  const getTodaySchedule = () => {
    const today = new Date();
    const schedule = [];

    medications.forEach(med => {
      const start = new Date(med.startDate);
      const end = new Date(med.endDate);
      end.setHours(23, 59, 59, 999);

      if (today >= start && today <= end) {
        med.times.forEach(time => {
          // Check if this specific dose was already recorded today
          const doseHistory = history.find(h => 
            h.medicationId === med.id && 
            h.scheduledTime === time && 
            isToday(parseISO(h.actualTime))
          );

          schedule.push({
            ...med,
            scheduledTime: time,
            status: doseHistory ? doseHistory.status : 'PENDING'
          });
        });
      }
    });

    return schedule.sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
  };

  const getExpiringMedications = () => {
    const today = new Date();
    return medications.filter(med => {
      const end = new Date(med.endDate);
      const daysLeft = differenceInDays(end, today);
      // 복용 중이면서 종료일이 7일 이하로 남은 약품 (0일이면 오늘 종료)
      return daysLeft >= 0 && daysLeft <= 7;
    });
  };

  const todaySchedule = getTodaySchedule();
  const expiringMeds = getExpiringMedications();

  return (
    <div className="home-screen">
      <div className="glass" style={{ padding: '1.5rem', marginBottom: '1.5rem', background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%)', color: 'white' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
          {format(new Date(), 'M월 d일 (E)')}
        </h2>
        <p style={{ opacity: 0.9 }}>
          오늘 복용할 약이 {todaySchedule.filter(s => s.status === 'PENDING').length}건 남았습니다.
        </p>
      </div>

      {expiringMeds.length > 0 && (
        <div className="glass" style={{ padding: '1rem', marginBottom: '1.5rem', borderLeft: '4px solid var(--warning)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--warning)', fontWeight: 'bold' }}>
            <AlertTriangle size={20} />
            처방 갱신 필요 알림
          </div>
          {expiringMeds.map(med => (
            <p key={med.id} style={{ fontSize: '0.875rem', margin: 0 }}>
              • <strong>{med.name}</strong> 복용이 {differenceInDays(new Date(med.endDate), new Date()) === 0 ? '오늘' : `${differenceInDays(new Date(med.endDate), new Date())}일 뒤`} 종료됩니다.
            </p>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {todaySchedule.length === 0 ? (
          <div className="glass" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Pill size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <p>오늘 복용 일정이 없습니다.</p>
          </div>
        ) : (
          todaySchedule.map((item, index) => (
            <div key={`${item.id}-${item.scheduledTime}-${index}`} className="glass" style={{ 
              padding: '1.25rem', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              borderLeft: item.status === 'TAKEN' ? '4px solid var(--secondary)' : 
                          item.status === 'SKIPPED' ? '4px solid var(--danger)' : 
                          '4px solid var(--primary)',
              opacity: item.status !== 'PENDING' ? 0.7 : 1
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <Clock size={16} color="var(--text-muted)" />
                  <span style={{ fontWeight: '600', fontSize: '1.125rem' }}>{item.scheduledTime}</span>
                </div>
                <h3 style={{ margin: 0, fontSize: '1.125rem', color: 'var(--text-main)' }}>{item.name}</h3>
                {item.note && <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.note}</p>}
              </div>

              {item.status === 'PENDING' && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn" 
                    style={{ background: 'var(--secondary)', color: 'white', padding: '0.5rem 1rem' }}
                    onClick={() => onRecordDose(item.id, item.scheduledTime, 'TAKEN')}
                  >
                    복용
                  </button>
                  <button 
                    className="btn" 
                    style={{ background: 'var(--surface-bg)', border: '1px solid var(--danger)', color: 'var(--danger)', padding: '0.5rem 1rem' }}
                    onClick={() => onRecordDose(item.id, item.scheduledTime, 'SKIPPED')}
                  >
                    보류
                  </button>
                </div>
              )}
              {item.status === 'TAKEN' && <span style={{ color: 'var(--secondary)', fontWeight: '600', fontSize: '0.875rem' }}>복용 완료</span>}
              {item.status === 'SKIPPED' && <span style={{ color: 'var(--danger)', fontWeight: '600', fontSize: '0.875rem' }}>미복용</span>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
