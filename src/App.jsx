import { useState, useEffect } from 'react'
import { PlusCircle, List, BarChart2, Bell } from 'lucide-react'
import { useMedications } from './hooks/useMedications'
import HomeScreen from './components/HomeScreen'
import AddMedication from './components/AddMedication'
import StatsScreen from './components/StatsScreen'
import { requestNotificationPermission, sendNotification } from './utils/notifications'

function App() {
  const [currentTab, setCurrentTab] = useState('home');
  const { medications, history, addMedication, recordDose } = useMedications();
  const [notificationGranted, setNotificationGranted] = useState(false);

  useEffect(() => {
    // 앱 초기화 시 알림 권한 요청
    const initNotifications = async () => {
      const granted = await requestNotificationPermission();
      setNotificationGranted(granted);
    };
    initNotifications();

    // 1분마다 알림 체크 타이머
    const checkInterval = setInterval(() => {
      checkMedicationsForNotification();
    }, 60000); // 1분에 한번씩 체크

    return () => clearInterval(checkInterval);
  }, [medications, history]);

  const checkMedicationsForNotification = () => {
    const now = new Date();
    // YYYY-MM-DD format for comparing dates
    const todayStr = now.toISOString().split('T')[0];

    medications.forEach(med => {
      // 기간 내인지 확인
      if (todayStr >= med.startDate && todayStr <= med.endDate) {
        med.times.forEach(time => {
          // Parse scheduled time
          const [hour, minute] = time.split(':').map(Number);
          const scheduledTime = new Date();
          scheduledTime.setHours(hour, minute, 0, 0);

          // Calculate time difference in minutes
          const diffMs = now.getTime() - scheduledTime.getTime();
          const diffMins = Math.floor(diffMs / 60000);

          // Check if we need to alert (0 mins, 10 mins, or 20 mins after schedule)
          if (diffMins === 0 || diffMins === 10 || diffMins === 20) {
            // 오늘 이미 복용(TAKEN)했거나 보류(SKIPPED)했는지 기록 확인
            const alreadyRecorded = history.some(h => 
              h.medicationId === med.id && 
              h.scheduledTime === time &&
              h.actualTime.startsWith(todayStr)
            );

            // 기록이 없을 때만 알림 전송
            if (!alreadyRecorded) {
              let titlePrefix = '';
              if (diffMins === 10) titlePrefix = '[1차 재알림] ';
              if (diffMins === 20) titlePrefix = '[2차 재알림] ';

              sendNotification(`${titlePrefix}약 복용 시간입니다: ${med.name}`, {
                body: med.note ? `특이사항: ${med.note}` : '제 시간에 복용해주세요.',
                tag: `${med.id}-${time}-${diffMins}`, // 고유 태그로 갱신
              });
            }
          } 
          // 30분 이상 지났는데 아직 기록이 없다면 자동 미복용 처리
          else if (diffMins >= 30 && diffMins < 40) { // 한 번만 처리되도록 조건 제한
            const alreadyRecorded = history.some(h => 
              h.medicationId === med.id && 
              h.scheduledTime === time &&
              h.actualTime.startsWith(todayStr)
            );

            if (!alreadyRecorded) {
              recordDose(med.id, time, 'SKIPPED');
            }
          }
        });
      }
    });
  };

  const handleAddMedication = (med) => {
    addMedication(med);
    setCurrentTab('home'); // 성공 시 홈으로 이동
  };

  const renderScreen = () => {
    switch(currentTab) {
      case 'home': return <HomeScreen medications={medications} history={history} onRecordDose={recordDose} />;
      case 'add': return <AddMedication onAdd={handleAddMedication} />;
      case 'stats': return <StatsScreen medications={medications} history={history} />;
      default: return <HomeScreen medications={medications} history={history} onRecordDose={recordDose} />;
    }
  }

  return (
    <div className="app-container">
      <header className="app-header glass" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0 }}>
        <h1 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bell size={20} color="var(--primary)" />
          약 복용 관리
        </h1>
      </header>
      
      <main className="app-main">
        {renderScreen()}
      </main>

      <nav className="app-nav glass" style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottom: 0, borderLeft: 0, borderRight: 0 }}>
        <div className={`nav-item ${currentTab === 'home' ? 'active' : ''}`} onClick={() => setCurrentTab('home')}>
          <List size={24} />
          <span>목록</span>
        </div>
        <div className={`nav-item ${currentTab === 'add' ? 'active' : ''}`} onClick={() => setCurrentTab('add')}>
          <PlusCircle size={24} />
          <span>등록</span>
        </div>
        <div className={`nav-item ${currentTab === 'stats' ? 'active' : ''}`} onClick={() => setCurrentTab('stats')}>
          <BarChart2 size={24} />
          <span>통계</span>
        </div>
      </nav>
    </div>
  )
}

export default App
